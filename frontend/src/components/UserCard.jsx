import React from "react"
import { Trash2 } from "lucide-react"
import { Card } from "./ui/Card"
import { UserAvatar } from "./ui/Avatar"

const UserCard = ({ userInfo, onRemove }) => {
  return (
    <Card className="p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors relative">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <UserAvatar
            src={userInfo?.profileImageUrl}
            name={userInfo?.name}
            size="lg"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {userInfo?.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {userInfo?.email}
            </p>
          </div>
        </div>

        {onRemove && (
          <button
            type="button"
            title={`Remove ${userInfo?.name}`}
            aria-label={`Remove ${userInfo?.name}`}
            onClick={() => onRemove(userInfo)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
        <StatPill
          label="Pending"
          count={userInfo?.pendingTasks || 0}
          tone="bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
        />
        <StatPill
          label="Active"
          count={userInfo?.inProgressTasks || 0}
          tone="bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
        />
        <StatPill
          label="Done"
          count={userInfo?.completedTasks || 0}
          tone="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
        />
      </div>
    </Card>
  )
}

const StatPill = ({ label, count, tone }) => (
  <div className={`rounded-xl px-2.5 py-2 text-center ${tone}`}>
    <p className="text-sm font-bold leading-none">{count}</p>
    <p className="text-[11px] font-medium mt-1 opacity-85">{label}</p>
  </div>
)

export default UserCard
