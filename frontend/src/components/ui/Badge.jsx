import React from "react"
import { cn } from "../../utils/cn"

const TONE_MAP = {
  neutral:
    "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  primary:
    "bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
  accent:
    "bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30",
  green:
    "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  blue:
    "bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
  amber:
    "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  red:
    "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
}

export const Badge = ({ tone = "neutral", className, children }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap",
      TONE_MAP[tone] || TONE_MAP.neutral,
      className
    )}
  >
    {children}
  </span>
)

export const StatusBadge = ({ status }) => {
  const normalized = (status || "todo").toLowerCase()
  if (normalized === "done" || normalized === "completed") {
    return (
      <Badge tone="green">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Completed
      </Badge>
    )
  }
  if (normalized === "in-progress" || normalized === "in progress") {
    return (
      <Badge tone="blue">
        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
        In Progress
      </Badge>
    )
  }
  return (
    <Badge tone="amber">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      Pending
    </Badge>
  )
}

export const PriorityBadge = ({ priority }) => {
  const map = {
    High: "red",
    Medium: "amber",
    Low: "green",
  }
  return <Badge tone={map[priority] || "neutral"}>{priority || "Low"}</Badge>
}

export const RiskBadge = ({ risk }) => {
  const map = {
    Overdue: "red",
    "At Risk": "amber",
    Safe: "green",
  }
  return <Badge tone={map[risk] || "neutral"}>{risk || "Safe"}</Badge>
}
