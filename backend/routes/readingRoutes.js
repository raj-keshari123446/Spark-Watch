import express from "express";
import {
  getReadings,
  createReading,
  importCsvReadings,
  getAnalytics,
  getConsumptionSummary,
} from "../controllers/readingController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/")
  .get(getReadings)
  .post(createReading);

router.post("/import-csv", protect, authorize("Admin", "Facility Manager"), importCsvReadings);
router.get("/analytics", getAnalytics);
router.get("/summary", getConsumptionSummary);

export default router;
