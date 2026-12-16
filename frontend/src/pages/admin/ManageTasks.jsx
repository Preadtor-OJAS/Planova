import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useDraggable,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import { CSS } from "@dnd-kit/utilities"
import { Plus, Search } from "lucide-react"
import toast from "react-hot-toast"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axiosInstance"
import KanbanColumn from "../../components/KanbanColumn"
import TaskCard from "../../components/TaskCard"
import TaskDetailsDrawer from "../../components/TaskDetailsDrawer"
import { useSocketSync } from "../../hooks/useSocketSync"
import { removeTaskFromColumns, upsertTaskInColumns } from "../../utils/helper"
import { Button } from "../../components/ui/Button"
import { Input, Select } from "../../components/ui/Input"
import { BoardSkeleton } from "../../components/ui/Skeleton"
import { getCached, setCached } from "../../utils/cache"

const COLUMNS = [{ id: "todo" }, { id: "in-progress" }, { id: "done" }]

const DraggableTask = ({ item, onOpen }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: item._id })

  const style = {
    transform: transform ? CSS.Translate.toString(transform) : undefined,
    opacity: isDragging ? 0.45 : 1,
    zIndex: isDragging ? 999 : "auto",
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={isDragging ? "rotate-1 shadow-2xl rounded-xl" : ""}
    >
      <TaskCard {...item} onClick={() => onOpen(item)} />
    </div>
  )
}

const ManageTasks = () => {
  const cached = getCached("admin-tasks")
  const [tasks, setTasks] = useState(
    cached || { todo: [], "in-progress": [], done: [] }
  )
  const [loading, setLoading] = useState(!cached)
  const [search, setSearch] = useState("")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [selectedTaskId, setSelectedTaskId] = useState(null)
  const navigate = useNavigate()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  )

  const getAllTasks = async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const res = await axiosInstance.get("/tasks")
      const data = res.data.tasks || []
      const grouped = { todo: [], "in-progress": [], done: [] }
      data.forEach((task) => {
        if (grouped[task.status]) grouped[task.status].push(task)
      })
      setCached("admin-tasks", grouped)
      setTasks(grouped)
    } catch (err) {
      console.error(err)
      if (!silent) toast.error("Failed to load tasks")
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    getAllTasks(Boolean(cached))
  }, [])

  useSocketSync({
    task_created: (task) => {
      if (!task?._id) return
      setTasks((prev) => upsertTaskInColumns(prev, task))
    },
    task_updated: (task) => {
      if (!task?._id) return
      setTasks((prev) => upsertTaskInColumns(prev, task))
    },
    task_deleted: (payload) => {
      const id = payload?._id || payload
      if (!id) return
      setTasks((prev) => removeTaskFromColumns(prev, id))
    },
    connect: () => getAllTasks(true),
  })

  const handleDragEnd = async (event) => {
    const { active, over } = event
    if (!over) return

    const taskId = active.id
    const newStatus = over.id
    let sourceColumn = null
    let task = null

    for (const key in tasks) {
      const found = tasks[key].find((t) => t._id === taskId)
      if (found) {
        sourceColumn = key
        task = found
        break
      }
    }

    if (!sourceColumn || !task || sourceColumn === newStatus) return

    const updatedSource = tasks[sourceColumn].filter((t) => t._id !== taskId)
    const updatedDest = [...tasks[newStatus], { ...task, status: newStatus }]

    setTasks({
      ...tasks,
      [sourceColumn]: updatedSource,
      [newStatus]: updatedDest,
    })

    try {
      await axiosInstance.put("/tasks/update-status", {
        taskId,
        status: newStatus,
        order: updatedDest.length - 1,
      })
      toast.success("Task moved!")
    } catch (err) {
      toast.error("Failed to move task")
      getAllTasks(true)
    }
  }

  const filterList = (list) =>
    list.filter((t) => {
      const matchesSearch =
        !search.trim() ||
        t.title?.toLowerCase().includes(search.trim().toLowerCase()) ||
        t.description?.toLowerCase().includes(search.trim().toLowerCase())
      const matchesPriority =
        priorityFilter === "all" || t.priority === priorityFilter
      return matchesSearch && matchesPriority
    })

  const totalCount =
    tasks.todo.length + tasks["in-progress"].length + tasks.done.length

  return (
    <DashboardLayout activeMenu="Manage Tasks">
      {loading ? (
        <BoardSkeleton />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                Kanban Board
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {totalCount} task{totalCount === 1 ? "" : "s"} · Drag cards across columns or click to inspect
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-56">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter tasks..."
                  className="pl-9 h-9 text-xs"
                />
              </div>

              <Select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-36 h-9 text-xs"
              >
                <option value="all">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </Select>

              <Button onClick={() => navigate("/admin/create-task")}>
                <Plus className="h-4 w-4" /> New Task
              </Button>
            </div>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {COLUMNS.map((col) => {
                const items = filterList(tasks[col.id])
                return (
                  <KanbanColumn key={col.id} id={col.id} count={items.length}>
                    {items.map((item) => (
                      <DraggableTask
                        key={item._id}
                        item={item}
                        onOpen={(t) => setSelectedTaskId(t._id)}
                      />
                    ))}
                  </KanbanColumn>
                )
              })}
            </div>
          </DndContext>
        </div>
      )}

      <TaskDetailsDrawer
        taskId={selectedTaskId}
        isOpen={Boolean(selectedTaskId)}
        onClose={() => setSelectedTaskId(null)}
        onTaskUpdated={(updated) =>
          setTasks((prev) => upsertTaskInColumns(prev, updated))
        }
        onTaskDeleted={(deletedId) =>
          setTasks((prev) => removeTaskFromColumns(prev, deletedId))
        }
      />
    </DashboardLayout>
  )
}

export default ManageTasks
