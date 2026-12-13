require("dotenv").config();
const http = require("http");
const express = require("express");
const pool = require("./config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const app = express();
const server = http.createServer(app);
const { Server } = require("socket.io");
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

app.set("io", io);

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) {
    return next(new Error("Authentication required"));
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded;
    return next();
  } catch {
    return next(new Error("Invalid or expired token"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.user?.userId;
  if (userId) {
    socket.join(`user_${userId}`);
  }
  console.log("User connected:", socket.id, "userId:", userId);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});
const authMiddleware = require("./middleware/authMiddleware");
const employeeRoutes = require("./routes/employeeRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const auditRoutes = require("./routes/auditRoutes");
const { registerSchema, loginSchema } = require("./schemas/authSchema");
const validate = require("./middleware/validate");
const errorMiddleware = require("./middleware/errorMiddleware");

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization",
  );
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());
const port = process.env.PORT || 3000;

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      status: "ok",
      message: "EMS backend is running!",
      database: "connected",
    });
  } catch (error) {
    console.error("Database health check failed:", error.message);

    res.status(503).json({
      status: "error",
      message: "Backend is running, but database connection failed",
      database: "disconnected",
    });
  }
});

app.use("/api/employee", employeeRoutes);
app.use("/api/department", departmentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leave", leaveRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/audit", auditRoutes);
app.get("/api/users", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id,name,email,role,created_at, updated_at FROM users",
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

app.post("/api/auth/register", validate(registerSchema), async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const [existingUser] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );
    if (existingUser.length > 0) {
      return res.status(409).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      "INSERT INTO users (name,email,password_hash) VALUES (?,?,?)",
      [name, email, hashedPassword],
    );

    res
      .status(201)
      .json({ message: "User created successfully", userId: result.insertId });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/api/auth/login", validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    const [existingUser] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );
    if (existingUser.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser[0].password_hash,
    );
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      {
        userId: existingUser[0].id,
        role: existingUser[0].role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      },
    );
    res.status(200).json({
      message: "Login successful",
      userId: existingUser[0].id,
      name: existingUser[0].name,
      role: existingUser[0].role,
      token,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// app.get(
//   "/api/admin-test",
//   authMiddleware,
//   roleMiddleware("ADMIN"),
//   (req, res) => {
//     res.send("Yes You Are the greatest admin everrr!!");
//   },
// );

app.use(errorMiddleware);
server.listen(port, "0.0.0.0", () => {
  console.log(`Server is running on port ${port}`);
});
