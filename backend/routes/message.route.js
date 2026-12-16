import express from "express"
import { verifyToken } from "../utils/verifyUser.js"
import { getMessages, sendMessage } from "../controller/message.controller.js"

const router = express.Router()

router.get("/:taskId", verifyToken, getMessages)
router.post("/:taskId", verifyToken, sendMessage)

export default router