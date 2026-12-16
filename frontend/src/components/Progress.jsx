import React from "react"

const Progress = ({ progress = 0, status }) => {
  const safeProgress = Math.max(0, Math.min(100, Number(progress) || 0))
  const normalized = (status || "").toLowerCase()

  const barColor =
    normalized === "done" || normalized === "completed"
      ? "bg-emerald-500"
      : normalized === "in-progress" || normalized === "in progress"
      ? "bg-blue-500"
      : "bg-amber-500"

  return (
    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
      <div
        className={`${barColor} h-full rounded-full transition-all duration-300`}
        style={{ width: `${safeProgress}%` }}
      />
    </div>
  )
}

export default Progress
