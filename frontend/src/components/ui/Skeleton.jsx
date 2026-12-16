import React from "react"
import { cn } from "../../utils/cn"
import { BrandLoader } from "./BrandLoader"

export const Skeleton = ({ className }) => (
  <div
    className={cn(
      "animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800/80",
      className
    )}
  />
)

export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <BrandLoader label="Loading workspace..." />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <Skeleton key={i} className="h-24 rounded-2xl" />
      ))}
    </div>
  </div>
)

export const BoardSkeleton = () => (
  <div className="space-y-6">
    <BrandLoader label="Loading Kanban board..." />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {[...Array(3)].map((_, i) => (
        <Skeleton key={i} className="h-64 rounded-2xl" />
      ))}
    </div>
  </div>
)
