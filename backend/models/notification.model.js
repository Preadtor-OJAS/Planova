import mongoose from "mongoose"

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ["task_assigned", "deadline", "chat"], default: "task_assigned" },
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: "Task" },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.model("Notification", notificationSchema)