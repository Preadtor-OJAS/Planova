import React from "react"
import { Pie, PieChart, Tooltip, Cell, ResponsiveContainer, Legend } from "recharts"
import CustomTooltip from "./CustomTooltip"
import CustomLegend from "./CustomLegend"

const DEFAULT_COLORS = ["#F59E0B", "#3B82F6", "#10B981"]

const CustomPieChart = ({ data = [], colors = DEFAULT_COLORS }) => {
  const total = data.reduce((sum, item) => sum + (item.count || 0), 0)
  const completed =
    data.find((d) => d.status === "Completed")?.count || 0
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div className="relative h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={total > 0 ? data : [{ status: "No tasks", count: 1 }]}
            cx="50%"
            cy="46%"
            labelLine={false}
            outerRadius={92}
            innerRadius={64}
            paddingAngle={total > 0 ? 3 : 0}
            stroke="none"
            dataKey="count"
            nameKey="status"
          >
            {total > 0 ? (
              data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={colors[index % colors.length]}
                />
              ))
            ) : (
              <Cell fill="#e2e8f0" />
            )}
          </Pie>

          {total > 0 && <Tooltip content={<CustomTooltip />} />}
          <Legend content={<CustomLegend />} />
        </PieChart>
      </ResponsiveContainer>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-7">
        <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {pct}%
        </span>
        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
          Completed
        </span>
      </div>
    </div>
  )
}

export default CustomPieChart
