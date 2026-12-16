import Task from "../models/task.model.js"
import Notification from "../models/notification.model.js"
import { getIO } from "../socket.js"

export const checkDeadlines = async () => {
  try {
    const now = new Date()
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000)

    // Find tasks due within next 24 hours that are not done
    const tasks = await Task.find({
      status: { $ne: "done" },
      dueDate: { $gte: now, $lte: in24Hours },
    })

    const io = getIO()

    for (const task of tasks) {
      for (const userId of task.assignedTo) {
        // Check if we already sent this notification today
        const alreadySent = await Notification.findOne({
          userId,
          taskId: task._id,
          type: "deadline",
          createdAt: { $gte: new Date(now.setHours(0, 0, 0, 0)) },
        })

        if (!alreadySent) {
          const notification = await Notification.create({
            userId,
            message: `⏰ Task "${task.title}" is due within 24 hours!`,
            type: "deadline",
            taskId: task._id,
          })
          io.to(`user_${userId}`).emit("new_notification", notification)
        }
      }
    }

    console.log("✅ Deadline check complete")
  } catch (error) {
    console.error("Deadline check error:", error)
  }
}