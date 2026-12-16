import React, { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import DatePicker from "react-datepicker"
import "react-datepicker/dist/react-datepicker.css"
import { ArrowLeft, Calendar, Loader2, Trash2 } from "lucide-react"
import toast from "react-hot-toast"
import DashboardLayout from "../../components/DashboardLayout"
import SelectedUsers from "../../components/SelectedUsers"
import TodoListInput from "../../components/TodoListInput"
import AddAttachmentsInput from "../../components/AddAttachmentsInput"
import axiosInstance from "../../utils/axiosInstance"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card"
import { Input, Select, Textarea } from "../../components/ui/Input"
import { Button } from "../../components/ui/Button"
import { ConfirmDialog } from "../../components/ui/ConfirmDialog"

const CreateTask = () => {
  const location = useLocation()
  const { taskId, prefill } = location.state || {}
  const navigate = useNavigate()

  const [taskData, setTaskData] = useState({
    title: prefill?.title || "",
    description: prefill?.description || "",
    priority: prefill?.priority || "Low",
    dueDate: null,
    assignedTo: [],
    todoChecklist: prefill?.todoChecklist || [],
    attachments: prefill?.attachments || [],
  })

  const [currentTask, setCurrentTask] = useState(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [openDeleteAlert, setOpenDeleteAlert] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleValueChange = (key, value) => {
    setTaskData((prev) => ({ ...prev, [key]: value }))
  }

  const clearData = () => {
    setTaskData({
      title: "",
      description: "",
      priority: "Low",
      dueDate: null,
      assignedTo: [],
      todoChecklist: [],
      attachments: [],
    })
  }

  const createTask = async () => {
    setLoading(true)
    try {
      const todolist = taskData.todoChecklist?.map((item) => ({
        text: item,
        completed: false,
      }))

      await axiosInstance.post("/tasks/create", {
        ...taskData,
        dueDate: new Date(taskData.dueDate).toISOString(),
        todoChecklist: todolist,
      })

      toast.success("Task created successfully!")
      clearData()
      navigate("/admin/tasks")
    } catch (err) {
      console.log("Error creating task:", err)
      toast.error(err?.response?.data?.message || "Error creating task!")
    } finally {
      setLoading(false)
    }
  }

  const updateTask = async () => {
    setLoading(true)
    try {
      const todolist = taskData.todoChecklist?.map((item) => {
        const prevTodoChecklist = currentTask?.todoChecklist || []
        const matchedTask = prevTodoChecklist.find((t) => t.text === item)
        return {
          text: item,
          completed: matchedTask ? matchedTask.completed : false,
        }
      })

      await axiosInstance.put(`/tasks/${taskId}`, {
        ...taskData,
        dueDate: new Date(taskData.dueDate).toISOString(),
        todoChecklist: todolist,
      })

      toast.success("Task updated successfully!")
      navigate("/admin/tasks")
    } catch (err) {
      console.log("Error updating task:", err)
      toast.error(err?.response?.data?.message || "Error updating task!")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e?.preventDefault()
    setError("")

    if (!taskData.title.trim()) {
      setError("Title is required!")
      return
    }
    if (!taskData.description.trim()) {
      setError("Description is required!")
      return
    }
    if (!taskData.dueDate) {
      setError("Due date is required!")
      return
    }
    if (taskData.assignedTo?.length === 0) {
      setError("Assign this task to at least one team member!")
      return
    }
    if (taskData.todoChecklist?.length === 0) {
      setError("Add at least one checklist step!")
      return
    }

    if (taskId) {
      updateTask()
      return
    }
    createTask()
  }

  const getTaskDetailsById = async () => {
    try {
      const response = await axiosInstance.get(`/tasks/${taskId}`)
      if (response.data) {
        const taskInfo = response.data
        setCurrentTask(taskInfo)
        setTaskData((prev) => ({
          ...prev,
          title: taskInfo?.title || "",
          description: taskInfo?.description || "",
          priority: taskInfo?.priority || "Low",
          dueDate: taskInfo?.dueDate ? new Date(taskInfo.dueDate) : null,
          assignedTo:
            taskInfo?.assignedTo?.map((item) => item?._id || item) || [],
          todoChecklist:
            taskInfo?.todoChecklist?.map((item) => item?.text) || [],
          attachments: taskInfo?.attachments || [],
        }))
      }
    } catch (err) {
      console.log("Error fetching task details:", err)
    }
  }

  const deleteTask = async () => {
    setDeleting(true)
    try {
      await axiosInstance.delete(`/tasks/${taskId}`)
      setOpenDeleteAlert(false)
      toast.success("Task deleted successfully!")
      navigate("/admin/tasks")
    } catch (err) {
      console.log("Error deleting task:", err)
      toast.error("Failed to delete task")
    } finally {
      setDeleting(false)
    }
  }

  useEffect(() => {
    if (taskId) {
      getTaskDetailsById()
    }
  }, [taskId])

  useEffect(() => {
    if (prefill && !taskId) {
      setTaskData((prev) => ({
        ...prev,
        title: prefill.title || prev.title,
        description: prefill.description || prev.description,
        todoChecklist: prefill.todoChecklist || prev.todoChecklist,
      }))
    }
  }, [prefill, taskId])

  return (
    <DashboardLayout activeMenu={taskId ? "Manage Tasks" : "Create Task"}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/admin/tasks")}
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                {taskId ? "Update Task" : "Create New Task"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {taskId
                  ? "Modify details, checklist items, or team assignees"
                  : "Define scope, deadline, checklist, and assignees"}
              </p>
            </div>
          </div>

          {taskId && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => setOpenDeleteAlert(true)}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete Task
            </Button>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Task Details</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-5 p-3.5 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Task Title <span className="text-rose-500">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="e.g., Ship authentication redesign"
                  value={taskData.title}
                  onChange={(e) => handleValueChange("title", e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Description <span className="text-rose-500">*</span>
                </label>
                <Textarea
                  placeholder="Describe requirements, context, and acceptance criteria..."
                  rows={4}
                  value={taskData.description}
                  onChange={(e) =>
                    handleValueChange("description", e.target.value)
                  }
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Priority
                  </label>
                  <Select
                    value={taskData.priority}
                    onChange={(e) =>
                      handleValueChange("priority", e.target.value)
                    }
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </Select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Due Date <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                    <DatePicker
                      selected={taskData.dueDate}
                      onChange={(date) => handleValueChange("dueDate", date)}
                      minDate={new Date()}
                      placeholderText="Select due date"
                      className="w-full h-10 pl-9 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/25 focus:border-[#6366F1]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Assign To <span className="text-rose-500">*</span>
                  </label>
                  <SelectedUsers
                    selectedUser={taskData.assignedTo}
                    setSelectedUser={(value) =>
                      handleValueChange("assignedTo", value)
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Checklist Steps <span className="text-rose-500">*</span>
                </label>
                <TodoListInput
                  todoList={taskData?.todoChecklist}
                  setTodoList={(value) =>
                    handleValueChange("todoChecklist", value)
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Attachments
                </label>
                <AddAttachmentsInput
                  attachments={taskData?.attachments}
                  setAttachments={(value) =>
                    handleValueChange("attachments", value)
                  }
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/admin/tasks")}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {taskId ? "Update Task" : "Create Task"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={openDeleteAlert}
        onClose={() => setOpenDeleteAlert(false)}
        onConfirm={deleteTask}
        title="Delete task"
        description="Are you sure you want to permanently delete this task? All associated checklist items and chat history will be removed."
        confirmLabel="Delete task"
        loading={deleting}
      />
    </DashboardLayout>
  )
}

export default CreateTask
