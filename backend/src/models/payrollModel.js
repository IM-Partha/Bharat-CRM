const pool = require("../config/db");

// Current month in IST (YYYY-MM)
const getCurrentMonthIST = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const year = parts.find((p) => p.type === "year").value;
  const month = parts.find((p) => p.type === "month").value;
  return `${year}-${month}`;
};

// Get all employees in an org with their payroll status for a month (ORG_ADMIN)
const getPayrollByOrg = async (organizationId, month) => {
  const result = await pool.query(
    `SELECT
       u.id,
       u.name,
       u.email,
       u.department,
       u.designation,
       u.employment_type,
       u.salary,
       COALESCE(p.amount, u.salary, 0) AS amount,
       COALESCE(p.payment_mode, 'UPI') AS payment_mode,
       COALESCE(p.status, 'Pending') AS status,
       p.paid_at,
       $2 AS month
     FROM users u
     LEFT JOIN payroll_payments p
       ON p.employee_id = u.id
      AND p.organization_id = u.organization_id
      AND p.month = $2
     WHERE u.organization_id = $1 AND u.role = 'EMPLOYEE'
     ORDER BY u.created_at DESC`,
    [organizationId, month]
  );
  return result.rows;
};

// Verify employee belongs to organization and fetch their salary
const findOrgEmployee = async (employeeId, organizationId) => {
  const result = await pool.query(
    `SELECT id, name, salary
     FROM users
     WHERE id = $1 AND organization_id = $2 AND role = 'EMPLOYEE'`,
    [employeeId, organizationId]
  );
  return result.rows[0] || null;
};

// Save or update payroll payment status (ORG_ADMIN)
const upsertPayrollPayment = async ({
  organizationId,
  employeeId,
  month,
  amount,
  paymentMode,
  status,
}) => {
  const result = await pool.query(
    `INSERT INTO payroll_payments
       (organization_id, employee_id, month, amount, payment_mode, status, paid_at)
     VALUES
       ($1, $2, $3, $4, $5, $6, CASE WHEN $6 = 'Paid' THEN NOW() ELSE NULL END)
     ON CONFLICT (employee_id, month)
     DO UPDATE SET
       amount = EXCLUDED.amount,
       payment_mode = EXCLUDED.payment_mode,
       status = EXCLUDED.status,
       paid_at = CASE WHEN EXCLUDED.status = 'Paid' THEN NOW() ELSE NULL END,
       updated_at = NOW()
     RETURNING id, employee_id, month, amount, payment_mode, status, paid_at`,
    [organizationId, employeeId, month, amount, paymentMode, status]
  );
  return result.rows[0];
};

// Get payment history for one employee (EMPLOYEE)
const getPayrollByEmployee = async (employeeId, organizationId) => {
  const result = await pool.query(
    `SELECT id, month, amount, payment_mode, status, paid_at, updated_at
     FROM payroll_payments
     WHERE employee_id = $1 AND organization_id = $2
     ORDER BY month DESC, updated_at DESC`,
    [employeeId, organizationId]
  );
  return result.rows;
};

module.exports = {
  getCurrentMonthIST,
  getPayrollByOrg,
  findOrgEmployee,
  upsertPayrollPayment,
  getPayrollByEmployee,
};
