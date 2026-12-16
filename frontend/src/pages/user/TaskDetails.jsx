import React, { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import moment from "moment"
import { ArrowLeft, Calendar, ExternalLink } from "lucide-react"
import toast from "react-hot-toast"
import axiosInstance from "../../utils/axiosInstance"
import DashboardLayout from "../../components/DashboardLayout"
import AvatarGroup from "../../components/AvatarGroup"
import TaskChat from "../../components/TaskChat"
import Progress from "../../components/Progress"
import { getSocket } from "../../utils/socket"
import { useSocketSync } from "../../hooks/useSocketSync"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card"
import { PriorityBadge, StatusBadge } from "../../components/ui/Badge"
import { Button } from "../../components/ui/Button"
import { Skeleton } from "../../components/ui/Skeleton"

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:3000/api"
).replace(/\/api$/, "")

const resolveAttachmentHref = (link) => {
  if (!link) return "#"
  if (/^https?:\/\//i.test(link)) return link
  if (link.startsWith("/uploads/")) return `${API_ORIGIN}${link}`
  return `https://${link}`
}

const TaskDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)

  const getTaskDetailsById = async () => {
    try {
      const response = await axiosInstance.get(`/tasks/${id}`)
      if (response.data) {
        setTask(response.data)
      }
    } catch (error) {
      console.log("Error fetching task details:", error)
      toast.error("Could not load task details")
    } finally {
      setLoading(false)
    }
  }

  const updateTodoChecklist = async (index) => {
    if (!task?.todoChecklist?.[index]) return
    const nextChecklist = task.todoChecklist.map((item, i) =>
      i === index ? { ...item, completed: !item.completed } : item
    )

    try {
      const response = await axiosInstance.put(`/tasks/${id}/todo`, {
        todoChecklist: nextChecklist,
      })
      if (response.status === 200) {
        setTask(response.data?.task || task)
      }
    } catch (error) {
      toast.error("Failed to update checklist")
    }
  }

  useEffect(() => {
    if (!id) return
    getTaskDetailsById()

    const socket = getSocket()
    if (!socket) return

    const joinRoom = () => socket.emit("join_task", id)
    joinRoom()
    socket.on("connect", joinRoom)

    return () => {
      socket.emit("leave_task", id)
      socket.off("connect", joinRoom)
    }
  }, [id])

  useSocketSync({
    task_updated: (updatedTask) => {
      if (updatedTask?._id === id) {
        setTask(updatedTask)
      }
    },
    task_deleted: (payload) => {
      const deletedId = payload?._id || payload
      if (deletedId === id) {
        toast.error("This task was deleted")
        navigate("/user/tasks")
      }
    },
    connect: () => {
      if (id) getTaskDetailsById()
    },
  })

  const completedCount =
    task?.todoChecklist?.filter((i) => i.completed).length || 0
  const totalCount = task?.todoChecklist?.length || 0

  return (
    <DashboardLayout activeMenu="My Tasks">
      <div className="space-y-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate("/user/tasks")}
        >
          <ArrowLeft className="h-4 w-4" /> Back to My Tasks
        </Button>

        {loading && !task ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="lg:col-span-2 h-[480px] rounded-2xl" />
            <Skeleton className="h-96 rounded-2xl" />
          </div>
        ) : (
          task && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={task.status} />
                        <PriorityBadge priority={task.priority} />
                      </div>
                      <CardTitle className="text-lg">{task.title}</CardTitle>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-6">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                        Description
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                        {task.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                          Due Date
                        </p>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 inline-flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-[#6366F1]" />
                          {task.dueDate
                            ? moment(task.dueDate).format("MMM D, YYYY")
                            : "N/A"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                          Assigned To
                        </p>
                        <AvatarGroup
                          avatars={task.assignedTo || []}
                          maxVisible={5}
                        />
                      </div>
                    </div>

                    <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          Todo Checklist ({completedCount}/{totalCount})
                        </p>
                        <span className="text-xs font-semibold text-[#6366F1]">
                          {task.progress ?? 0}%
                        </span>
                      </div>
                      <Progress
                        progress={task.progress ?? 0}
                        status={task.status}
                      />

                      <div className="space-y-2 pt-1">
                        {task.todoChecklist?.map((item, index) => (
                          <label
                            key={`todo_${index}`}
                            className="flex items-center gap-3 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={Boolean(item.completed)}
                              onChange={() => updateTodoChecklist(index)}
                              className="w-4 h-4 accent-[#6366F1] rounded cursor-pointer"
                            />
                            <span
                              className={`text-sm ${
                                item.completed
                                  ? "line-through text-slate-400"
                                  : "text-slate-800 dark:text-slate-200"
                              }`}
                            >
                              {item.text}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {task.attachments?.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          Attachments
                        </p>
                        {task.attachments.map((link, index) => (
                          <a
                            key={`link_${index}`}
                            href={resolveAttachmentHref(link)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-[#6366F1] text-xs text-slate-700 dark:text-slate-200 transition-colors"
                          >
                            <span className="truncate">{link}</span>
                            <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          </a>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div>
                <TaskChat taskId={id} taskStatus={task.status} />
              </div>
            </div>
          )
        )}
      </div>
    </DashboardLayout>
  )
}

export default TaskDetails
