import React, { useState } from "react"
import { cn } from "../../utils/cn"

const isValidImageUrl = (url) =>
  typeof url === "string" &&
  url.trim().length > 0 &&
  !url.includes("flaticon.com/512/149/149071.png")

export const UserAvatar = ({ src, name = "User", size = "md", className }) => {
  const [imgError, setImgError] = useState(false)

  const sizes = {
    xs: "h-6 w-6 text-[10px]",
    sm: "h-8 w-8 text-xs",
    md: "h-9 w-9 text-xs",
    lg: "h-11 w-11 text-sm",
    xl: "h-16 w-16 text-lg",
  }

  const initials = (name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U"

  if (isValidImageUrl(src) && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setImgError(true)}
        className={cn(
          "rounded-full object-cover border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shrink-0",
          sizes[size] || sizes.md,
          className
        )}
      />
    )
  }

  return (
    <div
      title={name}
      className={cn(
        "rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-[#6366F1] dark:text-indigo-300 font-semibold flex items-center justify-center border border-indigo-200/70 dark:border-indigo-500/30 shrink-0 select-none",
        sizes[size] || sizes.md,
        className
      )}
    >
      {initials}
    </div>
  )
}
