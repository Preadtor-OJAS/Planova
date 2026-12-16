import Notification from "../models/notification.model.js"

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20)
    res.status(200).json({ notifications })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.id, isRead: false },
      { isRead: true }
    )
    res.status(200).json({ message: "All marked as read" })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const markOneRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true })
    res.status(200).json({ message: "Marked as read" })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}