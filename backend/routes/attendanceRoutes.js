const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

function parseMinutes(hhmm, fallbackMinutes) {
  if (!hhmm || !/^\d{1,2}:\d{2}$/.test(hhmm)) return fallbackMinutes;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function getTodayLocalDate(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function determineCheckInStatus(now = new Date()) {
  const lateMinutes = parseMinutes(process.env.LATE_CUTOFF_TIME, 9 * 60 + 45);
  const halfDayMinutes = parseMinutes(process.env.HALF_DAY_CUTOFF_TIME, 12 * 60);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  if (currentMinutes > halfDayMinutes) return "HALF_DAY";
  if (currentMinutes > lateMinutes) return "LATE";
  return "PRESENT";
}

function parseCheckInDate(checkInValue, attendanceDate, fallbackDate = new Date()) {
  if (checkInValue instanceof Date) return checkInValue;
  const str = String(checkInValue || "");
  if (/^\d{2}:\d{2}(:\d{2})?$/.test(str)) {
    const [h, m, s = 0] = str.split(":").map(Number);
    let baseDate = new Date(fallbackDate);
    if (attendanceDate instanceof Date) {
      baseDate = new Date(attendanceDate);
    } else if (typeof attendanceDate === "string" && /^\d{4}-\d{2}-\d{2}/.test(attendanceDate)) {
      const [y, mo, da] = attendanceDate.slice(0, 10).split("-").map(Number);
      baseDate = new Date(y, mo - 1, da);
    }
    baseDate.setHours(h, m, s, 0);
    return baseDate;
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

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

      const now = new Date();
      const today = getTodayLocalDate(now);

      const [existingAttendance] = await pool.query(
        "SELECT * FROM attendance WHERE employee_id = ? AND attendance_date = ?",
        [employee_Id, today],
      );

      if (existingAttendance.length > 0) {
        return res.status(400).json({
          message: "Attendance already marked for today",
        });
      }

      const status = determineCheckInStatus(now);

      const [result] = await pool.query(
        "INSERT INTO attendance (employee_id, attendance_date, check_in, status) VALUES (?, ?, NOW(), ?)",
        [employee_Id, today, status],
      );

      return res.status(201).json({
        message: "Check-in successful",
        status,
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

      const now = new Date();
      const today = getTodayLocalDate(now);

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

      const minFullDayHours = Number(process.env.MIN_FULL_DAY_HOURS || 4);
      const checkInDate = parseCheckInDate(
        attendance[0].check_in,
        attendance[0].attendance_date,
        now,
      );
      let finalStatus = attendance[0].status;

      if (checkInDate) {
        const workedHours = (now.getTime() - checkInDate.getTime()) / (1000 * 60 * 60);
        if (workedHours < minFullDayHours) {
          finalStatus = "HALF_DAY";
        }
      }

      await pool.query(
        `UPDATE attendance
         SET check_out = NOW(),
             status = ?
         WHERE employee_id = ?
         AND attendance_date = ?`,
        [finalStatus, employeeId, today],
      );

      return res.status(200).json({
        message: "Check-out successful",
        status: finalStatus,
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
