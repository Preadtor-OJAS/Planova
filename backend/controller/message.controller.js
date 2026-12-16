import Message from "../models/message.model.js"
import User from "../models/user.model.js"
import { getIO } from "../socket.js"

export const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({ taskId: req.params.taskId })
      .sort({ createdAt: 1 })
    res.status(200).json({ messages })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const sendMessage = async (req, res) => {
  try {
    const { text } = req.body
    const { taskId } = req.params

    // Fetch full user from DB since token only has id and role
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    const message = await Message.create({
      taskId,
      senderId: req.user.id,
      senderName: user.name,
      senderImage: user.profileImageUrl || "",
      senderRole: req.user.role,
      text,
    })

    const io = getIO()
    io.to(`task_${taskId}`).emit("new_message", message)

    res.status(201).json({ message })
  } catch (error) {
    console.error("Message error:", error.message)
    res.status(500).json({ message: error.message })
  }
}