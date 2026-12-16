import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import moment from "moment"
import {
  Calendar,
  ExternalLink,
  Pencil,
  Trash2,
} from "lucide-react"
import toast from "react-hot-toast"
import axiosInstance from "../utils/axiosInstance"
import { getSocket } from "../utils/socket"
import { useSocketSync } from "../hooks/useSocketSync"
import { Drawer } from "./ui/Drawer"
import { PriorityBadge, StatusBadge } from "./ui/Badge"
import { Button } from "./ui/Button"
import { Select } from "./ui/Input"
import { UserAvatar } from "./ui/Avatar"
import Progress from "./Progress"
import TaskChat from "./TaskChat"
import { ConfirmDialog } from "./ui/ConfirmDialog"

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:3000/api"
).replace(/\/api$/, "")

const resolveAttachmentHref = (link) => {
  if (!link) return "#"
  if (/^https?:\/\//i.test(link)) return link
  if (link.startsWith("/uploads/")) return `${API_ORIGIN}${link}`
  return `https://${link}`
}

const TaskDetailsDrawer = ({ taskId, isOpen, onClose, onTaskUpdated, onTaskDeleted }) => {
  const { currentUser } = useSelector((state) => state.user)
  const navigate = useNavigate()
  const isAdmin = currentUser?.role === "admin"

  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const fetchTask = async () => {
    if (!taskId) return
    setLoading(true)
    try {
      const res = await axiosInstance.get(`/tasks/${taskId}`)
      setTask(res.data)
    } catch (err) {
      console.error("Failed to fetch task:", err)
      toast.error("Could not load task details")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isOpen || !taskId) return
    fetchTask()

    const socket = getSocket()
    if (!socket) return
    const joinRoom = () => socket.emit("join_task", taskId)
    joinRoom()
    socket.on("connect", joinRoom)

    return () => {
      socket.emit("leave_task", taskId)
      socket.off("connect", joinRoom)
    }
  }, [isOpen, taskId])

  useSocketSync({
    task_updated: (updated) => {
      if (isOpen && updated?._id === taskId) {
        setTask(updated)
      }
    },
    task_deleted: (payload) => {
      const deletedId = payload?._id || payload
      if (isOpen && deletedId === taskId) {
        onClose?.()
      }
    },
  })

  const handleStatusChange = async (newStatus) => {
    if (!task) return
    try {
      const res = await axiosInstance.put(`/tasks/${task._id}/status`, {
        status: newStatus,
      })
      const updated = res.data?.task
      if (updated) {
        setTask(updated)
        onTaskUpdated?.(updated)
      }
      toast.success("Status updated")
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update status")
    }
  }

  const handleToggleChecklist = async (index) => {
    if (!task?.todoChecklist?.[index]) return
    const nextChecklist = task.todoChecklist.map((item, i) =>
      i === index ? { ...item, completed: !item.completed } : item
    )

    try {
      const res = await axiosInstance.put(`/tasks/${task._id}/todo`, {
        todoChecklist: nextChecklist,
      })
      const updated = res.data?.task
      if (updated) {
        setTask(updated)
        onTaskUpdated?.(updated)
      }
    } catch (err) {
      toast.error("Failed to update checklist")
    }
  }

  const handleDelete = async () => {
    if (!task) return
    setDeleting(true)
    try {
      await axiosInstance.delete(`/tasks/${task._id}`)
      setConfirmDelete(false)
      onTaskDeleted?.(task._id)
      onClose?.()
      toast.success("Task deleted")
    } catch (err) {
      toast.error("Failed to delete task")
    } finally {
      setDeleting(false)
    }
  }

  const completedCount =
    task?.todoChecklist?.filter((i) => i.completed).length || 0
  const totalCount = task?.todoChecklist?.length || 0

  return (
    <>
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
        title={task?.title || "Task Details"}
        subtitle={
          task?.createdAt
            ? `Created ${moment(task.createdAt).format("MMM D, YYYY")}`
            : undefined
        }
        headerActions={
          task &&
          (isAdmin ? (
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose?.()
                  navigate("/admin/create-task", { state: { taskId: task._id } })
                }}
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onClose?.()
                navigate(`/user/task-details/${task._id}`)
              }}
            >
              <ExternalLink className="h-3.5 w-3.5" /> Full Page
            </Button>
          ))
        }
      >
        {loading && !task ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-6 w-2/3 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="h-40 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          </div>
        ) : task ? (
          <div className="space-y-6">
            {/* Meta row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
              </div>

              <div className="w-40">
                <Select
                  value={task.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="h-8 text-xs"
                >
                  <option value="todo">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Completed</option>
                </Select>
              </div>
            </div>

            {/* Description */}
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Description
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                {task.description}
              </p>
            </div>

            {/* Due Date & Assignees */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Due Date
                </p>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100 inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#6366F1]" />
                  {task.dueDate
                    ? moment(task.dueDate).format("MMM D, YYYY")
                    : "Not set"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Assignees
                </p>
                {task.assignedTo?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {task.assignedTo.map((u) => (
                      <div
                        key={u._id}
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
                      >
                        <UserAvatar
                          src={u.profileImageUrl}
                          name={u.name}
                          size="xs"
                          className="h-5 w-5"
                        />
                        <span>{u.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">Unassigned</span>
                )}
              </div>
            </div>

            {/* Checklist */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  Checklist ({completedCount}/{totalCount})
                </p>
                <span className="text-xs font-semibold text-[#6366F1]">
                  {task.progress ?? 0}%
                </span>
              </div>
              <Progress progress={task.progress ?? 0} status={task.status} />

              <div className="space-y-2 pt-1">
                {task.todoChecklist?.map((item, idx) => (
                  <label
                    key={idx}
                    className="flex items-center gap-3 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(item.completed)}
                      onChange={() => handleToggleChecklist(idx)}
                      className="h-4 w-4 accent-[#6366F1] rounded cursor-pointer"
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

            {/* Attachments */}
            {task.attachments?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  Attachments
                </p>
                {task.attachments.map((link, idx) => (
                  <a
                    key={idx}
                    href={resolveAttachmentHref(link)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-[#6366F1] text-xs text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    <span className="truncate">{link}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  </a>
                ))}
              </div>
            )}

            {/* Embedded Real-time Chat */}
            <TaskChat taskId={task._id} taskStatus={task.status} />
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Delete task"
        description="Are you sure you want to delete this task? This action cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
      />
    </>
  )
}

export default TaskDetailsDrawer
