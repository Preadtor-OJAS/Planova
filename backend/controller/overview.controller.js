import Task from "../models/task.model.js"
import mongoose from "mongoose"

// ─────────────────────────────────────────────
// Helper: compute risk level for a single task
// ─────────────────────────────────────────────
const getRiskLevel = (dueDate, status) => {
  if (status === "done") return "Safe"                    // completed tasks are always safe
  const now  = new Date()
  const due  = new Date(dueDate)
  const diff = (due - now) / (1000 * 60 * 60 * 24)      // difference in days

  if (diff < 0)  return "Overdue"   // deadline already passed
  if (diff <= 2) return "At Risk"   // deadline within next 2 days
  return "Safe"
}

// ─────────────────────────────────────────────
// GET /api/overview/stats
// Dashboard cards: Total, Completed, Pending, Overdue
// ─────────────────────────────────────────────
export const getOverviewStats = async (req, res, next) => {
  try {
    const now = new Date()
    // For admins, show all tasks; for regular users, show tasks assigned to them
    const filter = req.user.role === "admin" ? {} : { assignedTo: req.user.id }

    const [totalTasks, completedTasks, pendingTasks, overdueTasks] =
      await Promise.all([
        Task.countDocuments(filter),
        Task.countDocuments({ status: "done", ...filter }),
        Task.countDocuments({
          status: { $in: ["todo", "in-progress"] },
          ...filter,
        }),
        Task.countDocuments({
          status: { $ne: "done" },
          dueDate: { $lt: now },
          ...filter,
        }),
      ])

    res.status(200).json({
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────
// GET /api/overview/analytics
// Charts: tasks completed per day (last 7 days) + priority distribution
// ─────────────────────────────────────────────
export const getOverviewAnalytics = async (req, res, next) => {
  try {
    // --- Completed per day (last 7 days) ---
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6) // include today = 7 days total
    sevenDaysAgo.setHours(0, 0, 0, 0)
    // For admins, show all tasks; for regular users, show tasks assigned to them
    const filter = req.user.role === "admin" ? {} : { assignedTo: req.user.id }

    const [completedPerDay, priorityRaw] = await Promise.all([
      Task.aggregate([
        {
          $match: {
            status: "done",
            updatedAt: { $gte: sevenDaysAgo },
            ...filter,
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Task.aggregate([
        { $match: filter },
        { $group: { _id: "$priority", count: { $sum: 1 } } },
      ]),
    ])

    // Build a full 7-day array (fill missing days with 0)
    const last7Days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const label = d.toISOString().split("T")[0]
      const found = completedPerDay.find((x) => x._id === label)
      last7Days.push({ date: label, completed: found ? found.count : 0 })
    }

    const priorityDistribution = ["Low", "Medium", "High"].map((p) => ({
      priority: p,
      count: priorityRaw.find((x) => x._id === p)?.count || 0,
    }))

    res.status(200).json({
      completedPerDay: last7Days,
      priorityDistribution,
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────
// GET /api/overview/tasks
// Filtered task table with risk indicator
// Query params: status, priority, userId, deadline (today | overdue)
// ─────────────────────────────────────────────
export const getOverviewTasks = async (req, res, next) => {
  try {
    const { status, priority, userId, deadline } = req.query
    const now = new Date()

    // For admins, show all tasks; for regular users, show tasks assigned to them
    const filter = req.user.role === "admin" ? {} : { assignedTo: req.user.id }

    // Filter by status
    if (status && status !== "all") {
      filter.status = status
    }

    // Filter by priority
    if (priority && priority !== "all") {
      filter.priority = priority
    }

    // Filter by assigned user
    if (userId && userId !== "all") {
      filter.assignedTo = new mongoose.Types.ObjectId(userId)
    }

    // Filter by deadline
    if (deadline === "today") {
      const startOfDay = new Date(now)
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date(now)
      endOfDay.setHours(23, 59, 59, 999)
      filter.dueDate = { $gte: startOfDay, $lte: endOfDay }
    } else if (deadline === "overdue") {
      filter.dueDate = { $lt: now }
      filter.status  = { $ne: "done" }
    }

    const tasks = await Task.find(filter)
      .sort({ updatedAt: -1 })          // latest updated first
      .populate("assignedTo", "name email profileImageUrl")
      .lean()                            // plain JS objects (faster)

    // Attach risk indicator to each task
    const tasksWithRisk = tasks.map((task) => ({
      ...task,
      riskLevel: getRiskLevel(task.dueDate, task.status),
    }))

    res.status(200).json({ tasks: tasksWithRisk })
  } catch (error) {
    next(error)
  }
}