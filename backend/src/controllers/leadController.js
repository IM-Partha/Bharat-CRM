const {
  findEmployeeInOrg,
  getLeadsByOrg,
  getLeadsByEmployee,
  createLead,
  updateLeadById,
  updateLeadStatusForEmployee,
  deleteLeadById,
} = require("../models/leadModel");

const ALLOWED_STATUSES = ["Pending", "Completed"];

// GET /api/leads
const getLeads = async (req, res) => {
  try {
    const leads = await getLeadsByOrg(req.user.organization_id);
    res.status(200).json({
      success: true,
      count: leads.length,
      leads,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to load leads" });
  }
};

// POST /api/leads
const addLead = async (req, res) => {
  try {
    const { assignedTo, status, description } = req.body;

    if (!assignedTo) {
      return res.status(400).json({ message: "Assigned To is required" });
    }

    const employee = await findEmployeeInOrg(assignedTo, req.user.organization_id);
    if (!employee) {
      return res.status(403).json({
        message: "You can only assign leads to employees in your own organization",
      });
    }

    const finalStatus =
      status && ALLOWED_STATUSES.includes(status) ? status : "Pending";

    const lead = await createLead(req.user.organization_id, {
      assigned_to: assignedTo,
      status: finalStatus,
      description: description ? description.trim() : null,
    });

    res.status(201).json({
      success: true,
      message: "Lead added successfully",
      lead,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to add lead" });
  }
};

// PUT /api/leads/:id
const editLead = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo, status, description } = req.body;

    if (!assignedTo) {
      return res.status(400).json({ message: "Assigned To is required" });
    }

    const employee = await findEmployeeInOrg(assignedTo, req.user.organization_id);
    if (!employee) {
      return res.status(403).json({
        message: "You can only assign leads to employees in your own organization",
      });
    }

    const finalStatus =
      status && ALLOWED_STATUSES.includes(status) ? status : "Pending";

    const lead = await updateLeadById(id, req.user.organization_id, {
      assigned_to: assignedTo,
      status: finalStatus,
      description: description ? description.trim() : null,
    });

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      lead,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to update lead" });
  }
};

// DELETE /api/leads/:id
const deleteLead = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await deleteLeadById(id, req.user.organization_id);

    if (!deleted) {
      return res.status(404).json({ message: "Lead not found" });
    }

    res.status(200).json({
      success: true,
      message: "Lead deleted successfully",
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to delete lead" });
  }
};

// GET /api/leads/my-leads (EMPLOYEE)
const getMyLeads = async (req, res) => {
  try {
    const leads = await getLeadsByEmployee(
      req.user.id,
      req.user.organization_id
    );
    res.status(200).json({
      success: true,
      count: leads.length,
      leads,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to load your leads" });
  }
};

// PATCH /api/leads/my-leads/:id/status (EMPLOYEE)
const updateMyLeadStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: "Status must be Pending or Completed",
      });
    }

    const lead = await updateLeadStatusForEmployee(
      id,
      req.user.id,
      req.user.organization_id,
      status
    );

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    res.status(200).json({
      success: true,
      message: "Lead status updated",
      lead,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to update lead status" });
  }
};

module.exports = {
  getLeads,
  getMyLeads,
  addLead,
  editLead,
  updateMyLeadStatus,
  deleteLead,
};
