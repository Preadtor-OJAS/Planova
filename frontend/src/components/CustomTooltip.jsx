import React from "react"

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-900 px-3 py-2 shadow-lg rounded-xl border border-slate-200 dark:border-slate-700">
        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          {payload[0].name}
        </p>
        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
          {payload[0].value} tasks
        </p>
      </div>
    )
  }
  return null
}

export default CustomTooltip
