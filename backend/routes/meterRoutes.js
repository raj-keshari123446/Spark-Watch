import express from "express";
import {
  getMeters,
  getMeterById,
  createMeter,
  updateMeter,
} from "../controllers/meterController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/")
  .get(getMeters)
  .post(protect, authorize("Admin", "Facility Manager"), createMeter);

router.route("/:id")
  .get(getMeterById)
  .put(protect, authorize("Admin", "Facility Manager"), updateMeter);

export default router;
