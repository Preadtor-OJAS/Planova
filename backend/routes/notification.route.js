import express from "express"
import { verifyToken } from "../utils/verifyUser.js"
import {
  getNotifications,
  markAllRead,
  markOneRead,
} from "../controller/notification.controller.js"

const router = express.Router()

router.get("/", verifyToken, getNotifications)
router.put("/mark-all-read", verifyToken, markAllRead)
router.put("/:id/read", verifyToken, markOneRead)

export default router