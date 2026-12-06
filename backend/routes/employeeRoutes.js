const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const roleMiddleware = require("../middleware/roleMiddleware");
const authMiddleware = require("../middleware/authMiddleware");
const AppError = require("../utils/Apperror");
const {
  createEmployeeSchema,
  updateEmployeeSchema,
} = require("../schemas/employeeSchema");
const validate = require("../middleware/validate");
const bcrypt = require("bcrypt");

router.get(
  "/",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  async (req, res, next) => {
    try {
      const [rows] = await pool.query(`
  SELECT
    employees.id,
    employees.employee_id,
    employees.user_id,
    employees.phone,
    employees.department_id,
    departments.name AS department_name,
    employees.designation,
    employees.joining_date,
    employees.status
  FROM employees
  LEFT JOIN departments
    ON employees.department_id = departments.id
`);
      res.json(rows);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  validate(createEmployeeSchema),
  async (req, res, next) => {
    try {
      const {
        name,
        email,
        password,
        role,
        phone,
        designation,
        joining_date,
        department_id,
      } = req.body;

      const allowedRoles = ["ADMIN", "HR", "MANAGER", "EMPLOYEE"];

      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          message: "Invalid role",
        });
      }

      if (req.user.role === "HR" && ["ADMIN", "HR"].includes(role)) {
        return res.status(403).json({
          message: "HR cannot create ADMIN or HR users",
        });
      }

      const [existingUser] = await pool.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
      );
      if (existingUser.length > 0) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const connection = await pool.getConnection();

      try {
        await connection.beginTransaction();
        const [userResult] = await connection.query(
          "INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)",
          [name, email, hashedPassword, role],
        );

        const userId = userResult.insertId;
        const [lastEmployee] = await connection.query(
          "SELECT id FROM employees ORDER BY id DESC LIMIT 1",
        );
        const nextNumber =
          lastEmployee.length === 0 ? 1 : lastEmployee[0].id + 1;
        const employeeId = `EMP-${String(nextNumber).padStart(3, "0")}`;
        const [employeeResult] = await connection.query(
          `INSERT INTO employees
   (employee_id, user_id, phone, designation, joining_date, department_id)
   VALUES (?, ?, ?, ?, ?, ?)`,
          [employeeId, userId, phone, designation, joining_date, department_id],
        );

        const currentYear = new Date().getFullYear();
        const defaultLeaveBalances = [
          [employeeResult.insertId, "CASUAL", currentYear, 12, 0],
          [employeeResult.insertId, "SICK", currentYear, 8, 0],
          [employeeResult.insertId, "PAID", currentYear, 15, 0],
          [employeeResult.insertId, "UNPAID", currentYear, 30, 0],
        ];
        await connection.query(
          `INSERT INTO leave_balances
   (employee_id, leave_type, year, total_days, used_days)
   VALUES ?`,
          [defaultLeaveBalances],
        );

        await connection.query(
          `INSERT INTO audit_logs
   (user_id, action, entity_type, entity_id, description)
   VALUES (?, ?, ?, ?, ?)`,
          [
            req.user.userId,
            "CREATE_EMPLOYEE",
            "EMPLOYEE",
            employeeResult.insertId,
            `Employee ${employeeId} created`,
          ],
        );

        await connection.commit();
        return res.status(201).json({
          message: "Employee created successfully",
          employeeId: employeeId,
          userId: userId,
        });
      } catch (error) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          console.error("Transaction rollback failed:", rollbackError);
        }

        next(error);
      } finally {
        connection.release();
      }
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  validate(updateEmployeeSchema),
  async (req, res, next) => {
    try {
      const employeeId = req.params.id;
      if (!/^\d+$/.test(employeeId) || Number(employeeId) < 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee ID",
        });
      }
      const { phone, designation, joining_date, status, department_id } =
        req.body;
      const updates = {};
      if (phone !== undefined) {
        updates.phone = phone;
      }

      if (designation !== undefined) {
        updates.designation = designation;
      }

      if (joining_date !== undefined) {
        updates.joining_date = joining_date;
      }

      if (status !== undefined) {
        updates.status = status;
      }

      if (department_id !== undefined) {
        updates.department_id = department_id;
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          message: "No fields provided for update",
        });
      }

      const fields = Object.keys(updates);

      const setClause = fields.map((field) => `${field} = ?`).join(", ");
      const values = [...Object.values(updates), employeeId];

      const sql = `
  UPDATE employees
  SET ${setClause}
  WHERE id = ?
`;

      const [result] = await pool.query(sql, values);

      const [employee] = await pool.query(
        "SELECT id FROM employees WHERE id = ?",
        [employeeId],
      );

      if (employee.length === 0) {
        throw new AppError("Employee not found", 404);
      }

      await pool.query(
        `INSERT INTO audit_logs
   (user_id, action, entity_type, entity_id, description)
   VALUES (?, ?, ?, ?, ?)`,
        [
          req.user.userId,
          "UPDATE_EMPLOYEE",
          "EMPLOYEE",
          employeeId,
          `Employee ${employeeId} updated: ${fields.join(", ")}`,
        ],
      );

      return res.status(200).json({
        message: "Employee updated successfully",
      });
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  "/:id/deactivate",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  async (req, res, next) => {
    try {
      const employeeId = req.params.id;
      if (!/^\d+$/.test(employeeId) || Number(employeeId) < 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee ID",
        });
      }
      await pool.query(
        "UPDATE employees SET status = 'INACTIVE' WHERE id = ?",
        [employeeId],
      );

      const [employee] = await pool.query(
        "SELECT id FROM employees WHERE id = ?",
        [employeeId],
      );

      if (employee.length === 0) {
        throw new AppError("Employee not found", 404);
      }

      await pool.query(
        `INSERT INTO audit_logs
   (user_id, action, entity_type, entity_id, description)
   VALUES (?, ?, ?, ?, ?)`,
        [
          req.user.userId,
          "DEACTIVATE_EMPLOYEE",
          "EMPLOYEE",
          employeeId,
          `Employee ${employeeId} deactivated`,
        ],
      );

      return res.status(200).json({
        message: "Employee deactivated successfully",
      });
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  "/:id/activate",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  async (req, res, next) => {
    try {
      const employeeId = req.params.id;
      if (!/^\d+$/.test(employeeId) || Number(employeeId) < 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee ID",
        });
      }
      await pool.query("UPDATE employees SET status = 'ACTIVE' WHERE id = ?", [
        employeeId,
      ]);

      const [employee] = await pool.query(
        "SELECT id FROM employees WHERE id = ?",
        [employeeId],
      );

      if (employee.length === 0) {
        throw new AppError("Employee not found", 404);
      }

      await pool.query(
        `INSERT INTO audit_logs
   (user_id, action, entity_type, entity_id, description)
   VALUES (?, ?, ?, ?, ?)`,
        [
          req.user.userId,
          "ACTIVATE_EMPLOYEE",
          "EMPLOYEE",
          employeeId,
          `Employee ${employeeId} activated`,
        ],
      );

      return res.status(200).json({
        message: "Employee activated successfully",
      });
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/me",
  authMiddleware,
  roleMiddleware("ADMIN", "HR", "EMPLOYEE", "MANAGER"),
  async (req, res, next) => {
    try {
      const userId = req.user.userId;
      const [rows] = await pool.query(
        "SELECT * FROM employees WHERE user_id = ?",
        [userId],
      );

      if (rows.length === 0) {
        throw new AppError("Employee record not found for this user", 404);
      }

      return res.json(rows[0]);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  async (req, res, next) => {
    try {
      const employeeId = req.params.id;
      if (!/^\d+$/.test(employeeId) || Number(employeeId) < 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee ID",
        });
      }
      const [rows] = await pool.query(
        `
  SELECT
      employees.id,
      employees.employee_id,
      employees.user_id,
      employees.phone,
      employees.department_id,
      departments.name AS department_name,
      employees.designation,
      employees.joining_date,
      employees.status
  FROM employees
  LEFT JOIN departments
      ON employees.department_id = departments.id
  WHERE employees.id = ?
  `,
        [employeeId],
      );
      if (rows.length === 0) {
        throw new AppError("Employee not found", 404);
      }

      res.json(rows);
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
