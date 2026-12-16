// backend/routes/ai.route.js  (NEW FILE)
import express from "express"
import axios from "axios"
import { verifyToken } from "../utils/verifyUser.js"

const router = express.Router()
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000"

router.post("/recommend", verifyToken, async (req, res) => {
  try {
    const { task, skills = [] } = req.body

    const response = await axios.post(`${AI_SERVICE_URL}/ai/recommend`, {
      task,
      skills,
    })

    res.status(200).json(response.data)
  } catch (error) {
    res.status(500).json({ message: "AI service error", error: error.message })
  }
})

export default router