import React from "react"
import { cn } from "../../utils/cn"

export const EmptyState = ({ icon: Icon, title, description, action, className }) => (
  <div
    className={cn(
      "flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40",
      className
    )}
  >
    {Icon && (
      <div className="h-11 w-11 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] flex items-center justify-center mb-3">
        <Icon className="h-5 w-5" />
      </div>
    )}
    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h4>
    {description && (
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
        {description}
      </p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
)
