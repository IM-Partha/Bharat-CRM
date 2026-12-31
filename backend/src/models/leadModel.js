const pool = require("../config/db");

// Verify an employee belongs to the given organization
const findEmployeeInOrg = async (employeeId, organizationId) => {
  const result = await pool.query(
    `SELECT id FROM users
     WHERE id = $1 AND organization_id = $2 AND role = 'EMPLOYEE'`,
    [employeeId, organizationId]
  );
  return result.rows[0];
};

// Get all leads in the organization with assigned employee name
const getLeadsByOrg = async (organizationId) => {
  const result = await pool.query(
    `SELECT
       l.id,
       l.organization_id,
       l.assigned_to,
       u.name AS assigned_to_name,
       l.status,
       l.description,
       l.created_at,
       l.updated_at
     FROM leads l
     LEFT JOIN users u ON l.assigned_to = u.id AND u.organization_id = l.organization_id
     WHERE l.organization_id = $1
     ORDER BY l.created_at DESC`,
    [organizationId]
  );
  return result.rows;
};

// Create a new lead (status is optional, defaults to 'Pending')
const createLead = async (organizationId, data) => {
  const result = await pool.query(
    `INSERT INTO leads (organization_id, assigned_to, status, description)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [
      organizationId,
      data.assigned_to || null,
      data.status || "Pending",
      data.description || null,
    ]
  );

  const created = await pool.query(
    `SELECT
       l.id,
       l.organization_id,
       l.assigned_to,
       u.name AS assigned_to_name,
       l.status,
       l.description,
       l.created_at,
       l.updated_at
     FROM leads l
     LEFT JOIN users u ON l.assigned_to = u.id AND u.organization_id = l.organization_id
     WHERE l.id = $1 AND l.organization_id = $2`,
    [result.rows[0].id, organizationId]
  );
  return created.rows[0];
};

// Update a lead (scoped to organization)
const updateLeadById = async (id, organizationId, data) => {
  const result = await pool.query(
    `UPDATE leads
     SET assigned_to = $1,
         status = $2,
         description = $3,
         updated_at = NOW()
     WHERE id = $4 AND organization_id = $5
     RETURNING id`,
    [
      data.assigned_to || null,
      data.status || "Pending",
      data.description || null,
      id,
      organizationId,
    ]
  );

  if (!result.rows[0]) return null;

  const updated = await pool.query(
    `SELECT
       l.id,
       l.organization_id,
       l.assigned_to,
       u.name AS assigned_to_name,
       l.status,
       l.description,
       l.created_at,
       l.updated_at
     FROM leads l
     LEFT JOIN users u ON l.assigned_to = u.id AND u.organization_id = l.organization_id
     WHERE l.id = $1 AND l.organization_id = $2`,
    [id, organizationId]
  );
  return updated.rows[0];
};

// Delete a lead (scoped to organization)
const deleteLeadById = async (id, organizationId) => {
  const result = await pool.query(
    "DELETE FROM leads WHERE id = $1 AND organization_id = $2 RETURNING id",
    [id, organizationId]
  );
  return result.rows[0];
};

// Get leads assigned to a specific employee (strictly isolated by org + user)
const getLeadsByEmployee = async (employeeId, organizationId) => {
  const result = await pool.query(
    `SELECT
       l.id,
       l.organization_id,
       l.assigned_to,
       u.name AS assigned_to_name,
       l.status,
       l.description,
       l.created_at,
       l.updated_at
     FROM leads l
     LEFT JOIN users u ON l.assigned_to = u.id AND u.organization_id = l.organization_id
     WHERE l.organization_id = $1 AND l.assigned_to = $2
     ORDER BY l.created_at DESC`,
    [organizationId, employeeId]
  );
  return result.rows;
};

// Update status of a lead assigned to this employee
const updateLeadStatusForEmployee = async (id, employeeId, organizationId, status) => {
  const result = await pool.query(
    `UPDATE leads
     SET status = $1, updated_at = NOW()
     WHERE id = $2 AND organization_id = $3 AND assigned_to = $4
     RETURNING id, organization_id, assigned_to, status, description, created_at, updated_at`,
    [status, id, organizationId, employeeId]
  );
  return result.rows[0];
};

module.exports = {
  findEmployeeInOrg,
  getLeadsByOrg,
  getLeadsByEmployee,
  createLead,
  updateLeadById,
  updateLeadStatusForEmployee,
  deleteLeadById,
};
