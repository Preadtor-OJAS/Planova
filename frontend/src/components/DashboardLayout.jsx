import React, { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { AnimatePresence, motion } from "framer-motion"
import toast from "react-hot-toast"
import Navbar from "./Navbar"
import SideMenu from "./SideMenu"
import { connectSocket, disconnectSocket } from "../utils/socket"
import { clearCache } from "../utils/cache"
import { useSocketSync } from "../hooks/useSocketSync"
import { signOutSuccess } from "../redux/slice/userSlice"

const DashboardLayout = ({ children, activeMenu }) => {
  const { currentUser } = useSelector((state) => state.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem("planova-sidebar-collapsed") === "true"
  )
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    connectSocket()
  }, [])

  useSocketSync({
    account_removed: () => {
      disconnectSocket()
      clearCache()
      localStorage.removeItem("token")
      dispatch(signOutSuccess())
      toast.error("Your account was removed by an administrator.")
      navigate("/login")
    },
  })

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      localStorage.setItem("planova-sidebar-collapsed", String(next))
      return next
    })
  }

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-900 dark:text-slate-100">
      {/* Desktop Collapsible Sidebar */}
      {currentUser && (
        <div className="hidden lg:block shrink-0 sticky top-0 h-screen">
          <SideMenu
            activeMenu={activeMenu}
            collapsed={sidebarCollapsed}
            onToggleCollapse={toggleSidebar}
          />
        </div>
      )}

      {/* Mobile Slide-Over Sidebar */}
      <AnimatePresence>
        {currentUser && mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 320 }}
              className="relative z-10 h-full"
            >
              <SideMenu
                activeMenu={activeMenu}
                isMobile
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar
          activeMenu={activeMenu}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        {currentUser && (
          <>
            <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
              {children}
            </main>
            <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-200/70 dark:border-slate-800/80 text-xs text-slate-400 dark:text-slate-500 max-w-[1440px] w-full mx-auto">
              © 2026 Planova Workspace
            </footer>
          </>
        )}
      </div>
    </div>
  )
}

export default DashboardLayout
