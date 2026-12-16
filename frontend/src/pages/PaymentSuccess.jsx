import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate, useSearchParams } from "react-router-dom"
import { ArrowRight, Check, CheckCircle2, Crown, Zap } from "lucide-react"
import { activateSubscription } from "../utils/subscriptionHelper"
import { Card } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import BrandLogo from "../components/ui/BrandLogo"

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { currentUser } = useSelector((state) => state.user)
  const [plan, setPlan] = useState("")

  useEffect(() => {
    const planParam = searchParams.get("plan")
    if (planParam === "pro" || planParam === "premium") {
      activateSubscription(planParam)
      setPlan(planParam)
    } else {
      navigate(
        currentUser?.role === "admin" ? "/admin/dashboard" : "/user/dashboard"
      )
    }
  }, [searchParams, navigate, currentUser])

  const handleGoToAI = () => {
    navigate(currentUser?.role === "admin" ? "/admin/ai-help" : "/user/ai-help")
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] flex flex-col items-center justify-center px-4 py-10">
      <div className="mb-6">
        <BrandLogo variant="full" size="lg" />
      </div>

      <Card className="max-w-md w-full p-8 text-center">
        <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="h-7 w-7" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mb-2">
          Payment Successful
        </h1>

        {plan === "pro" && (
          <>
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6366F1] dark:text-indigo-400 mb-3">
              <Zap className="h-4 w-4" /> Pro Plan Activated
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              You now have unlimited AI prompts every month.
            </p>
          </>
        )}

        {plan === "premium" && (
          <>
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8B5CF6] dark:text-violet-400 mb-3">
              <Crown className="h-4 w-4" /> Premium Plan Activated
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              You now have lifetime unlimited AI Task Guide access.
            </p>
          </>
        )}

        <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 mb-6 text-left space-y-2.5">
          <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
            Unlocked benefits
          </p>
          <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
            <Check className="h-3.5 w-3.5 text-emerald-500" /> Unlimited AI prompts
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
            <Check className="h-3.5 w-3.5 text-emerald-500" /> Step-by-step execution plans
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
            <Check className="h-3.5 w-3.5 text-emerald-500" /> Curated tips and live resource links
          </div>
        </div>

        <Button size="lg" onClick={handleGoToAI} className="w-full">
          Open AI Task Guide <ArrowRight className="h-4 w-4" />
        </Button>
      </Card>
    </div>
  )
}

export default PaymentSuccess
