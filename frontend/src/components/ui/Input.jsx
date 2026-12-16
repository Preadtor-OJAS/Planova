import React from "react"
import { cn } from "../../utils/cn"

const baseField =
  "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[#6366F1]/25 focus:border-[#6366F1]"

export const Input = React.forwardRef(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(baseField, "h-10 px-3.5", className)} {...props} />
))
Input.displayName = "Input"

export const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(baseField, "px-3.5 py-2.5 resize-y", className)}
    {...props}
  />
))
Textarea.displayName = "Textarea"

export const Select = React.forwardRef(({ className, children, ...props }, ref) => (
  <select ref={ref} className={cn(baseField, "h-10 px-3", className)} {...props}>
    {children}
  </select>
))
Select.displayName = "Select"
