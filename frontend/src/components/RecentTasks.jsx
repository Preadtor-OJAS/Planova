import React from "react"
import moment from "moment"
import { useNavigate } from "react-router-dom"
import { useSelector } from "react-redux"
import { ArrowRight, ListTodo } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card"
import { PriorityBadge, StatusBadge } from "./ui/Badge"
import { EmptyState } from "./ui/EmptyState"

const RecentTasks = ({ tasks = [] }) => {
  const navigate = useNavigate()
  const { currentUser } = useSelector((state) => state.user)
  const isAdmin = currentUser?.role === "admin"

  const handleOpenTask = (task) => {
    if (isAdmin) {
      navigate("/admin/create-task", { state: { taskId: task._id } })
    } else {
      navigate(`/user/task-details/${task._id}`)
    }
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div>
          <CardTitle>Recent Tasks</CardTitle>
        </div>

        <button
          type="button"
          onClick={() => navigate(isAdmin ? "/admin/tasks" : "/user/tasks")}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6366F1] hover:text-[#5558E6] dark:text-indigo-400 cursor-pointer"
        >
          View all <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </CardHeader>

      <CardContent className="p-0">
        {tasks?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/80 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 text-left">Task</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Priority</th>
                  <th className="px-5 py-3 text-left">Created</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {tasks.map((task) => (
                  <tr
                    key={task._id}
                    onClick={() => handleOpenTask(task)}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-slate-100 max-w-[260px] truncate">
                      {task.title}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <StatusBadge status={task.status} />
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                      {task.createdAt
                        ? moment(task.createdAt).format("MMM D, YYYY")
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <EmptyState
              icon={ListTodo}
              title="No recent tasks yet"
              description="Tasks created or assigned in your workspace will appear here."
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default RecentTasks
