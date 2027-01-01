const express = require("express");
const {
  getOrgPayroll,
  updatePayrollStatus,
  getMyPayments,
} = require("../controllers/payrollController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Employee route
router.get("/my-payments", protect, authorize("EMPLOYEE"), getMyPayments);

// Org Admin routes
router.get("/", protect, authorize("ORG_ADMIN"), getOrgPayroll);
router.post("/pay", protect, authorize("ORG_ADMIN"), updatePayrollStatus);

module.exports = router;
