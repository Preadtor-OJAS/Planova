import dotenv from "dotenv"
dotenv.config()  // ← MUST be first

import express from "express"
import cors from "cors"
import mongoose from "mongoose"
import cookieParser from "cookie-parser"
import path from "path"
import { fileURLToPath } from "url"
import { createServer } from "http"

import authRoutes from "./routes/auth.route.js"
import userRoutes from "./routes/user.route.js"
import taskRoutes from "./routes/task.route.js"
import reportRoutes from "./routes/report.route.js"
import overviewRoutes from "./routes/overview.route.js"
import aiRoute from "./routes/ai.route.js"
import paymentRoute from "./routes/payment.route.js"
import notificationRoute from "./routes/notification.route.js"
import messageRoute from "./routes/message.route.js"

import upload, { buildUploadFilename } from "./utils/multer.js"
import Upload from "./models/upload.model.js"
import { verifyToken } from "./utils/verifyUser.js"
import { initSocket } from "./socket.js"
import { checkDeadlines } from "./utils/deadlineChecker.js"

// Run deadline check every hour
setInterval(checkDeadlines, 60 * 60 * 1000)
// Also run once on startup
setTimeout(checkDeadlines, 5000)

dotenv.config()

// Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// ─────────────────────────────────────────────
// 🔗 MongoDB Connection
// ─────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Database is connected"))
  .catch((err) => console.log("❌ DB Error:", err))

const app = express()
app.set("trust proxy", 1)

// ─────────────────────────────────────────────
// 🌐 CORS
// ─────────────────────────────────────────────
const envOrigins = (process.env.FRONT_END_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean)

const allowedOrigins = [
  ...envOrigins,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
]

const corsOriginCheck = (origin, callback) => {
  if (!origin) return callback(null, true)
  const normalized = origin.replace(/\/+$/, "")
  if (allowedOrigins.includes(normalized) || normalized.endsWith(".vercel.app")) {
    return callback(null, true)
  }
  return callback(new Error(`CORS blocked for origin: ${origin}`))
}

app.use(
  cors({
    origin: corsOriginCheck,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
)

// ─────────────────────────────────────────────
// 🧠 Middlewares
// ─────────────────────────────────────────────
app.use(express.json())
app.use(cookieParser())

// ─────────────────────────────────────────────
// 🧪 Test Route
// ─────────────────────────────────────────────
app.get("/", (req, res) => {
  res.send("API is working 🚀")
})

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" })
})

// ─────────────────────────────────────────────
// 📦 API Routes
// ─────────────────────────────────────────────
app.use("/api/auth", authRoutes)
app.use("/api/users", userRoutes)
app.use("/api/tasks", taskRoutes)
app.use("/api/reports", reportRoutes)
app.use("/api/overview", overviewRoutes)
app.use("/api/ai", aiRoute)
app.use("/api/payment", paymentRoute)
app.use("/api/notifications", notificationRoute)
app.use("/api/messages", messageRoute)

// ─────────────────────────────────────────────
// 📁 File Upload Route
// ─────────────────────────────────────────────
app.post("/api/upload", verifyToken, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file provided" })
    }

    const filename = buildUploadFilename(req.file.originalname)
    await Upload.create({
      filename,
      originalName: req.file.originalname,
      contentType: req.file.mimetype || "application/octet-stream",
      size: req.file.size,
      data: req.file.buffer,
      uploadedBy: req.user?.id || null,
    })

    const filePath = `/uploads/${filename}`

    res.status(200).json({
      success: true,
      filePath,
      filename,
      originalName: req.file.originalname,
      size: req.file.size,
    })
  } catch (error) {
    console.error("Upload error:", error)

    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// ─────────────────────────────────────────────
// 📂 Serve Uploaded Files (MongoDB + local disk fallback)
// ─────────────────────────────────────────────
app.get("/uploads/:filename", async (req, res, next) => {
  try {
    const fileDoc = await Upload.findOne({ filename: req.params.filename })
    if (!fileDoc) {
      return next()
    }

    const safeName = (fileDoc.originalName || fileDoc.filename).replace(
      /["\r\n]/g,
      "_"
    )
    res.set("Content-Type", fileDoc.contentType || "application/octet-stream")
    res.set("Content-Disposition", `inline; filename="${safeName}"`)
    res.set("Cache-Control", "public, max-age=31536000, immutable")
    res.set("Cross-Origin-Resource-Policy", "cross-origin")
    return res.send(fileDoc.data)
  } catch (error) {
    next(error)
  }
})

app.use("/uploads", express.static(path.join(__dirname, "uploads")))

// ─────────────────────────────────────────────
// ❌ Global Error Handler
// ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE" || err.code === "FILE_TOO_LARGE") {
      return res.status(413).json({
        success: false,
        message: "File size exceeds 10MB limit",
      })
    }

    if (err.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        success: false,
        message: "Too many files uploaded",
      })
    }

    return res.status(400).json({
      success: false,
      message: err.message,
    })
  }

  if (err.message && err.message.includes("not allowed")) {
    return res.status(400).json({
      success: false,
      message: err.message,
    })
  }

  const statusCode = err.statusCode || 500
  const message = err.message || "Internal Server Error"

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  })
})

// ─────────────────────────────────────────────
// 🚀 Start Server + Socket.io
// ─────────────────────────────────────────────
const PORT = process.env.PORT || 3000

const httpServer = createServer(app)

initSocket(httpServer)

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  
  // Start deadline checker after server is ready
  setTimeout(checkDeadlines, 5000)
  setInterval(checkDeadlines, 60 * 60 * 1000)
})