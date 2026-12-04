const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.get(
  "/",
  authMiddleware,
  roleMiddleware("ADMIN", "HR", "MANAGER", "EMPLOYEE"),
  async (req, res) => {
    try {
      const userId = req.user.userId;

      const [notifications] = await pool.query(
        `SELECT
          id,
          title,
          message,
          type,
          is_read,
          created_at
         FROM notifications
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [userId],
      );

      return res.status(200).json({
        notifications,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to fetch notifications",
      });
    }
  },
);

module.exports = router;
