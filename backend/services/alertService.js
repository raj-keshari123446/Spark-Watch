import Alert from "../models/Alert.js";

/**
 * Checks if a new reading breaches the assigned meter's threshold limit
 * and creates an automated Alert record if necessary.
 */
export const checkThresholdAndAlert = async (meter, calculatedConsumption, readingValue, telemetry = {}) => {
  try {
    if (!meter || !meter.thresholdLimit) return null;

    const isSpike = calculatedConsumption > meter.thresholdLimit;

    if (isSpike) {
      const excess = Math.round(((calculatedConsumption - meter.thresholdLimit) / meter.thresholdLimit) * 100);
      const category = meter.meterType === "Electricity" ? "Surge" : "Leakage";
      const alertType = excess > 50 ? "Critical" : "Warning";

      const alert = await Alert.create({
        title: `${category} detected on ${meter.name} (${meter.meterId})`,
        message: `Consumption of ${calculatedConsumption} ${meter.unitOfMeasurement} exceeded threshold limit of ${meter.thresholdLimit} by ${excess}%.`,
        alertType,
        category,
        meter: meter._id,
        building: meter.building,
        locationText: `${meter.name} - Meter Code: ${meter.meterId}`,
        thresholdLimit: meter.thresholdLimit,
        actualValue: calculatedConsumption,
        status: "Unresolved",
      });

      return alert;
    }

    return null;
  } catch (error) {
    console.error("Error in checkThresholdAndAlert service:", error.message);
    return null;
  }
};
