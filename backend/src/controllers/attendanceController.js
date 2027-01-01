const {
  getTodayAttendance,
  getAttendanceByEmployee,
  checkInEmployee,
  checkOutEmployee,
  getAttendanceByOrg,
} = require("../models/attendanceModel");

// GET /api/attendance/my-attendance (EMPLOYEE)
const getMyAttendance = async (req, res) => {
  try {
    const records = await getAttendanceByEmployee(
      req.user.id,
      req.user.organization_id
    );
    const today = await getTodayAttendance(
      req.user.id,
      req.user.organization_id
    );

    res.status(200).json({
      success: true,
      count: records.length,
      today,
      records,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to load attendance" });
  }
};

// POST /api/attendance/check-in (EMPLOYEE)
const checkIn = async (req, res) => {
  try {
    const existing = await getTodayAttendance(
      req.user.id,
      req.user.organization_id
    );

    if (existing) {
      return res.status(400).json({
        message: "You have already checked in today",
      });
    }

    const record = await checkInEmployee(
      req.user.id,
      req.user.organization_id
    );

    res.status(201).json({
      success: true,
      message: "Checked in successfully",
      record,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(400).json({
        message: "You have already checked in today",
      });
    }
    console.error(error.message);
    res.status(500).json({ message: "Failed to check in" });
  }
};

// POST /api/attendance/check-out (EMPLOYEE)
const checkOut = async (req, res) => {
  try {
    const existing = await getTodayAttendance(
      req.user.id,
      req.user.organization_id
    );

    if (!existing) {
      return res.status(400).json({
        message: "Please check in first",
      });
    }

    if (existing.check_out) {
      return res.status(400).json({
        message: "You have already checked out today",
      });
    }

    const record = await checkOutEmployee(
      req.user.id,
      req.user.organization_id
    );

    res.status(200).json({
      success: true,
      message: "Checked out successfully",
      record,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to check out" });
  }
};

// GET /api/attendance?date=YYYY-MM-DD (ORG_ADMIN)
const getOrgAttendance = async (req, res) => {
  try {
    const dateFilter = req.query.date ? String(req.query.date).trim() : "";

    if (dateFilter && !/^\d{4}-\d{2}-\d{2}$/.test(dateFilter)) {
      return res.status(400).json({
        message: "Invalid date format. Use YYYY-MM-DD",
      });
    }

    const records = await getAttendanceByOrg(
      req.user.organization_id,
      dateFilter
    );

    res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to load attendance records" });
  }
};

module.exports = {
  getMyAttendance,
  checkIn,
  checkOut,
  getOrgAttendance,
};
