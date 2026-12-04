const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.post(
  "/check-in",
  authMiddleware,
  roleMiddleware("ADMIN", "HR", "MANAGER", "EMPLOYEE"),
  async (req, res) => {
    try {
      const userId = req.user.userId;

      const [employee] = await pool.query(
        "SELECT * FROM employees WHERE user_id = ?",
        [userId],
      );

      if (employee.length === 0) {
        return res.status(404).json({ message: "Employee not found" });
      }
      const employee_Id = employee[0].id;

      const today = new Date().toISOString().split("T")[0];

      const [existingAttendance] = await pool.query(
        "SELECT * FROM attendance WHERE employee_id = ? AND attendance_date = ?",
        [employee_Id, today],
      );

      if (existingAttendance.length > 0) {
        return res.status(400).json({
          message: "Attendance already marked for today",
        });
      }

      const [result] = await pool.query(
        "INSERT INTO attendance (employee_id, attendance_date,check_in,status) VALUES (?, ?,NOW(),'PRESENT')",
        [employee_Id, today],
      );

      return res.status(201).json({
        message: "Check-in successful",
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to mark attendance" });
    }
  },
);

router.post(
  "/check-out",
  authMiddleware,
  roleMiddleware("ADMIN", "HR", "MANAGER", "EMPLOYEE"),
  async (req, res) => {
    try {
      const userId = req.user.userId;

      const [employees] = await pool.query(
        "SELECT id FROM employees WHERE user_id = ?",
        [userId],
      );

      if (employees.length === 0) {
        return res.status(404).json({
          message: "Employee not found",
        });
      }

      const employeeId = employees[0].id;

      const today = new Date().toISOString().split("T")[0];

      const [attendance] = await pool.query(
        `SELECT * FROM attendance
         WHERE employee_id = ?
         AND attendance_date = ?`,
        [employeeId, today],
      );

      if (attendance.length === 0) {
        return res.status(404).json({
          message: "Check-in not found for today",
        });
      }

      if (attendance[0].check_out !== null) {
        return res.status(409).json({
          message: "Already checked out for today",
        });
      }

      await pool.query(
        `UPDATE attendance
         SET check_out = NOW()
         WHERE employee_id = ?
         AND attendance_date = ?`,
        [employeeId, today],
      );

      return res.status(200).json({
        message: "Check-out successful",
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to check out",
      });
    }
  },
);

router.get(
  "/me",
  authMiddleware,
  roleMiddleware("ADMIN", "HR", "MANAGER", "EMPLOYEE"),
  async (req, res) => {
    try {
      const userId = req.user.userId;

      const [attendance] = await pool.query(
        `SELECT
          a.attendance_date,
          a.check_in,
          a.check_out,
          a.status
         FROM attendance a
         JOIN employees e
           ON a.employee_id = e.id
         WHERE e.user_id = ?
         ORDER BY a.attendance_date DESC`,
        [userId],
      );

      return res.status(200).json({
        attendance,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to fetch attendance",
      });
    }
  },
);

router.get(
  "/",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  async (req, res) => {
    const { date } = req.query;
    try {
      const [attendance] = await pool.query(
        `SELECT
    e.employee_id,
    u.name,
    a.attendance_date,
    a.check_in,
    a.check_out,
    a.status
   FROM attendance a
   JOIN employees e
     ON a.employee_id = e.id
   JOIN users u
     ON e.user_id = u.id
   WHERE a.attendance_date = ?
   ORDER BY a.attendance_date DESC`,
        [date],
      );
      return res.status(200).json({
        attendance,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to fetch attendance",
      });
    }
  },
);

module.exports = router;
