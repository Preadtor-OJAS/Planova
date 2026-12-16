import React from "react"
import { motion } from "framer-motion"
import { Moon, Sun } from "lucide-react"
import BrandLogo from "./ui/BrandLogo"
import AuthHeroCarousel from "./AuthHeroCarousel"
import { useTheme } from "../context/ThemeContext"

const AuthLayout = ({ children }) => {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-900 dark:text-slate-100">
      {/* Left 45%: Form Column */}
      <div className="w-full lg:w-[45%] flex flex-col justify-between px-6 sm:px-10 lg:px-14 py-6 sm:py-8 bg-white dark:bg-[#0F172A] border-r border-slate-200/80 dark:border-slate-800/80 overflow-y-auto">
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="w-full max-w-sm mx-auto my-auto py-6"
        >
          <div className="mb-5">
            <BrandLogo variant="full" size="lg" />
          </div>
          <p className="text-xs font-medium text-[#6366F1] dark:text-indigo-400 mb-4 tracking-wide">
            Plan smarter. Work better. Achieve more.
          </p>
          {children}
        </motion.div>

        <p className="text-xs text-slate-400 dark:text-slate-500 text-center lg:text-left shrink-0">
          © 2026 Planova Workspace
        </p>
      </div>

      {/* Right 55%: 3-Slide Hero Carousel (hidden on smaller mobile screens) */}
      <div className="hidden lg:flex lg:w-[55%] min-h-screen">
        <AuthHeroCarousel />
      </div>
    </div>
  )
}

export default AuthLayout
