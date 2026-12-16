import React from "react"
import { motion } from "framer-motion"
import BrandLogo from "./BrandLogo"

export const BrandLoader = ({ fullScreen = false, label = "Loading Planova..." }) => {
  return (
    <div
      className={
        fullScreen
          ? "min-h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A] gap-4"
          : "w-full py-16 flex flex-col items-center justify-center gap-3"
      }
    >
      <div className="relative flex items-center justify-center">
        <span className="absolute h-16 w-16 rounded-2xl border-2 border-[#6366F1]/25 border-t-[#6366F1] animate-spin" />
        <motion.div
          animate={{ scale: [0.95, 1.03, 0.95] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="p-2"
        >
          <BrandLogo variant="icon" size="lg" />
        </motion.div>
      </div>
      {label && (
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>
      )}
    </div>
  )
}
