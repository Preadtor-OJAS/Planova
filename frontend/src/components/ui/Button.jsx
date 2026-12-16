import React from "react"
import { cn } from "../../utils/cn"

const VARIANT_CLASSES = {
  primary:
    "bg-[#6366F1] hover:bg-[#5558E6] text-white border border-transparent shadow-xs focus-visible:ring-[#6366F1]/40",
  accent:
    "bg-[#8B5CF6] hover:bg-[#7C4DFF] text-white border border-transparent shadow-xs focus-visible:ring-[#8B5CF6]/40",
  secondary:
    "bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 dark:border-slate-700",
  outline:
    "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
  ghost:
    "bg-transparent hover:bg-slate-100 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 border border-transparent",
  danger:
    "bg-rose-600 hover:bg-rose-700 text-white border border-transparent shadow-xs focus-visible:ring-rose-500/40",
}

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
  md: "h-9 px-4 text-sm rounded-xl gap-2",
  lg: "h-11 px-5 text-sm rounded-xl gap-2",
}

export const Button = React.forwardRef(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2",
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    />
  )
)

Button.displayName = "Button"
