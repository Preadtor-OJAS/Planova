import { Server } from "socket.io"
import jwt from "jsonwebtoken"

let io

export const initSocket = (server) => {
  const envOrigins = (process.env.FRONT_END_URL || "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean)

  const allowedSocketOrigins = [
    ...envOrigins,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
  ]

  io = new Server(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true)
        const normalized = origin.replace(/\/+$/, "")
        if (
          allowedSocketOrigins.includes(normalized) ||
          normalized.endsWith(".vercel.app")
        ) {
          return callback(null, true)
        }
        return callback(new Error("Socket CORS blocked"))
      },
      methods: ["GET", "POST"],
      credentials: true,
    },
  })

  // Auth middleware for socket
  io.use((socket, next) => {
    const token = socket.handshake.auth.token
    if (!token) return next(new Error("No token"))
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      socket.user = decoded
      next()
    } catch {
      next(new Error("Invalid token"))
    }
  })

  io.on("connection", (socket) => {
    const userId = socket.user.id
    console.log(`✅ Socket connected: ${userId}`)

    // Each user joins their own room for private notifications & task sync
    socket.join(`user_${userId}`)

    // Admins join shared admins room for live dashboard/overview/member sync
    if (socket.user.role === "admin") {
      socket.join("admins")
    }

    // Join a task chat / details room
    socket.on("join_task", (taskId) => {
      if (taskId) socket.join(`task_${taskId}`)
    })

    // Leave a task chat / details room
    socket.on("leave_task", (taskId) => {
      if (taskId) socket.leave(`task_${taskId}`)
    })

    socket.on("disconnect", () => {
      console.log(`❌ Socket disconnected: ${userId}`)
    })
  })

  return io
}

// Call this from anywhere in backend to emit to a user
export const getIO = () => {
  if (!io) throw new Error("Socket not initialized")
  return io
}

export const emitTaskSync = (event, task, extraUserIds = []) => {
  if (!io || !task) return

  const taskId = task._id?.toString()
  const assignedIds = (task.assignedTo || [])
    .map((u) => (u?._id ? u._id.toString() : u?.toString()))
    .filter(Boolean)

  const rooms = new Set(["admins"])
  if (taskId) rooms.add(`task_${taskId}`)

  for (const uid of [...assignedIds, ...extraUserIds.map((id) => id?.toString()).filter(Boolean)]) {
    rooms.add(`user_${uid}`)
  }

  io.to([...rooms]).emit(event, task)
}

export const emitUsersUpdated = (payload = {}) => {
  if (!io) return
  io.to("admins").emit("users_updated", payload)
}