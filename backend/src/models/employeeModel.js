const pool = require("../config/db");

const SELECT_FIELDS = `
  id, name, email, phone, department, designation,
  employment_type, joining_date, salary,
  role, is_active, created_at
`;

// Get all employees in the organization
const getEmployeesByOrg = async (organizationId) => {
  const result = await pool.query(
    `SELECT ${SELECT_FIELDS}
     FROM users
     WHERE organization_id = $1 AND role = 'EMPLOYEE'
     ORDER BY created_at DESC`,
    [organizationId]
  );
  return result.rows;
};

// Get one employee's own profile/salary details (EMPLOYEE)
const getEmployeeById = async (id, organizationId) => {
  const result = await pool.query(
    `SELECT ${SELECT_FIELDS}
     FROM users
     WHERE id = $1 AND organization_id = $2 AND role = 'EMPLOYEE'`,
    [id, organizationId]
  );
  return result.rows[0] || null;
};

// Create a new employee in the organization
const createEmployee = async (organizationId, data, hashedPassword) => {
  const result = await pool.query(
    `INSERT INTO users
     (organization_id, name, email, phone, department, designation, employment_type, joining_date, salary, password, role, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'EMPLOYEE', true)
     RETURNING ${SELECT_FIELDS}`,
    [
      organizationId,
      data.name,
      data.email,
      data.mobile || null,
      data.department || null,
      data.designation || null,
      data.employmentType || null,
      data.joiningDate || null,
      data.salary !== "" && data.salary != null ? data.salary : null,
      hashedPassword,
    ]
  );
  return result.rows[0];
};

// Update an employee (scoped to organization)
const updateEmployeeById = async (id, organizationId, data, hashedPassword = null) => {
  if (hashedPassword) {
    const result = await pool.query(
      `UPDATE users
       SET name = $1,
           email = $2,
           phone = $3,
           department = $4,
           designation = $5,
           employment_type = $6,
           joining_date = $7,
           salary = $8,
           password = $9,
           updated_at = NOW()
       WHERE id = $10 AND organization_id = $11 AND role = 'EMPLOYEE'
       RETURNING ${SELECT_FIELDS}`,
      [
        data.name,
        data.email,
        data.mobile || null,
        data.department || null,
        data.designation || null,
        data.employmentType || null,
        data.joiningDate || null,
        data.salary !== "" && data.salary != null ? data.salary : null,
        hashedPassword,
        id,
        organizationId,
      ]
    );
    return result.rows[0];
  }

  const result = await pool.query(
    `UPDATE users
     SET name = $1,
         email = $2,
         phone = $3,
         department = $4,
         designation = $5,
         employment_type = $6,
         joining_date = $7,
         salary = $8,
         updated_at = NOW()
     WHERE id = $9 AND organization_id = $10 AND role = 'EMPLOYEE'
     RETURNING ${SELECT_FIELDS}`,
    [
      data.name,
      data.email,
      data.mobile || null,
      data.department || null,
      data.designation || null,
      data.employmentType || null,
      data.joiningDate || null,
      data.salary !== "" && data.salary != null ? data.salary : null,
      id,
      organizationId,
    ]
  );
  return result.rows[0];
};

// Delete an employee (scoped to organization)
const deleteEmployeeById = async (id, organizationId) => {
  const result = await pool.query(
    `DELETE FROM users
     WHERE id = $1 AND organization_id = $2 AND role = 'EMPLOYEE'
     RETURNING id`,
    [id, organizationId]
  );
  return result.rows[0];
};

module.exports = {
  getEmployeesByOrg,
  getEmployeeById,
  createEmployee,
  updateEmployeeById,
  deleteEmployeeById,
};
