import React, { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import {
  ArrowLeft,
  Check,
  CreditCard,
  Crown,
  Loader2,
  ShieldCheck,
  Smartphone,
  X,
  Zap,
} from "lucide-react"
import toast from "react-hot-toast"
import axiosInstance from "../utils/axiosInstance"
import { activateSubscription } from "../utils/subscriptionHelper"
import { updateSubscription } from "../redux/slice/userSlice"
import { Button } from "./ui/Button"

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true)
      return
    }
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    )
    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true })
      existing.addEventListener("error", () => resolve(false), { once: true })
      return
    }
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

const UpgradeModal = ({ onClose }) => {
  const [loading, setLoading] = useState(null)
  const [demoOrder, setDemoOrder] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState("card")
  const [demoSubmitting, setDemoSubmitting] = useState(false)
  const { currentUser } = useSelector((state) => state.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const finalizeSuccess = (plan, paymentId) => {
    activateSubscription(plan)
    localStorage.setItem("razorpay_payment_id", paymentId)
    dispatch(updateSubscription(plan))
    onClose?.()
    navigate(`/payment-success?plan=${plan}`)
  }

  const handleUpgrade = async (plan) => {
    setLoading(plan)
    try {
      const response = await axiosInstance.post("/payment/create-order", { plan })

      if (!response.data.success) {
        toast.error(response.data.message || "Could not create order. Try again!")
        setLoading(null)
        return
      }

      if (response.data.mode === "demo") {
        setDemoOrder(response.data)
        setLoading(null)
        return
      }

      const scriptLoaded = await loadRazorpayScript()
      if (!scriptLoaded) {
        toast.error("Could not load Razorpay. Check your internet connection.")
        setLoading(null)
        return
      }

      const { orderId, amount, currency, keyId } = response.data

      const options = {
        key: keyId,
        amount,
        currency,
        name: "Planova",
        description: plan === "pro" ? "Pro Plan - Monthly" : "Premium Plan - Lifetime",
        order_id: orderId,
        handler: async function (razorpayResponse) {
          try {
            const verifyRes = await axiosInstance.post("/payment/verify", {
              ...razorpayResponse,
              plan,
            })

            if (verifyRes.data?.success) {
              finalizeSuccess(plan, razorpayResponse.razorpay_payment_id)
            } else {
              toast.error("Payment verification failed.")
            }
          } catch (err) {
            toast.error(
              err?.response?.data?.message || "Payment verification failed."
            )
          } finally {
            setLoading(null)
          }
        },
        prefill: {
          name: currentUser?.name || "",
          email: currentUser?.email || "",
        },
        theme: { color: "#6366F1" },
        modal: {
          ondismiss: function () {
            setLoading(null)
          },
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on("payment.failed", (resp) => {
        toast.error(resp?.error?.description || "Payment failed. Please try again.")
        setLoading(null)
      })
      rzp.open()
    } catch (error) {
      console.error("Payment error:", error)
      toast.error(
        error?.response?.data?.message ||
          "Could not connect to payment server. Try again!"
      )
      setLoading(null)
    }
  }

  const handleDemoComplete = async (simulateFailure = false) => {
    if (!demoOrder) return
    setDemoSubmitting(true)
    try {
      const res = await axiosInstance.post("/payment/demo-complete", {
        orderId: demoOrder.orderId,
        plan: demoOrder.plan,
        simulateFailure,
      })
      if (res.data?.success) {
        toast.success("Sandbox payment successful!")
        finalizeSuccess(demoOrder.plan, res.data.paymentId)
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Payment declined in sandbox simulation."
      )
    } finally {
      setDemoSubmitting(false)
    }
  }

  if (demoOrder) {
    const amountInRupees = (demoOrder.amount / 100).toLocaleString("en-IN")
    const planLabel =
      demoOrder.plan === "pro" ? "Pro Plan (Monthly)" : "Premium Plan (Lifetime)"

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] px-4"
        onClick={(e) => e.target === e.currentTarget && !demoSubmitting && onClose()}
      >
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
          <div className="bg-[#6366F1] px-6 py-5 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={demoSubmitting}
                onClick={() => setDemoOrder(null)}
                className="p-1.5 rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">Planova Checkout</span>
                  <span className="bg-amber-300 text-amber-950 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    Sandbox
                  </span>
                </div>
                <p className="text-xs text-indigo-100 mt-0.5">{planLabel}</p>
              </div>
            </div>
            <button
              type="button"
              disabled={demoSubmitting}
              onClick={onClose}
              className="text-white/80 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-6 space-y-5">
            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Order ID
                </p>
                <p className="text-xs font-mono text-slate-700 dark:text-slate-200 mt-0.5">
                  {demoOrder.orderId}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Total
                </p>
                <p className="text-xl font-bold text-slate-900 dark:text-slate-50">
                  ₹{amountInRupees}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  paymentMethod === "card"
                    ? "border-[#6366F1] bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] dark:text-indigo-300"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                }`}
              >
                <CreditCard className="h-3.5 w-3.5" /> Test Card
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("upi")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  paymentMethod === "upi"
                    ? "border-[#6366F1] bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] dark:text-indigo-300"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" /> Test UPI
              </button>
            </div>

            {paymentMethod === "card" ? (
              <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    Card Number
                  </label>
                  <input
                    type="text"
                    readOnly
                    value="4111  1111  1111  1111"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-200 font-mono text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">
                      Expiry
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="12/28"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-200 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">
                      CVV
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="123"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-200 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <label className="block text-[11px] text-slate-500 mb-1">
                  Sandbox UPI ID
                </label>
                <input
                  type="text"
                  readOnly
                  value="success@razorpay"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-200 font-mono text-xs"
                />
              </div>
            )}

            <div className="space-y-2">
              <Button
                size="lg"
                disabled={demoSubmitting}
                onClick={() => handleDemoComplete(false)}
                className="w-full"
              >
                {demoSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" /> Pay ₹{amountInRupees} (Simulate Success)
                  </>
                )}
              </Button>

              <Button
                variant="ghost"
                disabled={demoSubmitting}
                onClick={() => handleDemoComplete(true)}
                className="w-full text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-xs"
              >
                Simulate Failed Payment
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] px-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="text-center mb-6">
          <div className="w-11 h-11 bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] rounded-xl flex items-center justify-center mx-auto mb-3">
            <Zap className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Upgrade Your Plan
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Unlock unlimited AI prompts and step-by-step execution guides.
          </p>
        </div>

        <div className="space-y-4">
          <div className="border border-slate-200 dark:border-slate-700 rounded-2xl p-5 bg-slate-50/70 dark:bg-slate-800/40">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#6366F1]" />
                <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  Pro Plan
                </span>
              </div>
              <div className="text-right">
                <span className="text-xl font-bold text-slate-900 dark:text-slate-50">
                  ₹999
                </span>
                <span className="text-xs text-slate-500">/mo</span>
              </div>
            </div>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 mb-4">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-emerald-500" /> Unlimited AI prompts
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-emerald-500" /> Monthly recurring
              </li>
            </ul>
            <Button
              variant="outline"
              onClick={() => handleUpgrade("pro")}
              disabled={loading !== null}
              className="w-full"
            >
              {loading === "pro" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Opening checkout...
                </>
              ) : (
                "Subscribe — ₹999/month"
              )}
            </Button>
          </div>

          <div className="border-2 border-[#6366F1] rounded-2xl p-5 bg-indigo-50/50 dark:bg-indigo-500/10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-[#8B5CF6]" />
                <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  Premium Plan
                </span>
                <span className="bg-[#6366F1] text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                  Best Value
                </span>
              </div>
              <div className="text-right">
                <span className="text-xl font-bold text-[#6366F1] dark:text-indigo-300">
                  ₹4,999
                </span>
                <span className="text-xs text-slate-500"> once</span>
              </div>
            </div>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 mb-4">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-emerald-500" /> Unlimited AI prompts forever
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-emerald-500" /> Lifetime access, no recurring charges
              </li>
            </ul>
            <Button
              onClick={() => handleUpgrade("premium")}
              disabled={loading !== null}
              className="w-full"
            >
              {loading === "premium" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Opening checkout...
                </>
              ) : (
                "Buy Lifetime — ₹4,999"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UpgradeModal
