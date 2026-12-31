const pool = require("../config/db");

// Get all leave requests for an organization (ORG_ADMIN)
const getLeavesByOrg = async (organizationId) => {
  const result = await pool.query(
    `SELECT
       lv.id,
       lv.organization_id,
       lv.employee_id,
       u.name AS employee_name,
       u.email AS employee_email,
       lv.reason,
       lv.from_date,
       lv.to_date,
       lv.status,
       lv.created_at
     FROM leaves lv
     JOIN users u ON lv.employee_id = u.id AND u.organization_id = lv.organization_id
     WHERE lv.organization_id = $1
     ORDER BY lv.created_at DESC`,
    [organizationId]
  );
  return result.rows;
};

// Get leave requests for one employee (EMPLOYEE)
const getLeavesByEmployee = async (employeeId, organizationId) => {
  const result = await pool.query(
    `SELECT id, reason, from_date, to_date, status, created_at
     FROM leaves
     WHERE employee_id = $1 AND organization_id = $2
     ORDER BY created_at DESC`,
    [employeeId, organizationId]
  );
  return result.rows;
};

// Apply for leave (EMPLOYEE)
const createLeave = async (employeeId, organizationId, data) => {
  const result = await pool.query(
    `INSERT INTO leaves (organization_id, employee_id, reason, from_date, to_date, status)
     VALUES ($1, $2, $3, $4, $5, 'Pending')
     RETURNING id, reason, from_date, to_date, status, created_at`,
    [organizationId, employeeId, data.reason, data.fromDate, data.toDate]
  );
  return result.rows[0];
};

// Approve or Reject leave (ORG_ADMIN, strictly scoped to organization)
const updateLeaveStatusById = async (id, organizationId, status) => {
  const result = await pool.query(
    `UPDATE leaves
     SET status = $1, updated_at = NOW()
     WHERE id = $2 AND organization_id = $3
     RETURNING id, status`,
    [status, id, organizationId]
  );
  return result.rows[0];
};

// Update employee's own pending leave
const updateLeaveByEmployee = async (id, employeeId, organizationId, data) => {
  const result = await pool.query(
    `UPDATE leaves
     SET reason = $1, from_date = $2, to_date = $3, updated_at = NOW()
     WHERE id = $4 AND employee_id = $5 AND organization_id = $6 AND status = 'Pending'
     RETURNING id, reason, from_date, to_date, status, created_at`,
    [data.reason, data.fromDate, data.toDate, id, employeeId, organizationId]
  );
  return result.rows[0];
};

// Delete employee's own pending leave
const deleteLeaveByEmployee = async (id, employeeId, organizationId) => {
  const result = await pool.query(
    `DELETE FROM leaves
     WHERE id = $1 AND employee_id = $2 AND organization_id = $3 AND status = 'Pending'
     RETURNING id`,
    [id, employeeId, organizationId]
  );
  return result.rows[0];
};

module.exports = {
  getLeavesByOrg,
  getLeavesByEmployee,
  createLeave,
  updateLeaveByEmployee,
  deleteLeaveByEmployee,
  updateLeaveStatusById,
};
