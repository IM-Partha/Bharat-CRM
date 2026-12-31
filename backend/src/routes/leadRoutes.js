const express = require("express");
const {
  getLeads,
  getMyLeads,
  addLead,
  editLead,
  updateMyLeadStatus,
  deleteLead,
} = require("../controllers/leadController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Employee routes (own assigned leads only)
router.get("/my-leads", protect, authorize("EMPLOYEE"), getMyLeads);
router.patch(
  "/my-leads/:id/status",
  protect,
  authorize("EMPLOYEE"),
  updateMyLeadStatus
);

// Organization Admin routes
router.get("/", protect, authorize("ORG_ADMIN"), getLeads);
router.post("/", protect, authorize("ORG_ADMIN"), addLead);
router.put("/:id", protect, authorize("ORG_ADMIN"), editLead);
router.delete("/:id", protect, authorize("ORG_ADMIN"), deleteLead);

module.exports = router;
