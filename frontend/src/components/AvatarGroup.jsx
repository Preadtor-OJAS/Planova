import React from "react"
import { UserAvatar } from "./ui/Avatar"

const AvatarGroup = ({ avatars = [], maxVisible = 3 }) => {
  if (!avatars || avatars.length === 0) return null

  const normalized = avatars.map((item, idx) =>
    typeof item === "string"
      ? { src: item, name: `Member ${idx + 1}` }
      : { src: item?.profileImageUrl || "", name: item?.name || `Member ${idx + 1}` }
  )

  return (
    <div className="flex items-center">
      {normalized.slice(0, maxVisible).map((item, index) => (
        <div key={index} className="-ml-2 first:ml-0 ring-2 ring-white dark:ring-slate-900 rounded-full">
          <UserAvatar src={item.src} name={item.name} size="sm" className="h-7 w-7 text-[10px]" />
        </div>
      ))}

      {normalized.length > maxVisible && (
        <div className="h-7 w-7 flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-semibold rounded-full ring-2 ring-white dark:ring-slate-900 -ml-2">
          +{normalized.length - maxVisible}
        </div>
      )}
    </div>
  )
}

export default AvatarGroup
