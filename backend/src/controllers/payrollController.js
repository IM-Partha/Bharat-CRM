const {
  getCurrentMonthIST,
  getPayrollByOrg,
  findOrgEmployee,
  upsertPayrollPayment,
  getPayrollByEmployee,
} = require("../models/payrollModel");

const VALID_MODES = ["UPI", "Cheque", "NEFT"];
const VALID_STATUS = ["Paid", "Pending"];

// GET /api/payroll?month=YYYY-MM (ORG_ADMIN)
const getOrgPayroll = async (req, res) => {
  try {
    const month = req.query.month
      ? String(req.query.month).trim()
      : getCurrentMonthIST();

    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res
        .status(400)
        .json({ message: "Invalid month format. Use YYYY-MM" });
    }

    const employees = await getPayrollByOrg(req.user.organization_id, month);
    res.status(200).json({
      success: true,
      month,
      count: employees.length,
      employees,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to load payroll" });
  }
};

// POST /api/payroll/pay (ORG_ADMIN)
const updatePayrollStatus = async (req, res) => {
  try {
    const { employeeId, paymentMode, status, month } = req.body;
    const targetMonth = month ? String(month).trim() : getCurrentMonthIST();

    if (!employeeId) {
      return res.status(400).json({ message: "Employee ID is required" });
    }
    if (!/^\d{4}-\d{2}$/.test(targetMonth)) {
      return res
        .status(400)
        .json({ message: "Invalid month format. Use YYYY-MM" });
    }
    if (!VALID_MODES.includes(paymentMode)) {
      return res
        .status(400)
        .json({ message: "Payment mode must be UPI, Cheque, or NEFT" });
    }
    if (!VALID_STATUS.includes(status)) {
      return res
        .status(400)
        .json({ message: "Status must be Paid or Pending" });
    }

    const employee = await findOrgEmployee(
      employeeId,
      req.user.organization_id
    );
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const payment = await upsertPayrollPayment({
      organizationId: req.user.organization_id,
      employeeId,
      month: targetMonth,
      amount: Number(employee.salary) || 0,
      paymentMode,
      status,
    });

    res.status(200).json({
      success: true,
      message:
        status === "Paid"
          ? `Marked ${employee.name}'s salary as Paid via ${paymentMode}`
          : `Marked ${employee.name}'s salary as Pending`,
      payment,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to update payroll status" });
  }
};

// GET /api/payroll/my-payments (EMPLOYEE)
const getMyPayments = async (req, res) => {
  try {
    const payments = await getPayrollByEmployee(
      req.user.id,
      req.user.organization_id
    );
    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to load salary payments" });
  }
};

module.exports = {
  getOrgPayroll,
  updatePayrollStatus,
  getMyPayments,
};
