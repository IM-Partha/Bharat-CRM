const pool = require("../config/db");

// Find User By Email
const findUserByEmail = async (email) => {
    const result = await pool.query(
        "SELECT * FROM users WHERE lower(email) = lower($1)",
        [email]
    );
    return result.rows[0];
};


// Register Organization and admin

const registerUser = async (name, email, password, organizationName) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const org = await client.query(
            "INSERT INTO organizations (name, email) VALUES ($1, $2) RETURNING id",
            [organizationName, email]
        );
        const users = await client.query(
            `INSERT INTO users
       (organization_id, name, email, password, role)
       VALUES ($1, $2, $3, $4, 'ORG_ADMIN')
       RETURNING id, name, email, role`,
            [org.rows[0].id, name, email, password]
        );
        await client.query("COMMIT");
        return users.rows[0];
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}
module.exports = {
    findUserByEmail,
    registerUser,
};