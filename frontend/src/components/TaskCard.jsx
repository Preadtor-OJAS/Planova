import React from "react"
import moment from "moment"
import { Calendar, CheckSquare, Paperclip } from "lucide-react"
import Progress from "./Progress"
import AvatarGroup from "./AvatarGroup"
import { PriorityBadge } from "./ui/Badge"

const TaskCard = ({
  title,
  description,
  priority,
  status,
  progress,
  dueDate,
  assignedTo,
  attachments,
  completedTodoCount,
  todoChecklist,
  onClick,
}) => {
  const attachmentCount = attachments?.length || 0
  const checklistTotal = todoChecklist?.length || 0
  const checklistDone =
    completedTodoCount ??
    (todoChecklist ? todoChecklist.filter((i) => i.completed).length : 0)

  const computedProgress =
    typeof progress === "number"
      ? progress
      : checklistTotal > 0
      ? Math.round((checklistDone / checklistTotal) * 100)
      : status === "done"
      ? 100
      : 0

  const isOverdue =
    status !== "done" && dueDate && new Date(dueDate) < new Date()

  return (
    <div
      onClick={onClick}
      className="group bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-[#6366F1]/50 dark:hover:border-[#6366F1]/50 hover:shadow-md transition-[border-color,box-shadow] duration-150 cursor-pointer"
    >
      {/* Top badges */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <PriorityBadge priority={priority} />
        {isOverdue && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-200/70 dark:border-rose-500/30">
            Overdue
          </span>
        )}
      </div>

      {/* Title & description */}
      <div className="mt-3">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 group-hover:text-[#6366F1] dark:group-hover:text-indigo-400 transition-colors">
          {title}
        </h4>
        {description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {/* Progress */}
      <div className="mt-3.5 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 font-medium">
            <CheckSquare className="h-3 w-3" />
            {checklistDone}/{checklistTotal} steps
          </span>
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {computedProgress}%
          </span>
        </div>
        <Progress progress={computedProgress} status={status} />
      </div>

      {/* Footer */}
      <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <AvatarGroup avatars={assignedTo || []} maxVisible={3} />

        <div className="flex items-center gap-2.5 text-[11px]">
          {attachmentCount > 0 && (
            <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500 font-medium">
              <Paperclip className="h-3 w-3" />
              {attachmentCount}
            </span>
          )}

          <span
            className={`inline-flex items-center gap-1 font-medium ${
              isOverdue
                ? "text-rose-500"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <Calendar className="h-3 w-3" />
            {dueDate ? moment(dueDate).format("MMM D") : "—"}
          </span>
        </div>
      </div>
    </div>
  )
}

export default TaskCard
