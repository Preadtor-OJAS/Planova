import React, { useCallback, useEffect, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import moment from "moment"
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Filter,
  Flame,
  Layers,
  Pencil,
  RefreshCw,
} from "lucide-react"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axiosInstance"
import TaskEditModal from "../../components/TaskEditModal"
import { useSocketSync } from "../../hooks/useSocketSync"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/Card"
import { Button } from "../../components/ui/Button"
import { Select } from "../../components/ui/Input"
import { PriorityBadge, RiskBadge, StatusBadge } from "../../components/ui/Badge"
import AvatarGroup from "../../components/AvatarGroup"
import { DashboardSkeleton } from "../../components/ui/Skeleton"
import { EmptyState } from "../../components/ui/EmptyState"
import { getCached, setCached } from "../../utils/cache"

const PRIORITY_COLORS = { Low: "#10B981", Medium: "#F59E0B", High: "#EF4444" }

const StatCard = ({ label, value, accent, icon: Icon, iconTone }) => (
  <Card className={`p-5 border-l-4 ${accent}`}>
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1">
          {value}
        </p>
      </div>
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${iconTone}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  </Card>
)

const Overview = () => {
  const cached = getCached("admin-overview")
  const [stats, setStats] = useState(cached?.stats || null)
  const [analytics, setAnalytics] = useState(cached?.analytics || null)
  const [tasks, setTasks] = useState(cached?.tasks || [])
  const [users, setUsers] = useState(cached?.users || [])
  const [loading, setLoading] = useState(!cached)
  const [editTask, setEditTask] = useState(null)

  const [filters, setFilters] = useState({
    status: "all",
    priority: "all",
    userId: "all",
    deadline: "all",
  })

  const fetchStats = async () => {
    const res = await axiosInstance.get("/overview/stats")
    setStats(res.data)
    return res.data
  }

  const fetchAnalytics = async () => {
    const res = await axiosInstance.get("/overview/analytics")
    setAnalytics(res.data)
    return res.data
  }

  const fetchTasks = useCallback(
    async (activeFilters = filters) => {
      const params = new URLSearchParams()
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v && v !== "all") params.append(k, v)
      })
      const res = await axiosInstance.get(`/overview/tasks?${params.toString()}`)
      const list = res.data.tasks || []
      setTasks(list)
      return list
    },
    [filters]
  )

  const fetchUsers = async () => {
    const res = await axiosInstance.get("/users/get-users")
    const list = Array.isArray(res.data) ? res.data : []
    setUsers(list)
    return list
  }

  useEffect(() => {
    const init = async () => {
      if (!cached) setLoading(true)
      try {
        const [s, a, t, u] = await Promise.all([
          fetchStats(),
          fetchAnalytics(),
          fetchTasks(),
          fetchUsers(),
        ])
        setCached("admin-overview", { stats: s, analytics: a, tasks: t, users: u })
      } catch (e) {
        console.error("Overview load error:", e)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, []) // eslint-disable-line

  const refreshOverview = () => {
    fetchStats()
    fetchAnalytics()
    fetchTasks(filters)
  }

  useSocketSync({
    task_created: refreshOverview,
    task_updated: refreshOverview,
    task_deleted: refreshOverview,
    users_updated: () => fetchUsers(),
    connect: () => {
      refreshOverview()
      fetchUsers()
    },
  })

  const handleFilterChange = (key, value) => {
    const updated = { ...filters, [key]: value }
    setFilters(updated)
    fetchTasks(updated)
  }

  const handleTaskSaved = (updatedTask) => {
    setTasks((prev) =>
      prev.map((t) => (t._id === updatedTask._id ? { ...t, ...updatedTask } : t))
    )
    setEditTask(null)
    fetchStats()
  }

  const markUrgent = async (task) => {
    try {
      await axiosInstance.put(`/tasks/${task._id}`, { priority: "High" })
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? { ...t, priority: "High" } : t))
      )
    } catch (e) {
      console.error("Mark urgent failed:", e)
    }
  }

  return (
    <DashboardLayout activeMenu="Overview">
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                Analytics & Operations
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {moment().format("dddd, MMMM Do YYYY")} · Live team performance & risk tracking
              </p>
            </div>
            <Button variant="outline" onClick={refreshOverview}>
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Tasks"
              value={stats?.totalTasks ?? 0}
              accent="border-l-[#6366F1]"
              icon={Layers}
              iconTone="bg-indigo-50 text-[#6366F1] dark:bg-indigo-500/15 dark:text-indigo-300"
            />
            <StatCard
              label="Completed"
              value={stats?.completedTasks ?? 0}
              accent="border-l-emerald-500"
              icon={CheckCircle2}
              iconTone="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
            />
            <StatCard
              label="Pending"
              value={stats?.pendingTasks ?? 0}
              accent="border-l-amber-500"
              icon={Clock}
              iconTone="bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
            />
            <StatCard
              label="Overdue"
              value={stats?.overdueTasks ?? 0}
              accent="border-l-rose-500"
              icon={AlertTriangle}
              iconTone="bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Tasks Completed (Last 7 Days)</CardTitle>
                  <CardDescription>Daily completion trend</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[230px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics?.completedPerDay || []}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="rgba(148, 163, 184, 0.2)"
                      />
                      <XAxis
                        dataKey="date"
                        tick={{ fill: "#94a3b8", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(d) => moment(d).format("MMM D")}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: "#94a3b8", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        labelFormatter={(d) => moment(d).format("MMM D, YYYY")}
                      />
                      <Line
                        type="monotone"
                        dataKey="completed"
                        stroke="#6366F1"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: "#6366F1" }}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Priority Distribution</CardTitle>
                  <CardDescription>Open & completed tasks by priority</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[230px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics?.priorityDistribution || []} barSize={40}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="rgba(148, 163, 184, 0.2)"
                      />
                      <XAxis
                        dataKey="priority"
                        tick={{ fill: "#94a3b8", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: "#94a3b8", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip cursor={{ fill: "rgba(99, 102, 241, 0.06)" }} />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                        {(analytics?.priorityDistribution || []).map((entry, i) => (
                          <Cell
                            key={i}
                            fill={PRIORITY_COLORS[entry.priority] || "#6366F1"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Smart Filters */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-[#6366F1]" />
                <CardTitle>Smart Filters</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Status
                  </label>
                  <Select
                    value={filters.status}
                    onChange={(e) => handleFilterChange("status", e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="todo">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Completed</option>
                  </Select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Priority
                  </label>
                  <Select
                    value={filters.priority}
                    onChange={(e) => handleFilterChange("priority", e.target.value)}
                  >
                    <option value="all">All Priorities</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </Select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Assignee
                  </label>
                  <Select
                    value={filters.userId}
                    onChange={(e) => handleFilterChange("userId", e.target.value)}
                  >
                    <option value="all">All Members</option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Deadline
                  </label>
                  <Select
                    value={filters.deadline}
                    onChange={(e) => handleFilterChange("deadline", e.target.value)}
                  >
                    <option value="all">Any Date</option>
                    <option value="today">Due Today</option>
                    <option value="overdue">Overdue</option>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Task Table */}
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>
                Workspace Tasks{" "}
                <span className="ml-1.5 text-xs font-normal text-slate-400">
                  ({tasks.length})
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {tasks.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    icon={Layers}
                    title="No tasks match these filters"
                    description="Try adjusting your status, priority, assignee, or deadline filter."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50/80 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
                      <tr>
                        <th className="px-5 py-3 text-left">Task</th>
                        <th className="px-5 py-3 text-left">Assignees</th>
                        <th className="px-5 py-3 text-left">Priority</th>
                        <th className="px-5 py-3 text-left">Deadline</th>
                        <th className="px-5 py-3 text-left">Status</th>
                        <th className="px-5 py-3 text-left">Risk</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {tasks.map((task) => (
                        <tr
                          key={task._id}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-slate-100 max-w-[220px] truncate">
                            {task.title}
                          </td>
                          <td className="px-5 py-3.5">
                            {task.assignedTo?.length > 0 ? (
                              <AvatarGroup avatars={task.assignedTo} maxVisible={3} />
                            ) : (
                              <span className="text-xs text-slate-400">
                                Unassigned
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5">
                            <PriorityBadge priority={task.priority} />
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {task.dueDate
                              ? moment(task.dueDate).format("MMM D, YYYY")
                              : "—"}
                          </td>
                          <td className="px-5 py-3.5">
                            <StatusBadge status={task.status} />
                          </td>
                          <td className="px-5 py-3.5">
                            <RiskBadge risk={task.riskLevel} />
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setEditTask(task)}
                              >
                                <Pencil className="h-3 w-3" /> Edit
                              </Button>
                              {task.priority !== "High" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => markUrgent(task)}
                                  className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                                >
                                  <Flame className="h-3.5 w-3.5" /> Urgent
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {editTask && (
        <TaskEditModal
          task={editTask}
          users={users}
          onClose={() => setEditTask(null)}
          onSaved={handleTaskSaved}
        />
      )}
    </DashboardLayout>
  )
}

export default Overview
