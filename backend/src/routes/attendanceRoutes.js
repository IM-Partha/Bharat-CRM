const express = require("express");
const {
  getMyAttendance,
  checkIn,
  checkOut,
  getOrgAttendance,
} = require("../controllers/attendanceController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Employee routes
router.get("/my-attendance", protect, authorize("EMPLOYEE"), getMyAttendance);
router.post("/check-in", protect, authorize("EMPLOYEE"), checkIn);
router.post("/check-out", protect, authorize("EMPLOYEE"), checkOut);

// Org Admin routes
router.get("/", protect, authorize("ORG_ADMIN"), getOrgAttendance);

module.exports = router;
