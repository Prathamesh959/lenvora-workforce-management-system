const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { createDepartmentSchema } = require("../schemas/departmentSchema");
const { updateDepartmentSchema } = require("../schemas/departmentSchema");
const validate = require("../middleware/validate");
const AppError = require("../utils/AppError");
router.get(
  "/",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  async (req, res, next) => {
    try {
      const [rows] = await pool.query("SELECT * FROM departments");

      return res.json(rows);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  validate(createDepartmentSchema),
  async (req, res, next) => {
    try {
      const { name, description } = req.body;

      if (!name) {
        return res.status(400).json({
          message: "Department name is required",
        });
      }

      const [existingDepartment] = await pool.query(
        "SELECT * FROM departments WHERE name = ?",
        [name],
      );

      if (existingDepartment.length > 0) {
        return res.status(409).json({
          message: "Department already exists",
        });
      }

      const [result] = await pool.query(
        "INSERT INTO departments (name, description) VALUES (?, ?)",
        [name, description || null],
      );

      await pool.query(
        `INSERT INTO audit_logs
   (user_id, action, entity_type, entity_id, description)
   VALUES (?, ?, ?, ?, ?)`,
        [
          req.user.userId,
          "CREATE_DEPARTMENT",
          "DEPARTMENT",
          result.insertId,
          `Department ${name} created`,
        ],
      );

      return res.status(201).json({
        message: "Department created successfully",
        departmentId: result.insertId,
      });
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  validate(updateDepartmentSchema),
  async (req, res, next) => {
    try {
      const departmentId = req.params.id;

      const { name, description } = req.body;

      const updates = {};

      if (name !== undefined) {
        updates.name = name;
      }

      if (description !== undefined) {
        updates.description = description;
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          message: "No fields provided for update",
        });
      }

      const fields = Object.keys(updates);

      const setClause = fields.map((field) => `${field} = ?`).join(", ");

      const values = [...Object.values(updates), departmentId];

      const sql = `
        UPDATE departments
        SET ${setClause}
        WHERE id = ?
      `;

      const [result] = await pool.query(sql, values);

      if (result.affectedRows === 0) {
        throw new AppError("Department not found", 404);
      }

      await pool.query(
        `INSERT INTO audit_logs
   (user_id, action, entity_type, entity_id, description)
   VALUES (?, ?, ?, ?, ?)`,
        [
          req.user.userId,
          "UPDATE_DEPARTMENT",
          "DEPARTMENT",
          departmentId,
          `Department ${departmentId} updated: ${fields.join(", ")}`,
        ],
      );

      return res.status(200).json({
        message: "Department updated successfully",
      });
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  async (req, res, next) => {
    try {
      const departmentId = req.params.id;

      const [employees] = await pool.query(
        "SELECT id FROM employees WHERE department_id = ?",
        [departmentId],
      );

      if (employees.length > 0) {
        throw new AppError(
          "Cannot delete department because employees are assigned to it",
          409,
        );
      }
      const [result] = await pool.query(
        "DELETE FROM departments WHERE id = ?",
        [departmentId],
      );

      if (result.affectedRows === 0) {
        throw new AppError("Department not found", 404);
      }

      await pool.query(
        `INSERT INTO audit_logs
   (user_id, action, entity_type, entity_id, description)
   VALUES (?, ?, ?, ?, ?)`,
        [
          req.user.userId,
          "DELETE_DEPARTMENT",
          "DEPARTMENT",
          departmentId,
          `Department ${departmentId} deleted`,
        ],
      );

      return res.status(200).json({
        message: "Department deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
