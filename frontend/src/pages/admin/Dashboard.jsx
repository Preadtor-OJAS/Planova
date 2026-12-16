import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import moment from "moment"
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
} from "lucide-react"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axiosInstance"
import RecentTasks from "../../components/RecentTasks"
import CustomPieChart from "../../components/CustomPieChart"
import CustomBarChart from "../../components/CustomBarChart"
import { useSocketSync } from "../../hooks/useSocketSync"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/Card"
import { Button } from "../../components/ui/Button"
import { PriorityBadge } from "../../components/ui/Badge"
import { DashboardSkeleton } from "../../components/ui/Skeleton"
import { EmptyState } from "../../components/ui/EmptyState"
import { getCached, setCached } from "../../utils/cache"

// Consistent status colors: Pending (Amber), In Progress (Blue), Completed (Green)
const STATUS_COLORS = ["#F59E0B", "#3B82F6", "#10B981"]

const StatTile = ({ label, value, icon: Icon, iconTone, borderTone, sublabel }) => (
  <Card className={`p-5 border-l-4 ${borderTone}`}>
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1.5 tracking-tight">
          {value}
        </p>
        {sublabel && (
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
            {sublabel}
          </p>
        )}
      </div>
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${iconTone}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  </Card>
)

const Dashboard = () => {
  const navigate = useNavigate()
  const { currentUser } = useSelector((state) => state.user)

  const cached = getCached("admin-dashboard")
  const [dashboardData, setDashboardData] = useState(cached || null)
  const [pieChartData, setPieChartData] = useState(() => {
    const dist = cached?.charts?.taskDistribution || {}
    return [
      { status: "Pending", count: dist?.todo || 0 },
      { status: "In Progress", count: dist?.inprogress || 0 },
      { status: "Completed", count: dist?.done || 0 },
    ]
  })
  const [barChartData, setBarChartData] = useState(() => {
    const prio = cached?.charts?.taskPriorityLevel || {}
    return [
      { priority: "Low", count: prio?.Low || 0 },
      { priority: "Medium", count: prio?.Medium || 0 },
      { priority: "High", count: prio?.High || 0 },
    ]
  })
  const [loading, setLoading] = useState(!cached)
  const [error, setError] = useState("")

  const prepareChartData = (data) => {
    const dist = data?.taskDistribution || {}
    const prio = data?.taskPriorityLevel || {}

    setPieChartData([
      { status: "Pending", count: dist?.todo || 0 },
      { status: "In Progress", count: dist?.inprogress || 0 },
      { status: "Completed", count: dist?.done || 0 },
    ])

    setBarChartData([
      { priority: "Low", count: prio?.Low || 0 },
      { priority: "Medium", count: prio?.Medium || 0 },
      { priority: "High", count: prio?.High || 0 },
    ])
  }

  const getDashboardData = async (silent = false) => {
    if (!silent) setLoading(true)
    setError("")
    try {
      const response = await axiosInstance.get("/tasks/dashboard-data")
      if (response.data) {
        setCached("admin-dashboard", response.data)
        setDashboardData(response.data)
        prepareChartData(response.data?.charts || null)
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err)
      if (!silent) setError("Could not load dashboard metrics.")
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    getDashboardData(Boolean(cached))
  }, [])

  useSocketSync({
    task_created: () => getDashboardData(true),
    task_updated: () => getDashboardData(true),
    task_deleted: () => getDashboardData(true),
    connect: () => getDashboardData(true),
  })

  const stats = dashboardData?.statistics || {}
  const dist = dashboardData?.charts?.taskDistribution || {}

  const upcomingDeadlines = (dashboardData?.recentTasks || [])
    .filter((t) => t.status !== "done" && t.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5)

  return (
    <DashboardLayout activeMenu="Dashboard">
      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <EmptyState
          icon={AlertCircle}
          title="Unable to load dashboard"
          description={error}
          action={
            <Button onClick={() => getDashboardData(false)}>
              <RefreshCw className="h-4 w-4" /> Retry
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                Welcome back, {currentUser?.name}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {moment().format("dddd, MMMM Do YYYY")} · Workspace productivity overview
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Button variant="outline" onClick={() => navigate("/admin/tasks")}>
                Kanban Board
              </Button>
              <Button onClick={() => navigate("/admin/create-task")}>
                <Plus className="h-4 w-4" /> Create Task
              </Button>
            </div>
          </div>

          {/* KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatTile
              label="Total Tasks"
              value={dist?.All ?? stats?.totalTasks ?? 0}
              sublabel={`${stats?.overdueTasks || 0} overdue`}
              icon={Layers}
              iconTone="bg-indigo-50 text-[#6366F1] dark:bg-indigo-500/15 dark:text-indigo-300"
              borderTone="border-l-[#6366F1]"
            />
            <StatTile
              label="Pending"
              value={dist?.todo ?? 0}
              sublabel="Waiting to start"
              icon={Clock}
              iconTone="bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
              borderTone="border-l-amber-500"
            />
            <StatTile
              label="In Progress"
              value={dist?.inprogress ?? 0}
              sublabel="Currently active"
              icon={Loader2}
              iconTone="bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
              borderTone="border-l-blue-500"
            />
            <StatTile
              label="Completed"
              value={dist?.done ?? 0}
              sublabel="Finished tasks"
              icon={CheckCircle2}
              iconTone="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
              borderTone="border-l-emerald-500"
            />
          </div>

          {/* Analytics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Task Progress</CardTitle>
                  <CardDescription>Status distribution across workspace</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <CustomPieChart data={pieChartData} colors={STATUS_COLORS} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Priority Breakdown</CardTitle>
                  <CardDescription>Active workload by urgency</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <CustomBarChart data={barChartData} />
              </CardContent>
            </Card>

            {/* Upcoming Deadlines */}
            <Card className="flex flex-col">
              <CardHeader>
                <div>
                  <CardTitle>Upcoming Deadlines</CardTitle>
                  <CardDescription>Nearest open task due dates</CardDescription>
                </div>
                <CalendarClock className="h-4 w-4 text-slate-400" />
              </CardHeader>
              <CardContent className="flex-1">
                {upcomingDeadlines.length === 0 ? (
                  <EmptyState
                    icon={CalendarClock}
                    title="No upcoming deadlines"
                    description="All open tasks have been completed."
                    className="py-8"
                  />
                ) : (
                  <div className="space-y-2.5">
                    {upcomingDeadlines.map((t) => {
                      const isOverdue = new Date(t.dueDate) < new Date()
                      return (
                        <button
                          key={t._id}
                          type="button"
                          onClick={() =>
                            navigate("/admin/create-task", {
                              state: { taskId: t._id },
                            })
                          }
                          className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                              {t.title}
                            </p>
                            <p
                              className={`text-[11px] mt-0.5 ${
                                isOverdue
                                  ? "text-rose-500 font-medium"
                                  : "text-slate-400 dark:text-slate-500"
                              }`}
                            >
                              {isOverdue ? "Overdue · " : "Due "}
                              {moment(t.dueDate).format("MMM D, YYYY")}
                            </p>
                          </div>
                          <PriorityBadge priority={t.priority} />
                        </button>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Tasks Table */}
          <RecentTasks tasks={dashboardData?.recentTasks || []} />
        </div>
      )}
    </DashboardLayout>
  )
}

export default Dashboard
