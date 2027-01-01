const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "src", ".env") });

const express = require("express");
const cors = require("cors");
const pool = require("./src/config/db");
const { connectRedis } = require("./src/config/redis");

const app = express();
app.use(cors());
app.use(express.json());

const authRoutes = require("./src/routes/authRoutes");
const organizationRoutes = require("./src/routes/organizationRoutes");
const employeeRoutes = require("./src/routes/employeeRoutes");
const leadRoutes = require("./src/routes/leadRoutes");
const leaveRoutes = require("./src/routes/leaveRoutes");
const attendanceRoutes = require("./src/routes/attendanceRoutes");
const payrollRoutes = require("./src/routes/payrollRoutes");

app.get("/ping", (req, res) => {
  res.send("pong");
});

app.use("/api/auth", authRoutes);
app.use("/api/organizations", organizationRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/payroll", payrollRoutes);

if (!process.env.VERCEL) {
  app.listen(process.env.PORT || 5000, async () => {
    console.log("BharatCRM server running on port 5000");
    await connectRedis();
    try {
      const result = await pool.query("SELECT current_database()");
      console.log(`Database connected: ${result.rows[0].current_database}`);
    } catch (error) {
      console.error(`Database connection failed: ${error.message}`);
    }
  });
}

module.exports = app;
