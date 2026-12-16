import express from "express"
import crypto from "crypto"
import Razorpay from "razorpay"
import { verifyToken } from "../utils/verifyUser.js"
import User from "../models/user.model.js"

const router = express.Router()

const isRazorpayConfigured = () => {
  const keyId = process.env.RAZORPAY_KEY_ID || ""
  const keySecret = process.env.RAZORPAY_KEY_SECRET || ""
  return (
    keyId.startsWith("rzp_") &&
    !keyId.includes("placeholder") &&
    keySecret.length > 0 &&
    !keySecret.includes("placeholder")
  )
}

// POST /api/payment/create-order
// Body: { plan: "pro" } or { plan: "premium" }
router.post("/create-order", verifyToken, async (req, res) => {
  const { plan } = req.body

  if (!plan || (plan !== "pro" && plan !== "premium")) {
    return res.status(400).json({ success: false, message: "Invalid plan" })
  }

  // Amount in paise (INR). 1 INR = 100 paise
  // Pro: ₹999/month, Premium: ₹4999 one-time
  const amount = plan === "pro" ? 99900 : 499900

  // Built-in Demo/Sandbox mode when Razorpay keys are not configured
  if (!isRazorpayConfigured()) {
    return res.status(200).json({
      success: true,
      mode: "demo",
      orderId: `order_demo_${Date.now()}`,
      amount,
      currency: "INR",
      plan,
    })
  }

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  })

  try {
    const order = await razorpay.orders.create({
      amount: amount,
      currency: "INR",
      receipt: `receipt_${plan}_${Date.now()}`,
      notes: { plan, userId: req.user.id },
    })

    res.status(200).json({
      success: true,
      mode: "razorpay",
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      plan,
    })
  } catch (error) {
    console.error("Razorpay error:", error.message)
    res.status(500).json({ success: false, message: error.message })
  }
})

// POST /api/payment/demo-complete
// Completes or simulates failure for a Demo/Sandbox checkout order
router.post("/demo-complete", verifyToken, async (req, res) => {
  const { orderId, plan, simulateFailure = false } = req.body

  if (!orderId || !String(orderId).startsWith("order_demo_")) {
    return res.status(400).json({ success: false, message: "Invalid demo order" })
  }

  if (plan !== "pro" && plan !== "premium") {
    return res.status(400).json({ success: false, message: "Invalid plan" })
  }

  if (simulateFailure) {
    return res.status(400).json({
      success: false,
      message: "Payment declined in sandbox simulation.",
    })
  }

  try {
    const paymentId = `pay_demo_${Date.now()}`
    await User.findByIdAndUpdate(req.user.id, {
      subscription: plan,
      razorpayPaymentId: paymentId,
    })

    res.status(200).json({
      success: true,
      plan,
      paymentId,
      mode: "demo",
    })
  } catch (error) {
    console.error("Demo payment error:", error.message)
    res.status(500).json({ success: false, message: error.message })
  }
})

// POST /api/payment/verify
// Verifies Razorpay HMAC signature and activates the user's plan
router.post("/verify", verifyToken, async (req, res) => {
  if (!isRazorpayConfigured()) {
    return res.status(503).json({
      success: false,
      message: "Razorpay keys are not configured in backend/.env yet.",
    })
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan } =
    req.body

  if (
    !razorpay_order_id ||
    !razorpay_payment_id ||
    !razorpay_signature ||
    (plan !== "pro" && plan !== "premium")
  ) {
    return res
      .status(400)
      .json({ success: false, message: "Missing payment verification fields" })
  }

  try {
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex")

    const expectedBuf = Buffer.from(expectedSignature, "utf8")
    const receivedBuf = Buffer.from(String(razorpay_signature), "utf8")

    if (
      expectedBuf.length !== receivedBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, receivedBuf)
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid payment signature" })
    }

    await User.findByIdAndUpdate(req.user.id, {
      subscription: plan,
      razorpayPaymentId: razorpay_payment_id,
    })

    res.status(200).json({
      success: true,
      plan,
      paymentId: razorpay_payment_id,
    })
  } catch (error) {
    console.error("Razorpay verify error:", error.message)
    res.status(500).json({ success: false, message: error.message })
  }
})

export default router