const {
  getLeavesByOrg,
  getLeavesByEmployee,
  createLeave,
  updateLeaveByEmployee,
  deleteLeaveByEmployee,
  updateLeaveStatusById,
} = require("../models/leaveModel");

// GET /api/leaves/my-leaves (EMPLOYEE)
const getMyLeaves = async (req, res) => {
  try {
    const leaves = await getLeavesByEmployee(
      req.user.id,
      req.user.organization_id
    );
    res.status(200).json({ success: true, count: leaves.length, leaves });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to load leaves" });
  }
};

// POST /api/leaves (EMPLOYEE)
const applyLeave = async (req, res) => {
  try {
    const { reason, fromDate, toDate } = req.body;

    if (!reason || !fromDate || !toDate) {
      return res.status(400).json({
        message: "Reason, From Date, and To Date are required",
      });
    }

    if (toDate < fromDate) {
      return res.status(400).json({
        message: "To Date cannot be before From Date",
      });
    }

    const leave = await createLeave(req.user.id, req.user.organization_id, {
      reason: reason.trim(),
      fromDate,
      toDate,
    });

    res.status(201).json({
      success: true,
      message: "Leave request submitted",
      leave,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to submit leave request" });
  }
};

// GET /api/leaves (ORG_ADMIN)
const getOrgLeaves = async (req, res) => {
  try {
    const leaves = await getLeavesByOrg(req.user.organization_id);
    res.status(200).json({ success: true, count: leaves.length, leaves });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to load leave requests" });
  }
};

// PATCH /api/leaves/:id/status (ORG_ADMIN)
const changeLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected",
      });
    }

    const updated = await updateLeaveStatusById(
      id,
      req.user.organization_id,
      status
    );

    if (!updated) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    res.status(200).json({
      success: true,
      message: `Leave request ${status.toLowerCase()}`,
      leave: updated,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to update leave status" });
  }
};

// PUT /api/leaves/:id (EMPLOYEE - only Pending)
const editMyLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, fromDate, toDate } = req.body;

    if (!reason || !fromDate || !toDate) {
      return res.status(400).json({
        message: "Reason, From Date, and To Date are required",
      });
    }

    if (toDate < fromDate) {
      return res.status(400).json({
        message: "To Date cannot be before From Date",
      });
    }

    const updated = await updateLeaveByEmployee(
      id,
      req.user.id,
      req.user.organization_id,
      { reason: reason.trim(), fromDate, toDate }
    );

    if (!updated) {
      return res.status(404).json({
        message: "Leave request not found or already processed",
      });
    }

    res.status(200).json({
      success: true,
      message: "Leave request updated",
      leave: updated,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to update leave request" });
  }
};

// DELETE /api/leaves/:id (EMPLOYEE - only Pending)
const deleteMyLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await deleteLeaveByEmployee(
      id,
      req.user.id,
      req.user.organization_id
    );

    if (!deleted) {
      return res.status(404).json({
        message: "Leave request not found or already processed",
      });
    }

    res.status(200).json({
      success: true,
      message: "Leave request deleted",
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to delete leave request" });
  }
};

module.exports = {
  getMyLeaves,
  applyLeave,
  editMyLeave,
  deleteMyLeave,
  getOrgLeaves,
  changeLeaveStatus,
};
