import mongoose from "mongoose"
import Task from "../models/task.model.js"
import User from "../models/user.model.js"
import Notification from "../models/notification.model.js"
import { errorHandler } from "../utils/error.js"
import { emitTaskSync, emitUsersUpdated, getIO } from "../socket.js"

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({ role: "user" }).select("-password")

    const userWithTaskCounts = await Promise.all(
      users.map(async (user) => {
        const pendingTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: "todo",
        })

        const inProgressTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: "in-progress",
        })

        const completedTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: "done",
        })

        return {
          ...user._doc,
          pendingTasks,
          inProgressTasks,
          completedTasks,
        }
      })
    )

    res.status(200).json(userWithTaskCounts)
  } catch (error) {
    next(error)
  }
}

export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password")

    if (!user) {
      return next(errorHandler(404, "User not found!"))
    }

    res.status(200).json(user)
  } catch (error) {
    next(error)
  }
}

export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(errorHandler(400, "Invalid user ID"))
    }

    if (id === req.user.id) {
      return next(errorHandler(400, "You cannot remove your own account"))
    }

    const user = await User.findById(id)
    if (!user) {
      return next(errorHandler(404, "User not found!"))
    }

    if (user.role === "admin") {
      return next(errorHandler(403, "Admin accounts cannot be removed here"))
    }

    // Find affected tasks before pulling the user from assignedTo
    const affectedTasks = await Task.find({ assignedTo: user._id }).select("_id")

    await Task.updateMany(
      { assignedTo: user._id },
      { $pull: { assignedTo: user._id } }
    )
    await Notification.deleteMany({ userId: user._id })
    await user.deleteOne()

    // Sync updated tasks & user lists across connected clients
    for (const t of affectedTasks) {
      const populated = await Task.findById(t._id).populate(
        "assignedTo",
        "name email profileImageUrl"
      )
      if (populated) {
        const completedTodoCount = populated.todoChecklist.filter(
          (item) => item.completed
        ).length
        emitTaskSync("task_updated", {
          ...populated._doc,
          completedTodoCount,
        })
      }
    }

    emitUsersUpdated({ type: "user_deleted", userId: id })

    try {
      const io = getIO()
      io.to(`user_${id}`).emit("account_removed")
    } catch {
      // socket not initialized
    }

    res.status(200).json({ message: "Team member removed successfully", userId: id })
  } catch (error) {
    next(error)
  }
}