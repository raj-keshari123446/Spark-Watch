import express from "express";
import {
  getAlerts,
  updateAlertStatus,
  getSavingTargets,
  createSavingTarget,
  getEcoChallenges,
  getNotifications,
} from "../controllers/analyticsAlertsController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Alerts
router.get("/alerts", getAlerts);
router.put("/alerts/:id", protect, authorize("Admin", "Facility Manager"), updateAlertStatus);

// Saving Targets
router.route("/targets")
  .get(getSavingTargets)
  .post(protect, authorize("Admin", "Facility Manager"), createSavingTarget);

// Eco Challenges & Leaderboard
router.get("/challenges", getEcoChallenges);

// User Notifications
router.get("/notifications", protect, getNotifications);

export default router;
