import React, { useEffect, useState } from "react"
import { X, Loader2 } from "lucide-react"
import axiosInstance from "../utils/axiosInstance"
import { Input, Select } from "./ui/Input"
import { Button } from "./ui/Button"
import { UserAvatar } from "./ui/Avatar"

const TaskEditModal = ({ task, users, onClose, onSaved }) => {
  const [form, setForm] = useState({
    title: task.title || "",
    priority: task.priority || "Low",
    status: task.status || "todo",
    dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
    assignedTo: task.assignedTo ? task.assignedTo.map((u) => u._id || u) : [],
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [onClose])

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const toggleUser = (userId) => {
    setForm((prev) => ({
      ...prev,
      assignedTo: prev.assignedTo.includes(userId)
        ? prev.assignedTo.filter((id) => id !== userId)
        : [...prev.assignedTo, userId],
    }))
  }

  const handleSave = async () => {
    if (!form.title.trim()) {
      setError("Title is required")
      return
    }
    if (!form.dueDate) {
      setError("Due date is required")
      return
    }

    setSaving(true)
    setError("")
    try {
      const res = await axiosInstance.put(`/tasks/${task._id}`, {
        title: form.title,
        priority: form.priority,
        status: form.status,
        dueDate: form.dueDate,
        assignedTo: form.assignedTo,
      })
      onSaved(res.data.updatedTask)
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save task")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Edit Task
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Update task details, status, or assignees
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Task title
            </label>
            <Input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter task title"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Priority
              </label>
              <Select
                name="priority"
                value={form.priority}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Status
              </label>
              <Select name="status" value={form.status} onChange={handleChange}>
                <option value="todo">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Completed</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Deadline
            </label>
            <Input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
            />
          </div>

          {users && users.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Assigned members
              </label>
              <div className="max-h-40 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <label
                    key={u._id}
                    className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={form.assignedTo.includes(u._id)}
                      onChange={() => toggleUser(u._id)}
                      className="accent-[#6366F1] rounded"
                    />
                    <UserAvatar
                      src={u.profileImageUrl}
                      name={u.name}
                      size="xs"
                    />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                      {u.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl px-3.5 py-2">
              {error}
            </p>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default TaskEditModal
