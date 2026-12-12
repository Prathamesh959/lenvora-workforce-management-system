const mysql = require("mysql2/promise");
require("dotenv").config();

const poolConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

// Cloud SQL connection (Cloud Run)
if (process.env.INSTANCE_UNIX_SOCKET) {
  poolConfig.socketPath = process.env.INSTANCE_UNIX_SOCKET;
} else {
  // Local MySQL connection
  poolConfig.host = process.env.DB_HOST || "localhost";
  poolConfig.port = Number(process.env.DB_PORT || 3306);
}

const pool = mysql.createPool(poolConfig);

module.exports = pool;
