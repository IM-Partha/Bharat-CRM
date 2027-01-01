const express = require("express");
const {
  getMySalary,
  getEmployees,
  addEmployee,
  editEmployee,
  deleteEmployee,
} = require("../controllers/employeeController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Employee route (own salary only)
router.get("/my-salary", protect, authorize("EMPLOYEE"), getMySalary);

// Org Admin routes
router.use(protect, authorize("ORG_ADMIN"));

router.get("/", getEmployees);
router.post("/", addEmployee);
router.put("/:id", editEmployee);
router.delete("/:id", deleteEmployee);

module.exports = router;
