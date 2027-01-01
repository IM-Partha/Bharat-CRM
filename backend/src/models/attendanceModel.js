const pool = require("../config/db");

// Today's date in IST (Asia/Kolkata) so check-ins match Indian working days
const TODAY_IST = "(NOW() AT TIME ZONE 'Asia/Kolkata')::date";

// Get today's attendance record for one employee
const getTodayAttendance = async (employeeId, organizationId) => {
  const result = await pool.query(
    `SELECT id, date, check_in, check_out, status, created_at
     FROM attendance
     WHERE employee_id = $1 AND organization_id = $2 AND date = ${TODAY_IST}`,
    [employeeId, organizationId]
  );
  return result.rows[0] || null;
};

// Get attendance history for one employee (EMPLOYEE)
const getAttendanceByEmployee = async (employeeId, organizationId) => {
  const result = await pool.query(
    `SELECT id, date, check_in, check_out, status, created_at
     FROM attendance
     WHERE employee_id = $1 AND organization_id = $2
     ORDER BY date DESC`,
    [employeeId, organizationId]
  );
  return result.rows;
};

// Check in for today (EMPLOYEE)
const checkInEmployee = async (employeeId, organizationId) => {
  const result = await pool.query(
    `INSERT INTO attendance (organization_id, employee_id, date, check_in, status)
     VALUES ($1, $2, ${TODAY_IST}, NOW(), 'Present')
     RETURNING id, date, check_in, check_out, status, created_at`,
    [organizationId, employeeId]
  );
  return result.rows[0];
};

// Check out for today (EMPLOYEE)
const checkOutEmployee = async (employeeId, organizationId) => {
  const result = await pool.query(
    `UPDATE attendance
     SET check_out = NOW()
     WHERE employee_id = $1
       AND organization_id = $2
       AND date = ${TODAY_IST}
       AND check_out IS NULL
     RETURNING id, date, check_in, check_out, status, created_at`,
    [employeeId, organizationId]
  );
  return result.rows[0] || null;
};

// Get attendance records for an organization (ORG_ADMIN, strictly tenant-isolated)
const getAttendanceByOrg = async (organizationId, dateFilter) => {
  const params = [organizationId];
  let dateClause = "";

  if (dateFilter) {
    params.push(dateFilter);
    dateClause = ` AND a.date = $${params.length}`;
  }

  const result = await pool.query(
    `SELECT
       a.id,
       a.organization_id,
       a.employee_id,
       u.name AS employee_name,
       u.email AS employee_email,
       u.department,
       u.designation,
       a.date,
       a.check_in,
       a.check_out,
       a.status,
       a.created_at
     FROM attendance a
     JOIN users u ON a.employee_id = u.id AND u.organization_id = a.organization_id
     WHERE a.organization_id = $1${dateClause}
     ORDER BY a.date DESC, a.check_in DESC`,
    params
  );
  return result.rows;
};

module.exports = {
  getTodayAttendance,
  getAttendanceByEmployee,
  checkInEmployee,
  checkOutEmployee,
  getAttendanceByOrg,
};
