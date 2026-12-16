import React from "react"
import { cn } from "../../utils/cn"

export const Card = ({ className, children, ...props }) => (
  <div
    className={cn(
      "bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs transition-colors",
      className
    )}
    {...props}
  >
    {children}
  </div>
)

export const CardHeader = ({ className, children, ...props }) => (
  <div
    className={cn(
      "px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3",
      className
    )}
    {...props}
  >
    {children}
  </div>
)

export const CardTitle = ({ className, children, ...props }) => (
  <h3
    className={cn(
      "text-sm font-semibold text-slate-900 dark:text-slate-100 tracking-tight",
      className
    )}
    {...props}
  >
    {children}
  </h3>
)

export const CardDescription = ({ className, children, ...props }) => (
  <p
    className={cn("text-xs text-slate-500 dark:text-slate-400", className)}
    {...props}
  >
    {children}
  </p>
)

export const CardContent = ({ className, children, ...props }) => (
  <div className={cn("p-5", className)} {...props}>
    {children}
  </div>
)
