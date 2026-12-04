const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.get(
  "/",
  authMiddleware,
  roleMiddleware("ADMIN", "HR"),
  async (req, res) => {
    try {
      const [logs] = await pool.query(
        `SELECT
          a.id,
          a.user_id,
          u.name AS user_name,
          a.action,
          a.entity_type,
          a.entity_id,
          a.description,
          a.created_at
         FROM audit_logs a
         JOIN users u
           ON a.user_id = u.id
         ORDER BY a.created_at DESC`,
      );

      return res.status(200).json({
        logs,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to fetch audit logs",
      });
    }
  },
);

module.exports = router;
