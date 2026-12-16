import mongoose from "mongoose"

const messageSchema = new mongoose.Schema(
  {
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    senderName: { type: String, required: true },
    senderImage: { type: String },
    senderRole: { type: String, enum: ["admin", "user"], default: "user" },
    text: { type: String, required: true },
  },
  { timestamps: true }
)

export default mongoose.model("Message", messageSchema)