const pool = require("../config/db");

const getOrganizationById = async (id) => {
  const result = await pool.query(
    "SELECT * FROM organizations WHERE id = $1",
    [id]
  );
  return result.rows[0];
};

// Update organization
const updateOrganization = async (id, name, email, phone) => {
  const result = await pool.query(
    `UPDATE organizations
     SET name = $1,
         email = $2,
         phone = $3,
         updated_at = NOW()
     WHERE id = $4
     RETURNING *`,
    [name, email, phone, id]
  );
  return result.rows[0];
};

// Get all organizations
const getAllOrganizations = async () => {
  const result = await pool.query(
    "SELECT * FROM organizations ORDER BY created_at DESC"
  );
  return result.rows;
};

// Update organization status
const updateOrganizationStatus = async (id, status) => {
  const result = await pool.query(
    "UPDATE organizations SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
    [status, id]
  );
  return result.rows[0];
};

// Create organization + primary ORG_ADMIN user (transaction)
const createOrganizationWithAdmin = async (data, hashedPassword) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const orgRes = await client.query(
      `INSERT INTO organizations
       (name, email, phone, business_category, gstin, pan, street, state, city, pin_code, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'ACTIVE')
       RETURNING *`,
      [
        data.legalName,
        data.adminEmail,
        data.businessPhone || null,
        data.businessCategory || null,
        data.gstin || null,
        data.pan || null,
        data.street || null,
        data.state || null,
        data.city || null,
        data.pinCode || null,
      ]
    );

    const organization = orgRes.rows[0];

    const userRes = await client.query(
      `INSERT INTO users (organization_id, name, email, password, role)
       VALUES ($1, $2, $3, $4, 'ORG_ADMIN')
       RETURNING id, name, email, role, organization_id`,
      [organization.id, data.adminName, data.adminEmail, hashedPassword]
    );

    await client.query("COMMIT");

    return {
      organization,
      admin: userRes.rows[0],
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Update organization by ID (SUPER_ADMIN)
const updateOrganizationById = async (id, data) => {
  const result = await pool.query(
    `UPDATE organizations
     SET name = $1,
         email = $2,
         phone = $3,
         business_category = $4,
         gstin = $5,
         pan = $6,
         street = $7,
         state = $8,
         city = $9,
         pin_code = $10,
         updated_at = NOW()
     WHERE id = $11
     RETURNING *`,
    [
      data.name,
      data.email,
      data.phone || null,
      data.business_category || null,
      data.gstin || null,
      data.pan || null,
      data.street || null,
      data.state || null,
      data.city || null,
      data.pin_code || null,
      id,
    ]
  );
  return result.rows[0];
};

// Delete organization by ID (SUPER_ADMIN)
const deleteOrganizationById = async (id) => {
  const result = await pool.query(
    "DELETE FROM organizations WHERE id = $1 RETURNING id",
    [id]
  );
  return result.rows[0];
};

module.exports = {
  getAllOrganizations,
  updateOrganizationStatus,
  getOrganizationById,
  updateOrganization,
  createOrganizationWithAdmin,
  updateOrganizationById,
  deleteOrganizationById,
};
