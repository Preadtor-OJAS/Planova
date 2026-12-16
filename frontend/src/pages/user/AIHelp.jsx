import React, { useRef, useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Lightbulb,
  ListChecks,
  Loader2,
  PlusSquare,
  Send,
  Sparkles,
  Zap,
} from "lucide-react"
import axiosInstance from "../../utils/axiosInstance"
import DashboardLayout from "../../components/DashboardLayout"
import UpgradeModal from "../../components/UpgradeModal"
import {
  canUseAI,
  getRemainingFreePrompts,
  incrementFreePrompts,
  isPaidUser,
} from "../../utils/subscriptionHelper"
import { Button } from "../../components/ui/Button"
import { Card } from "../../components/ui/Card"
import { UserAvatar } from "../../components/ui/Avatar"
import { Skeleton } from "../../components/ui/Skeleton"

const SUGGESTED_PROMPTS = [
  "Build a REST API in Node.js",
  "Master Data Structures & Algorithms",
  "Prepare for React Frontend Interview",
  "Deploy a Full-Stack App with Docker",
]

const parseResourceLink = (res) => {
  if (res && typeof res === "object") {
    const rawUrl = res.url || res.link || ""
    const href = /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : rawUrl
      ? `https://${rawUrl}`
      : `https://www.google.com/search?q=${encodeURIComponent(res.title || "")}`
    return {
      label: res.title || rawUrl || "Resource",
      href,
    }
  }

  const text = String(res || "").trim()
  const urlMatch = text.match(/https?:\/\/[^\s)]+/i)
  if (urlMatch) {
    const href = urlMatch[0]
    const cleanedLabel = text
      .replace(href, "")
      .replace(/[:\-–—\s]+$/, "")
      .trim()
    return {
      label: cleanedLabel || href,
      href,
    }
  }

  return {
    label: text,
    href: `https://www.google.com/search?q=${encodeURIComponent(text)}`,
  }
}

const AIHelp = () => {
  const { currentUser } = useSelector((state) => state.user)
  const navigate = useNavigate()
  const isAdmin = currentUser?.role === "admin"

  const [promptInput, setPromptInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([])
  const [error, setError] = useState("")
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)
  const bottomRef = useRef(null)

  const remaining = getRemainingFreePrompts(currentUser?.subscription)
  const paid = isPaidUser(currentUser?.subscription)

  const submitPrompt = async (customPrompt) => {
    const cleanTask = (customPrompt ?? promptInput).trim()
    if (!cleanTask || loading) return

    const { allowed } = canUseAI(currentUser?.subscription)
    if (!allowed) {
      setShowUpgradeModal(true)
      return
    }

    setError("")
    setPromptInput("")
    const userMsg = { id: Date.now(), role: "user", text: cleanTask }
    setMessages((prev) => [...prev, userMsg])
    setLoading(true)

    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, 50)

    try {
      const response = await axiosInstance.post("/ai/recommend", {
        task: cleanTask,
        skills: [],
      })

      const aiMsg = {
        id: Date.now() + 1,
        role: "assistant",
        taskTitle: cleanTask,
        output: response.data.ai_output,
      }
      setMessages((prev) => [...prev, aiMsg])
      incrementFreePrompts(currentUser?.subscription)
    } catch (err) {
      setError("Could not connect to AI Task Guide right now. Please try again.")
    } finally {
      setLoading(false)
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
      }, 60)
    }
  }

  const handleCreateTaskFromAI = (taskTitle, output) => {
    const tipsText = (output?.tips || []).map((t) => `• ${t}`).join("\n")
    const resourcesText = (output?.resources || [])
      .map((r) => {
        const { label, href } = parseResourceLink(r)
        return `• ${label}: ${href}`
      })
      .join("\n")

    const description = [
      `AI-generated task plan for: ${taskTitle}`,
      tipsText ? `\nKey Tips:\n${tipsText}` : "",
      resourcesText ? `\nResources:\n${resourcesText}` : "",
    ]
      .filter(Boolean)
      .join("\n")

    navigate("/admin/create-task", {
      state: {
        prefill: {
          title: taskTitle,
          description,
          todoChecklist: output?.steps || [],
        },
      },
    })
  }

  return (
    <DashboardLayout activeMenu="AI Task Guide">
      <div className="max-w-4xl mx-auto flex flex-col gap-5">
        {/* Top Bar */}
        <Card className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                AI Task Guide
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Describe any goal or task to generate actionable steps, tips, and curated links.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {paid ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/30">
                <Zap className="h-3.5 w-3.5" /> Unlimited active
              </span>
            ) : (
              <>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border ${
                    remaining === 0
                      ? "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/30"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {remaining === 0
                    ? "0 free prompts left"
                    : `${remaining} free prompt${remaining === 1 ? "" : "s"} left`}
                </span>
                <Button size="sm" onClick={() => setShowUpgradeModal(true)}>
                  <Zap className="h-3.5 w-3.5" /> Upgrade
                </Button>
              </>
            )}
          </div>
        </Card>

        {/* Conversational Thread */}
        <div className="space-y-5 min-h-[380px]">
          {messages.length === 0 && !loading && (
            <Card className="p-8 text-center">
              <div className="h-12 w-12 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] flex items-center justify-center mx-auto mb-3">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                What would you like to plan today?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                Ask for a step-by-step execution guide on any technical or project task, or pick a prompt below.
              </p>

              <div className="flex flex-wrap justify-center gap-2 mt-5">
                {SUGGESTED_PROMPTS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => submitPrompt(suggestion)}
                    className="px-3.5 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-[#6366F1] hover:text-[#6366F1] dark:hover:text-indigo-300 transition-colors cursor-pointer"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </Card>
          )}

          {messages.map((msg) =>
            msg.role === "user" ? (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start justify-end gap-3"
              >
                <div className="bg-[#6366F1] text-white px-4 py-2.5 rounded-2xl rounded-tr-sm text-sm max-w-lg shadow-xs">
                  {msg.text}
                </div>
                <UserAvatar
                  src={currentUser?.profileImageUrl}
                  name={currentUser?.name}
                  size="sm"
                />
              </motion.div>
            ) : (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-3"
              >
                <div className="h-8 w-8 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] border border-indigo-200/70 dark:border-indigo-500/30 flex items-center justify-center shrink-0 mt-1">
                  <Sparkles className="h-4 w-4" />
                </div>

                <div className="flex-1 space-y-4">
                  {/* Steps Card */}
                  <Card className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <ListChecks className="h-4 w-4 text-[#6366F1]" />
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Execution Steps
                        </h4>
                      </div>

                      {isAdmin && msg.output?.steps?.length > 0 && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleCreateTaskFromAI(msg.taskTitle, msg.output)
                          }
                        >
                          <PlusSquare className="h-3.5 w-3.5 text-[#6366F1]" />
                          Create Task from Steps
                        </Button>
                      )}
                    </div>

                    <ol className="space-y-2.5">
                      {msg.output?.steps?.map((step, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="h-6 w-6 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] dark:text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {step}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </Card>

                  {/* Tips & Resources */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <Lightbulb className="h-4 w-4 text-amber-500" />
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Pro Tips
                        </h4>
                      </div>
                      <ul className="space-y-2">
                        {msg.output?.tips?.map((tip, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </Card>

                    <Card className="p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <BookOpen className="h-4 w-4 text-blue-500" />
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Resources
                        </h4>
                      </div>
                      <ul className="space-y-2">
                        {msg.output?.resources?.map((res, i) => {
                          const { label, href } = parseResourceLink(res)
                          return (
                            <li key={i}>
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6366F1] dark:text-indigo-400 hover:underline"
                              >
                                <ExternalLink className="h-3 w-3 shrink-0" />
                                <span>{label}</span>
                              </a>
                            </li>
                          )
                        })}
                      </ul>
                    </Card>
                  </div>
                </div>
              </motion.div>
            )
          )}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] flex items-center justify-center shrink-0">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
              <Card className="flex-1 p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Generating your structured task guide...
                </div>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </Card>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Sticky Composer */}
        <Card className="p-3 sticky bottom-4 shadow-lg">
          {remaining === 0 && !paid ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-2 py-1">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                You&apos;ve reached the 5 free prompt limit. Upgrade to unlock unlimited AI task guides.
              </p>
              <Button onClick={() => setShowUpgradeModal(true)}>
                <Zap className="h-4 w-4" /> Upgrade Plan
              </Button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                submitPrompt()
              }}
              className="flex items-center gap-2.5"
            >
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ask Planova AI how to plan or execute any task..."
                className="flex-1 h-10 px-3.5 text-sm bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
              />
              <Button
                type="submit"
                disabled={loading || !promptInput.trim()}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Generate
              </Button>
            </form>
          )}
        </Card>
      </div>

      {showUpgradeModal && (
        <UpgradeModal onClose={() => setShowUpgradeModal(false)} />
      )}
    </DashboardLayout>
  )
}

export default AIHelp
