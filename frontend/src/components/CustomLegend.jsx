import React from "react"

const CustomLegend = ({ payload }) => {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 justify-center mt-2">
      {payload?.map((entry, index) => (
        <div className="flex items-center gap-2" key={`legend-${index}`}>
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export default CustomLegend
