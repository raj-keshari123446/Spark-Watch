import Meter from "../models/Meter.js";
import { sendResponse } from "../utils/apiResponse.js";

// @desc    Get all meters (filter by type: Electricity / Water, building, status)
// @route   GET /api/meters
export const getMeters = async (req, res, next) => {
  try {
    const { meterType, building, status, search, page = 1, limit = 12 } = req.query;
    const query = {};

    if (meterType) query.meterType = meterType;
    if (building) query.building = building;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { meterId: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Meter.countDocuments(query);
    const meters = await Meter.find(query)
      .populate("building", "name code")
      .populate("floor", "floorNumber floorName")
      .populate("room", "roomNumber")
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, true, "Meters retrieved successfully", meters, {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single meter
// @route   GET /api/meters/:id
export const getMeterById = async (req, res, next) => {
  try {
    const meter = await Meter.findById(req.params.id)
      .populate("building", "name code")
      .populate("floor", "floorNumber floorName")
      .populate("room", "roomNumber");

    if (!meter) {
      return sendResponse(res, 404, false, "Meter not found");
    }

    return sendResponse(res, 200, true, "Meter details", meter);
  } catch (error) {
    next(error);
  }
};

// @desc    Register a new meter
// @route   POST /api/meters
export const createMeter = async (req, res, next) => {
  try {
    const {
      meterId,
      name,
      meterType,
      building,
      floor,
      room,
      unitOfMeasurement,
      thresholdLimit,
      model,
      communicationProtocol,
    } = req.body;

    if (!meterId || !name || !meterType || !building) {
      return sendResponse(
        res,
        400,
        false,
        "Please provide meterId, name, meterType (Electricity/Water), and building ID"
      );
    }

    const existingMeter = await Meter.findOne({ meterId: meterId.toUpperCase() });
    if (existingMeter) {
      return sendResponse(res, 400, false, `Meter with ID ${meterId} already exists`);
    }

    const meter = await Meter.create({
      meterId: meterId.toUpperCase(),
      name,
      meterType,
      building,
      floor: floor || null,
      room: room || null,
      unitOfMeasurement,
      thresholdLimit: thresholdLimit || (meterType === "Electricity" ? 500 : 5000),
      model,
      communicationProtocol,
    });

    return sendResponse(res, 201, true, "Meter registered successfully", meter);
  } catch (error) {
    next(error);
  }
};

// @desc    Update meter configuration
// @route   PUT /api/meters/:id
export const updateMeter = async (req, res, next) => {
  try {
    const meter = await Meter.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!meter) {
      return sendResponse(res, 404, false, "Meter not found");
    }

    return sendResponse(res, 200, true, "Meter updated successfully", meter);
  } catch (error) {
    next(error);
  }
};
