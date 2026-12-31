const express = require("express");
const {
  getMyLeaves,
  applyLeave,
  editMyLeave,
  deleteMyLeave,
  getOrgLeaves,
  changeLeaveStatus,
} = require("../controllers/leaveController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Employee routes
router.get("/my-leaves", protect, authorize("EMPLOYEE"), getMyLeaves);
router.post("/", protect, authorize("EMPLOYEE"), applyLeave);
router.put("/:id", protect, authorize("EMPLOYEE"), editMyLeave);
router.delete("/:id", protect, authorize("EMPLOYEE"), deleteMyLeave);

// Org Admin routes
router.get("/", protect, authorize("ORG_ADMIN"), getOrgLeaves);
router.patch("/:id/status", protect, authorize("ORG_ADMIN"), changeLeaveStatus);

module.exports = router;
