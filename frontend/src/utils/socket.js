import { io } from "socket.io-client"

let socket = null

export const connectSocket = () => {
  const token = localStorage.getItem("token")
  if (!token) return null

  if (socket) {
    if (socket.auth?.token === token) {
      if (!socket.connected) {
        socket.connect()
      }
      return socket
    }
    socket.disconnect()
    socket = null
  }

  socket = io(
    import.meta.env.VITE_API_URL?.replace("/api", "") || "http://127.0.0.1:3000",
    {
      auth: { token },
      transports: ["websocket", "polling"],
    }
  )

  socket.on("connect", () => console.log("🔌 Socket connected"))
  socket.on("disconnect", () => console.log("🔌 Socket disconnected"))

  return socket
}

export const getSocket = () => socket || connectSocket()

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
