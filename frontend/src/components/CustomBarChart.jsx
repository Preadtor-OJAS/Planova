import React from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"

const CustomBarChart = ({ data = [] }) => {
  const getBarColor = (entry) => {
    switch (entry?.priority) {
      case "Low":
        return "#10B981"
      case "Medium":
        return "#F59E0B"
      case "High":
        return "#EF4444"
      default:
        return "#6366F1"
    }
  }

  const CustomToolTip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-slate-900 px-3 py-2 shadow-lg rounded-xl border border-slate-200 dark:border-slate-700">
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {payload[0].payload.priority} Priority
          </p>
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {payload[0].payload.count} tasks
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barSize={40}>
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
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomToolTip />} cursor={{ fill: "rgba(99, 102, 241, 0.06)" }} />
          <Bar dataKey="count" radius={[8, 8, 0, 0]}>
            {data?.map((entry, index) => (
              <Cell key={index} fill={getBarColor(entry)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default CustomBarChart
