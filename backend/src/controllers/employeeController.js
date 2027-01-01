const bcrypt = require("bcryptjs");
const { redisClient } = require("../config/redis");
const { findUserByEmail } = require("../models/authModel");
const {
  getEmployeesByOrg,
  getEmployeeById,
  createEmployee,
  updateEmployeeById,
  deleteEmployeeById,
} = require("../models/employeeModel");

// GET /api/employees/my-salary (EMPLOYEE)
const getMySalary = async (req, res) => {
  try {
    const employee = await getEmployeeById(
      req.user.id,
      req.user.organization_id
    );

    if (!employee) {
      return res.status(404).json({ message: "Employee record not found" });
    }

    res.status(200).json({
      success: true,
      salary: employee,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to load salary details" });
  }
};

// GET /api/employees
const getEmployees = async (req, res) => {
  try {
    const employees = await getEmployeesByOrg(req.user.organization_id);
    res.status(200).json({
      success: true,
      count: employees.length,
      employees,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to load employees" });
  }
};

// POST /api/employees
const addEmployee = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      mobile,
      department,
      designation,
      employmentType,
      joiningDate,
      salary,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Full Name and Email are required",
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await findUserByEmail(cleanEmail);
    if (existing) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(
      password && password.trim() ? password.trim() : "Employee@123",
      10
    );

    const employee = await createEmployee(
      req.user.organization_id,
      {
        name: name.trim(),
        email: cleanEmail,
        mobile,
        department,
        designation,
        employmentType,
        joiningDate,
        salary,
      },
      hashedPassword
    );

    res.status(201).json({
      success: true,
      message: "Employee added successfully",
      employee,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to add employee" });
  }
};

// PUT /api/employees/:id
const editEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      email,
      password,
      mobile,
      department,
      designation,
      employmentType,
      joiningDate,
      salary,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Full Name and Email are required",
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const hashedPassword =
      password && password.trim()
        ? await bcrypt.hash(password.trim(), 10)
        : null;

    const employee = await updateEmployeeById(
      id,
      req.user.organization_id,
      {
        name: name.trim(),
        email: cleanEmail,
        mobile,
        department,
        designation,
        employmentType,
        joiningDate,
        salary,
      },
      hashedPassword
    );

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // Clear Redis cache so updated email/password works immediately on login
    if (redisClient.isReady) {
      await redisClient.del(`user:${cleanEmail}`);
    }

    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      employee,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to update employee" });
  }
};

// DELETE /api/employees/:id
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await deleteEmployeeById(id, req.user.organization_id);

    if (!deleted) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to delete employee" });
  }
};

module.exports = {
  getMySalary,
  getEmployees,
  addEmployee,
  editEmployee,
  deleteEmployee,
};
