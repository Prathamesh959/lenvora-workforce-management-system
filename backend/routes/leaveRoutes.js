const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { createLeaveSchema } = require("../schemas/leaveSchema");
const validate = require("../middleware/validate");

router.post(
  "/",
  authMiddleware,
  roleMiddleware("HR", "MANAGER", "EMPLOYEE"),
  validate(createLeaveSchema),
  async (req, res) => {
    try {
      const userId = req.user.userId;

      const { leave_type, start_date, end_date, reason } = req.body;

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

      const [existingLeaves] = await pool.query(
        `SELECT id
         FROM leaves
         WHERE employee_id = ?
           AND status IN ('PENDING', 'APPROVED')
           AND start_date <= ?
           AND end_date >= ?`,
        [employeeId, end_date, start_date],
      );

      if (existingLeaves.length > 0) {
        return res.status(409).json({
          message: "Leave dates overlap with an existing leave request",
        });
      }

      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

      if (start_date < today) {
        return res.status(400).json({
          message: "Start date cannot be in the past",
        });
      }

      if (end_date < start_date) {
        return res.status(400).json({
          message: "End date cannot be before start date",
        });
      }

      const [result] = await pool.query(
        `INSERT INTO leaves
        (employee_id, leave_type, start_date, end_date, reason)
        VALUES (?, ?, ?, ?, ?)`,
        [employeeId, leave_type, start_date, end_date, reason || null],
      );

      const applicantRole = req.user.role;
      let reviewerRoles = ["ADMIN", "HR", "MANAGER"];
      if (applicantRole === "HR") {
        reviewerRoles = ["ADMIN"];
      } else if (applicantRole === "MANAGER") {
        reviewerRoles = ["ADMIN", "HR"];
      }

      const [reviewers] = await pool.query(
        `SELECT id
   FROM users
   WHERE role IN (?)
     AND id != ?`,
        [reviewerRoles, userId],
      );

      const io = req.app.get("io");
      for (const reviewer of reviewers) {
        await pool.query(
          `INSERT INTO notifications
     (user_id, title, message, type)
     VALUES (?, ?, ?, 'LEAVE')`,
          [
            reviewer.id,
            "New Leave Request",
            "A new leave request has been submitted for review.",
          ],
        );
        if (io) {
          io.to(`user_${reviewer.id}`).emit("notification:new", {
            title: "New Leave Request",
            message: "A new leave request has been submitted for review.",
            type: "LEAVE",
          });
        }
      }

      return res.status(201).json({
        message: "Leave applied successfully",
        leaveId: result.insertId,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to apply leave",
      });
    }
  },
);

router.get(
  "/unread-count",
  authMiddleware,
  roleMiddleware("ADMIN", "HR", "MANAGER", "EMPLOYEE"),
  async (req, res) => {
    try {
      const userId = req.user.userId;

      const [result] = await pool.query(
        `SELECT COUNT(*) AS unreadCount
         FROM notifications
         WHERE user_id = ?
           AND is_read = FALSE`,
        [userId],
      );

      return res.status(200).json({
        unreadCount: result[0].unreadCount,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to fetch unread notification count",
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

      const [leaves] = await pool.query(
        `SELECT
          l.id,
          l.leave_type,
          l.start_date,
          l.end_date,
          l.reason,
          l.status,
          l.reviewed_by,
          l.reviewed_at,
          l.created_at
         FROM leaves l
         JOIN employees e
           ON l.employee_id = e.id
         WHERE e.user_id = ?
         ORDER BY l.created_at DESC`,
        [userId],
      );

      return res.status(200).json({
        leaves,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to fetch leave records",
      });
    }
  },
);

router.get(
  "/",
  authMiddleware,
  roleMiddleware("ADMIN", "HR", "MANAGER"),
  async (req, res) => {
    try {
      const { status } = req.query;
      const allowedStatuses = ["PENDING", "APPROVED", "REJECTED"];

      if (status && !allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid leave status",
        });
      }
      let query = `
  SELECT
    l.id,
    e.employee_id,
    u.name,
    l.leave_type,
    l.start_date,
    l.end_date,
    l.reason,
    l.status,
    l.reviewed_by,
    l.reviewed_at,
    l.created_at
  FROM leaves l
  JOIN employees e
    ON l.employee_id = e.id
  JOIN users u
    ON e.user_id = u.id
`;

      const conditions = [];
      const params = [];

      if (req.user.role === "HR") {
        conditions.push("u.id != ?");
        params.push(req.user.userId);
        conditions.push("u.role IN ('MANAGER', 'EMPLOYEE')");
      } else if (req.user.role === "MANAGER") {
        conditions.push("u.id != ?");
        params.push(req.user.userId);
        conditions.push("u.role = 'EMPLOYEE'");
      }

      if (status) {
        conditions.push("l.status = ?");
        params.push(status);
      }

      if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(" AND ")}`;
      }

      query += ` ORDER BY l.created_at DESC`;

      const [leaves] = await pool.query(query, params);

      return res.status(200).json({
        leaves,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to fetch leave records",
      });
    }
  },
);

router.get(
  "/balance",
  authMiddleware,
  roleMiddleware("ADMIN", "HR", "MANAGER", "EMPLOYEE"),
  async (req, res) => {
    try {
      const userId = req.user.userId;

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

      return res.status(200).json({
        balances,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to fetch leave balance",
      });
    }
  },
);

router.patch(
  "/:id/approve",
  authMiddleware,
  roleMiddleware("ADMIN", "HR", "MANAGER"),
  async (req, res) => {
    let connection;

    try {
      connection = await pool.getConnection();

      // Start transaction
      await connection.beginTransaction();

      const leaveId = req.params.id;
      const reviewerId = req.user.userId;

      // 1. Find the leave
      const [leaves] = await connection.query(
        `SELECT *
   FROM leaves
   WHERE id = ?
   FOR UPDATE`,
        [leaveId],
      );

      if (leaves.length === 0) {
        await connection.rollback();

        return res.status(404).json({
          message: "Leave request not found",
        });
      }

      const leave = leaves[0];

      const [employee] = await connection.query(
        `SELECT e.user_id, u.role
   FROM employees e
   JOIN users u ON e.user_id = u.id
   WHERE e.id = ?`,
        [leave.employee_id],
      );

      if (employee.length === 0) {
        await connection.rollback();

        return res.status(404).json({
          message: "Employee not found",
        });
      }

      if (employee[0].user_id === reviewerId) {
        await connection.rollback();

        return res.status(403).json({
          message: "You cannot approve your own leave request",
        });
      }

      if (employee[0].role === "HR" && req.user.role !== "ADMIN") {
        await connection.rollback();

        return res.status(403).json({
          message: "Only ADMIN can approve HR leave requests",
        });
      }

      if (employee[0].role === "MANAGER" && req.user.role === "MANAGER") {
        await connection.rollback();

        return res.status(403).json({
          message: "Managers cannot approve other Manager leave requests",
        });
      }

      // 2. Make sure leave is still pending
      if (leave.status !== "PENDING") {
        await connection.rollback();

        return res.status(409).json({
          message: `Leave is already ${leave.status.toLowerCase()}`,
        });
      }

      // 3. Calculate number of leave days
      const startDate = new Date(leave.start_date);
      const endDate = new Date(leave.end_date);

      const leaveDays =
        Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

      // 4. Get leave balance
      const leaveYear = new Date(leave.start_date).getFullYear();

      const [balance] = await connection.query(
        `SELECT *
         FROM leave_balances
         WHERE employee_id = ?
           AND leave_type = ?
           AND year = ?`,
        [leave.employee_id, leave.leave_type, leaveYear],
      );

      if (balance.length === 0) {
        await connection.rollback();

        return res.status(400).json({
          message: "Leave balance not configured",
        });
      }

      // 5. Calculate remaining balance
      const remainingDays = balance[0].total_days - balance[0].used_days;

      // 6. Check sufficient balance
      if (leaveDays > remainingDays) {
        await connection.rollback();

        return res.status(400).json({
          message: "Insufficient leave balance",
        });
      }

      // 7. Update used leave days
      await connection.query(
        `UPDATE leave_balances
         SET used_days = used_days + ?
         WHERE employee_id = ?
           AND leave_type = ?
           AND year = ?`,
        [leaveDays, leave.employee_id, leave.leave_type, leaveYear],
      );

      // 8. Approve the leave
      await connection.query(
        `UPDATE leaves
         SET status = 'APPROVED',
             reviewed_by = ?,
             reviewed_at = NOW()
         WHERE id = ?`,
        [reviewerId, leaveId],
      );

      await connection.query(
        `INSERT INTO notifications
   (user_id, title, message, type)
   VALUES (?, ?, ?, 'LEAVE')`,
        [
          employee[0].user_id,
          "Leave Approved",
          "Your leave request has been approved.",
        ],
      );

      await connection.query(
        `INSERT INTO audit_logs
   (user_id, action, entity_type, entity_id, description)
   VALUES (?, ?, ?, ?, ?)`,
        [
          reviewerId,
          "APPROVE_LEAVE",
          "LEAVE",
          leaveId,
          "Leave request approved",
        ],
      );
      // 9. Everything succeeded
      await connection.commit();

      const io = req.app.get("io");
      if (io) {
        io.to(`user_${employee[0].user_id}`).emit("notification:new", {
          title: "Leave Approved",
          message: "Your leave request has been approved.",
          type: "LEAVE",
        });
      }

      return res.status(200).json({
        message: "Leave approved successfully",
        leaveDays,
      });
    } catch (error) {
      // Something failed → undo everything
      if (connection) {
        await connection.rollback();
      }

      console.error(error);

      return res.status(500).json({
        message: "Failed to approve leave",
      });
    } finally {
      // Return connection to pool
      if (connection) {
        connection.release();
      }
    }
  },
);

router.patch(
  "/:id/reject",
  authMiddleware,
  roleMiddleware("ADMIN", "HR", "MANAGER"),
  async (req, res) => {
    let connection;

    try {
      connection = await pool.getConnection();

      await connection.beginTransaction();

      const leaveId = req.params.id;
      const reviewerId = req.user.userId;

      // 1. Lock the leave row
      const [leaves] = await connection.query(
        `SELECT *
         FROM leaves
         WHERE id = ?
         FOR UPDATE`,
        [leaveId],
      );

      if (leaves.length === 0) {
        await connection.rollback();

        return res.status(404).json({
          message: "Leave request not found",
        });
      }

      const leave = leaves[0];

      const [employee] = await connection.query(
        `SELECT e.user_id, u.role
   FROM employees e
   JOIN users u ON e.user_id = u.id
   WHERE e.id = ?`,
        [leave.employee_id],
      );

      if (employee.length === 0) {
        await connection.rollback();

        return res.status(404).json({
          message: "Employee not found",
        });
      }

      if (employee[0].user_id === reviewerId) {
        await connection.rollback();

        return res.status(403).json({
          message: "You cannot reject your own leave request",
        });
      }

      if (employee[0].role === "HR" && req.user.role !== "ADMIN") {
        await connection.rollback();

        return res.status(403).json({
          message: "Only ADMIN can reject HR leave requests",
        });
      }

      if (employee[0].role === "MANAGER" && req.user.role === "MANAGER") {
        await connection.rollback();

        return res.status(403).json({
          message: "Managers cannot reject other Manager leave requests",
        });
      }
      // 2. Only PENDING leaves can be rejected
      if (leave.status !== "PENDING") {
        await connection.rollback();

        return res.status(409).json({
          message: `Leave is already ${leave.status.toLowerCase()}`,
        });
      }

      // 3. Reject the leave
      await connection.query(
        `UPDATE leaves
         SET status = 'REJECTED',
             reviewed_by = ?,
             reviewed_at = NOW()
         WHERE id = ?`,
        [reviewerId, leaveId],
      );

      await connection.query(
        `INSERT INTO notifications
   (user_id, title, message, type)
   VALUES (?, ?, ?, 'LEAVE')`,
        [
          employee[0].user_id,
          "Leave Rejected",
          "Your leave request has been rejected.",
        ],
      );

      await connection.query(
        `INSERT INTO audit_logs
   (user_id, action, entity_type, entity_id, description)
   VALUES (?, ?, ?, ?, ?)`,
        [
          reviewerId,
          "REJECT_LEAVE",
          "LEAVE",
          leaveId,
          "Leave request rejected",
        ],
      );

      // 4. Commit
      await connection.commit();

      const io = req.app.get("io");
      if (io) {
        io.to(`user_${employee[0].user_id}`).emit("notification:new", {
          title: "Leave Rejected",
          message: "Your leave request has been rejected.",
          type: "LEAVE",
        });
      }

      return res.status(200).json({
        message: "Leave rejected successfully",
      });
    } catch (error) {
      if (connection) {
        await connection.rollback();
      }

      console.error(error);

      return res.status(500).json({
        message: "Failed to reject leave",
      });
    } finally {
      if (connection) {
        connection.release();
      }
    }
  },
);

router.patch(
  "/read-all",
  authMiddleware,
  roleMiddleware("ADMIN", "HR", "MANAGER", "EMPLOYEE"),
  async (req, res) => {
    try {
      const userId = req.user.userId;

      await pool.query(
        `UPDATE notifications
         SET is_read = TRUE
         WHERE user_id = ?
           AND is_read = FALSE`,
        [userId],
      );

      return res.status(200).json({
        message: "All notifications marked as read",
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to mark notifications as read",
      });
    }
  },
);

router.patch(
  "/:id/read",
  authMiddleware,
  roleMiddleware("ADMIN", "HR", "MANAGER", "EMPLOYEE"),
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const notificationId = req.params.id;

      const [result] = await pool.query(
        `UPDATE notifications
         SET is_read = TRUE
         WHERE id = ?
           AND user_id = ?`,
        [notificationId, userId],
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Notification not found",
        });
      }

      return res.status(200).json({
        message: "Notification marked as read",
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to mark notification as read",
      });
    }
  },
);

module.exports = router;
