import Meter from "../models/Meter.js";
import Reading from "../models/Reading.js";
import { checkThresholdAndAlert } from "./alertService.js";

/**
 * ADVANCED FEATURE 5: LIVE METER READING SIMULATOR (Socket.IO Real-Time Engine)
 *
 * Simulates real-time electricity and water telemetry ticks without physical hardware.
 * Ingests into MongoDB, checks smart anomaly rules, and broadcasts real-time socket events.
 */
class MeterSimulatorService {
  constructor() {
    this.isRunning = false;
    this.intervalId = null;
    this.io = null;
    this.tickIntervalMs = 3000; // Emit tick every 3 seconds
    this.stats = {
      ticksCount: 0,
      readingsGenerated: 0,
      alertsTriggered: 0,
      startedAt: null,
    };
  }

  setIO(ioInstance) {
    this.io = ioInstance;
  }

  getStatus() {
    return {
      isRunning: this.isRunning,
      tickIntervalMs: this.tickIntervalMs,
      stats: this.stats,
    };
  }

  async start() {
    if (this.isRunning) return this.getStatus();

    this.isRunning = true;
    this.stats.startedAt = new Date();

    console.log("⚡ Starting Spark Watch Live Telemetry Simulator...");

    this.intervalId = setInterval(async () => {
      await this.runTick();
    }, this.tickIntervalMs);

    return this.getStatus();
  }

  stop() {
    if (!this.isRunning) return this.getStatus();

    clearInterval(this.intervalId);
    this.intervalId = null;
    this.isRunning = false;
    console.log("🛑 Spark Watch Live Telemetry Simulator Stopped.");

    if (this.io) {
      this.io.emit("simulator-status", { isRunning: false });
    }

    return this.getStatus();
  }

  async runTick() {
    try {
      this.stats.ticksCount += 1;

      // Select active meters to generate realistic simulated readings
      const meters = await Meter.find({ status: "Active" }).limit(6);
      if (meters.length === 0) return;

      // Pick 1 or 2 random meters per tick
      const randomMeter = meters[Math.floor(Math.random() * meters.length)];

      const isElectricity = randomMeter.meterType === "Electricity";
      // Generate realistic delta consumption:
      // Electricity: 5 - 35 kWh (with 10% chance of high spike for anomaly testing)
      // Water: 50 - 400 Liters (with 10% chance of high flow)
      const injectSpike = Math.random() < 0.15; // 15% probability of spike

      let consumptionDelta = 0;
      if (isElectricity) {
        consumptionDelta = injectSpike
          ? Math.round((randomMeter.thresholdLimit || 50) * (1.3 + Math.random() * 0.8))
          : Math.round(5 + Math.random() * 30);
      } else {
        consumptionDelta = injectSpike
          ? Math.round((randomMeter.thresholdLimit || 2000) * (1.2 + Math.random() * 0.5))
          : Math.round(50 + Math.random() * 350);
      }

      const prevValue = randomMeter.lastReading?.value || 1000;
      const newReadingValue = prevValue + consumptionDelta;

      // Ingest Reading into MongoDB
      const isSpike = consumptionDelta > (randomMeter.thresholdLimit || Infinity);
      const newReading = await Reading.create({
        meter: randomMeter._id,
        meterId: randomMeter.meterId,
        meterType: randomMeter.meterType,
        readingValue: newReadingValue,
        previousReading: prevValue,
        calculatedConsumption: consumptionDelta,
        unitOfMeasurement: randomMeter.unitOfMeasurement,
        dateTime: new Date(),
        telemetry: {
          simulated: true,
          voltage: isElectricity ? +(228 + Math.random() * 8).toFixed(1) : undefined,
          powerFactor: isElectricity ? +(0.92 + Math.random() * 0.06).toFixed(2) : undefined,
          waterPressureBar: !isElectricity ? +(2.8 + Math.random() * 0.6).toFixed(1) : undefined,
        },
        isSpike,
      });

      // Update Meter last reading
      randomMeter.lastReading = {
        value: newReadingValue,
        timestamp: newReading.dateTime,
      };
      await randomMeter.save();

      this.stats.readingsGenerated += 1;

      // Run smart anomaly detection
      const generatedAlert = await checkThresholdAndAlert(
        randomMeter,
        consumptionDelta,
        newReadingValue,
        { timestamp: newReading.dateTime }
      );

      if (generatedAlert) {
        this.stats.alertsTriggered += 1;
      }

      // Broadcast live event over Socket.IO to connected clients
      if (this.io) {
        const payload = {
          meterId: randomMeter.meterId,
          meterName: randomMeter.name,
          meterType: randomMeter.meterType,
          buildingId: randomMeter.building,
          readingValue: newReadingValue,
          consumptionDelta,
          unit: randomMeter.unitOfMeasurement,
          isSpike,
          timestamp: newReading.dateTime,
          alert: generatedAlert || null,
        };

        this.io.emit("telemetry-tick", payload);
        this.io.to(`building-${randomMeter.building}`).emit("building-telemetry", payload);
      }
    } catch (err) {
      console.error("Error in simulator runTick:", err.message);
    }
  }
}

export const simulator = new MeterSimulatorService();
