import Reading from "../models/Reading.js";
import Meter from "../models/Meter.js";
import Building from "../models/Building.js";
import { checkThresholdAndAlert } from "../services/alertService.js";
import { sendResponse } from "../utils/apiResponse.js";

// @desc    Get readings log with pagination & filters
// @route   GET /api/readings
export const getReadings = async (req, res, next) => {
  try {
    const { meterId, meterType, isSpike, page = 1, limit = 20 } = req.query;
    const query = {};

    if (meterId) query.meterId = meterId.toUpperCase();
    if (meterType) query.meterType = meterType;
    if (isSpike !== undefined) query.isSpike = isSpike === "true";

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Reading.countDocuments(query);
    const readings = await Reading.find(query)
      .populate("meter", "name building unitOfMeasurement")
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1, dateTime: -1 });

    return sendResponse(res, 200, true, "Readings retrieved successfully", readings, {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Ingest a new reading (Manual or IoT/Sub-meter telemetry)
// @route   POST /api/readings
export const createReading = async (req, res, next) => {
  try {
    const { meterId, readingValue, dateTime, telemetry } = req.body;

    if (!meterId || readingValue === undefined || readingValue === null || isNaN(Number(readingValue))) {
      return sendResponse(res, 400, false, "Please provide a valid meterId and numeric readingValue");
    }

    const numReadingValue = Number(readingValue);
    if (numReadingValue < 0) {
      return sendResponse(res, 400, false, "Reading value cannot be negative");
    }

    const meter = await Meter.findOne({ meterId: meterId.toUpperCase() });
    if (!meter) {
      return sendResponse(res, 404, false, `Meter not found with ID ${meterId}`);
    }

    const previousReading = meter.lastReading?.value || 0;

    // VALIDATION: Prevent invalid or decreasing cumulative readings
    if (numReadingValue < previousReading) {
      return sendResponse(
        res,
        400,
        false,
        `Decreasing reading rejected! New reading (${numReadingValue} ${meter.unitOfMeasurement}) cannot be less than previous recorded reading (${previousReading} ${meter.unitOfMeasurement}).`
      );
    }

    // Calculate consumption: current reading minus previous reading
    const calculatedConsumption = +(numReadingValue - previousReading).toFixed(2);
    const isSpike = calculatedConsumption > (meter.thresholdLimit || Infinity);

    const reading = await Reading.create({
      meter: meter._id,
      meterId: meter.meterId,
      meterType: meter.meterType,
      readingValue: numReadingValue,
      previousReading,
      calculatedConsumption,
      unitOfMeasurement: meter.unitOfMeasurement,
      dateTime: dateTime ? new Date(dateTime) : new Date(),
      telemetry: telemetry || {},
      isSpike,
    });

    // Update meter's latest reading and timestamp
    meter.lastReading = {
      value: numReadingValue,
      timestamp: reading.dateTime,
    };
    await meter.save();

    // Check threshold breach and trigger alert if required
    const triggeredAlert = await checkThresholdAndAlert(
      meter,
      calculatedConsumption,
      numReadingValue,
      telemetry
    );

    return sendResponse(res, 201, true, "Reading recorded successfully", {
      reading,
      triggeredAlert,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Import CSV meter readings (Batch processing with validation)
// @route   POST /api/readings/import-csv
export const importCsvReadings = async (req, res, next) => {
  try {
    const rawRows = req.body.rows || req.body.readings; // support both 'rows' and 'readings' keys

    if (!Array.isArray(rawRows) || rawRows.length === 0) {
      return sendResponse(res, 400, false, "Please provide an array of reading rows under 'rows' or 'readings' key");
    }

    const rows = rawRows;

    const summary = {
      total: rows.length,
      successCount: 0,
      failedCount: 0,
      errors: [],
      importedReadings: [],
    };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 1;

      try {
        if (!row.meterId || row.readingValue === undefined || isNaN(Number(row.readingValue))) {
          summary.failedCount++;
          summary.errors.push({ row: rowNum, meterId: row.meterId || "N/A", reason: "Missing meterId or invalid readingValue" });
          continue;
        }

        const numVal = Number(row.readingValue);
        const meter = await Meter.findOne({ meterId: row.meterId.trim().toUpperCase() });
        if (!meter) {
          summary.failedCount++;
          summary.errors.push({ row: rowNum, meterId: row.meterId, reason: "Meter ID not found in database" });
          continue;
        }

        const prevVal = meter.lastReading?.value || 0;
        if (numVal < prevVal) {
          summary.failedCount++;
          summary.errors.push({
            row: rowNum,
            meterId: row.meterId,
            reason: `Decreasing reading: ${numVal} is less than previous recorded reading (${prevVal} ${meter.unitOfMeasurement})`,
          });
          continue;
        }

        if (numVal === prevVal) {
          summary.failedCount++;
          summary.errors.push({
            row: rowNum,
            meterId: row.meterId,
            reason: `Duplicate reading: ${numVal} matches already recorded reading. Please provide a new incremented value.`,
          });
          continue;
        }

        const calculated = +(numVal - prevVal).toFixed(2);
        const isSpike = calculated > meter.thresholdLimit;

        const telemetry = {};
        if (row.voltage) telemetry.voltage = Number(row.voltage);
        if (row.current) telemetry.current = Number(row.current);
        if (row.powerFactor) telemetry.powerFactor = Number(row.powerFactor);
        if (row.flowRate) telemetry.flowRate = Number(row.flowRate);
        if (row.pressure) telemetry.pressure = Number(row.pressure);

        const r = await Reading.create({
          meter: meter._id,
          meterId: meter.meterId,
          meterType: meter.meterType,
          readingValue: numVal,
          previousReading: prevVal,
          calculatedConsumption: calculated,
          unitOfMeasurement: meter.unitOfMeasurement,
          dateTime: row.dateTime ? new Date(row.dateTime) : new Date(),
          telemetry,
          isSpike,
        });

        meter.lastReading = { value: numVal, timestamp: r.dateTime };
        await meter.save();

        await checkThresholdAndAlert(meter, calculated, numVal, telemetry);

        summary.successCount++;
        summary.importedReadings.push(r._id);
      } catch (err) {
        summary.failedCount++;
        summary.errors.push({ row: rowNum, meterId: row.meterId || "Unknown", reason: err.message });
      }
    }

    return sendResponse(
      res,
      200,
      true,
      `CSV Import complete: ${summary.successCount} succeeded, ${summary.failedCount} failed`,
      summary
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Get comprehensive usage analytics & daily/weekly/monthly charts
// @route   GET /api/readings/analytics
export const getAnalytics = async (req, res, next) => {
  try {
    const { buildingId, meterId, period = "7days" } = req.query;

    const matchQuery = {};
    if (meterId) matchQuery.meterId = meterId.toUpperCase();

    // If building filtered, find meters of this building
    if (buildingId && buildingId !== "All") {
      const buildingMeters = await Meter.find({ building: buildingId }).select("_id");
      matchQuery.meter = { $in: buildingMeters.map((m) => m._id) };
    }

    // Electricity total & water total
    const [elecAgg, waterAgg] = await Promise.all([
      Reading.aggregate([
        { $match: { ...matchQuery, meterType: "Electricity" } },
        { $group: { _id: null, total: { $sum: "$calculatedConsumption" }, count: { $sum: 1 } } },
      ]),
      Reading.aggregate([
        { $match: { ...matchQuery, meterType: "Water" } },
        { $group: { _id: null, total: { $sum: "$calculatedConsumption" }, count: { $sum: 1 } } },
      ]),
    ]);

    // Building-wise distribution comparison
    const buildings = await Building.find().select("name code");
    const buildingComparison = [];

    for (const b of buildings) {
      const bMeters = await Meter.find({ building: b._id }).select("_id meterType");
      const elecIds = bMeters.filter((m) => m.meterType === "Electricity").map((m) => m._id);
      const waterIds = bMeters.filter((m) => m.meterType === "Water").map((m) => m._id);

      const [bElec, bWater] = await Promise.all([
        Reading.aggregate([
          { $match: { meter: { $in: elecIds } } },
          { $group: { _id: null, total: { $sum: "$calculatedConsumption" } } },
        ]),
        Reading.aggregate([
          { $match: { meter: { $in: waterIds } } },
          { $group: { _id: null, total: { $sum: "$calculatedConsumption" } } },
        ]),
      ]);

      buildingComparison.push({
        buildingId: b._id,
        name: b.name,
        code: b.code,
        electricityKwh: bElec[0]?.total || 0,
        waterLiters: bWater[0]?.total || 0,
      });
    }

    return sendResponse(res, 200, true, "Analytics data retrieved", {
      totalElectricityKwh: elecAgg[0]?.total || 0,
      totalWaterLiters: waterAgg[0]?.total || 0,
      electricityReadingsCount: elecAgg[0]?.count || 0,
      waterReadingsCount: waterAgg[0]?.count || 0,
      buildingComparison,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get summary dashboard metrics (total electricity, total water, etc.)
// @route   GET /api/readings/summary
export const getConsumptionSummary = async (req, res, next) => {
  try {
    const totalElectricity = await Reading.aggregate([
      { $match: { meterType: "Electricity" } },
      { $group: { _id: null, total: { $sum: "$calculatedConsumption" } } },
    ]);

    const totalWater = await Reading.aggregate([
      { $match: { meterType: "Water" } },
      { $group: { _id: null, total: { $sum: "$calculatedConsumption" } } },
    ]);

    return sendResponse(res, 200, true, "Consumption summary retrieved", {
      totalElectricityConsumption: totalElectricity[0]?.total || 0,
      totalWaterConsumption: totalWater[0]?.total || 0,
      unitElectricity: "kWh",
      unitWater: "Liters",
    });
  } catch (error) {
    next(error);
  }
};
