const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.get(
  "/summary",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  async (req, res) => {
    try {
      // Total employees
      const [totalEmployeesResult] = await pool.query(
        "SELECT COUNT(*) AS totalEmployees FROM employees",
      );

      // Active employees
      const [activeEmployeesResult] = await pool.query(
        `SELECT COUNT(*) AS activeEmployees
         FROM employees
         WHERE status = 'ACTIVE'`,
      );

      const totalEmployees = totalEmployeesResult[0].totalEmployees;

      const activeEmployees = activeEmployeesResult[0].activeEmployees;

      // Total departments
      const [totalDepartmentsResult] = await pool.query(
        "SELECT COUNT(*) AS totalDepartments FROM departments",
      );

      // Pending leaves
      const [pendingLeavesResult] = await pool.query(
        `SELECT COUNT(*) AS pendingLeaves
   FROM leaves
   WHERE status = 'PENDING'`,
      );

      const [todayAttendanceResult] = await pool.query(
        `SELECT COUNT(*) AS todayAttendance
   FROM attendance
   WHERE attendance_date = CURDATE()`,
      );

      const todayAttendance = todayAttendanceResult[0].todayAttendance;

      const [attendanceBreakdown] = await pool.query(
        `SELECT
    status,
    COUNT(*) AS count
   FROM attendance
   WHERE attendance_date = CURDATE()
   GROUP BY status`,
      );

      let recentPendingQuery = `SELECT
    l.id,
    e.employee_id,
    u.name,
    l.leave_type,
    l.start_date,
    l.end_date,
    l.reason,
    l.created_at
   FROM leaves l
   JOIN employees e
     ON l.employee_id = e.id
   JOIN users u
     ON e.user_id = u.id
   WHERE l.status = 'PENDING'`;
      const recentPendingParams = [];

      if (req.user.role === "HR") {
        recentPendingQuery += ` AND u.id != ? AND u.role IN ('MANAGER', 'EMPLOYEE')`;
        recentPendingParams.push(req.user.userId);
      }

      recentPendingQuery += ` ORDER BY l.created_at DESC LIMIT 5`;

      const [recentPendingLeaves] = await pool.query(
        recentPendingQuery,
        recentPendingParams,
      );

      const attendanceSummary = {
        PRESENT: 0,
        ABSENT: 0,
        LATE: 0,
        HALF_DAY: 0,
      };

      attendanceBreakdown.forEach((row) => {
        attendanceSummary[row.status] = row.count;
      });
      const totalDepartments = totalDepartmentsResult[0].totalDepartments;

      const pendingLeaves = pendingLeavesResult[0].pendingLeaves;
      return res.status(200).json({
        totalEmployees,
        activeEmployees,
        totalDepartments,
        pendingLeaves,
        todayAttendance,
        attendanceSummary,
        recentPendingLeaves,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to fetch dashboard summary",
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
           AND a.attendance_date = CURDATE()`,
        [userId],
      );

      const [balances] = await pool.query(
        `SELECT
    lb.leave_type,
    lb.year,
    lb.total_days,
    lb.used_days,
    (lb.total_days - lb.used_days) AS remaining_days
   FROM leave_balances lb
   JOIN employees e
     ON lb.employee_id = e.id
   WHERE e.user_id = ?
   ORDER BY lb.leave_type`,
        [userId],
      );

      const [pendingLeaveResult] = await pool.query(
        `SELECT COUNT(*) AS pendingLeaves
   FROM leaves l
   JOIN employees e
     ON l.employee_id = e.id
   WHERE e.user_id = ?
     AND l.status = 'PENDING'`,
        [userId],
      );

      const pendingLeaves = pendingLeaveResult[0].pendingLeaves;

      const [recentLeaves] = await pool.query(
        `SELECT
    l.id,
    l.leave_type,
    l.start_date,
    l.end_date,
    l.status,
    l.created_at
   FROM leaves l
   JOIN employees e
     ON l.employee_id = e.id
   WHERE e.user_id = ?
   ORDER BY l.created_at DESC
   LIMIT 5`,
        [userId],
      );
      return res.status(200).json({
        attendance: attendance.length > 0 ? attendance[0] : null,

        leaveBalance: balances,

        pendingLeaves,

        recentLeaves,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to fetch dashboard",
      });
    }
  },
);
module.exports = router;
