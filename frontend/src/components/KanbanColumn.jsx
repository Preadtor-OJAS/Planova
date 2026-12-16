import React from "react"
import { useDroppable } from "@dnd-kit/core"
import { CheckCircle2, Circle, Loader2 } from "lucide-react"

const COLUMN_META = {
  todo: {
    label: "Pending",
    dot: "bg-amber-500",
    ring: "ring-amber-400/50 border-amber-300 dark:border-amber-500/40",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    iconColor: "text-amber-500",
    Icon: Circle,
  },
  "in-progress": {
    label: "In Progress",
    dot: "bg-blue-500",
    ring: "ring-blue-400/50 border-blue-300 dark:border-blue-500/40",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
    iconColor: "text-blue-500",
    Icon: Loader2,
  },
  done: {
    label: "Completed",
    dot: "bg-emerald-500",
    ring: "ring-emerald-400/50 border-emerald-300 dark:border-emerald-500/40",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    iconColor: "text-emerald-500",
    Icon: CheckCircle2,
  },
}

const KanbanColumn = ({ id, children, count }) => {
  const { setNodeRef, isOver } = useDroppable({ id })
  const meta = COLUMN_META[id] || COLUMN_META.todo
  const StatusIcon = meta.Icon

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-2xl border transition-colors duration-150 min-h-[520px] ${
        isOver
          ? `bg-indigo-50/40 dark:bg-indigo-500/5 ring-2 ${meta.ring}`
          : "bg-slate-100/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800"
      }`}
    >
      <div className="px-4 py-3.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StatusIcon className={`h-4 w-4 ${meta.iconColor}`} />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            {meta.label}
          </h3>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${meta.badge}`}>
          {count}
        </span>
      </div>

      <div className="flex flex-col gap-3 p-3 flex-1">
        {children}

        {count === 0 && (
          <div className="flex flex-col items-center justify-center flex-1 py-12 text-center">
            <StatusIcon className="h-6 w-6 text-slate-300 dark:text-slate-700 mb-2" />
            <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
              No tasks in {meta.label}
            </p>
            <p className="text-[11px] text-slate-400/70 dark:text-slate-600 mt-0.5">
              Drag a card here to update status
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default KanbanColumn
