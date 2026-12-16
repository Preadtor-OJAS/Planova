import React from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"
import axiosInstance from "../utils/axiosInstance"
import { signOutSuccess } from "../redux/slice/userSlice"
import { SIDE_MENU_DATA, USER_SIDE_MENU_DATA } from "../utils/data"
import { disconnectSocket } from "../utils/socket"
import { clearCache } from "../utils/cache"
import BrandLogo from "./ui/BrandLogo"
import { UserAvatar } from "./ui/Avatar"
import { cn } from "../utils/cn"

const SideMenu = ({
  activeMenu,
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  isMobile = false,
}) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { currentUser } = useSelector((state) => state.user)

  const menuData =
    currentUser?.role === "admin" ? SIDE_MENU_DATA : USER_SIDE_MENU_DATA

  const handleLogout = async () => {
    try {
      await axiosInstance.post("/auth/sign-out")
    } catch (error) {
      console.log(error)
    } finally {
      disconnectSocket()
      clearCache()
      localStorage.removeItem("token")
      dispatch(signOutSuccess())
      onNavigate?.()
      navigate("/login")
    }
  }

  const handleClick = (route) => {
    if (route === "logout") {
      handleLogout()
      return
    }
    navigate(route)
    onNavigate?.()
  }

  const mainItems = menuData.filter((item) => item.path !== "logout")
  const logoutItem = menuData.find((item) => item.path === "logout")

  return (
    <aside
      className={cn(
        "h-full flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 transition-all duration-200 select-none",
        collapsed && !isMobile ? "w-[74px]" : "w-64"
      )}
    >
      {/* Brand + Collapse Toggle */}
      <div
        className={cn(
          "h-16 px-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center shrink-0",
          collapsed && !isMobile ? "justify-center" : "justify-between"
        )}
      >
        <div
          onClick={() =>
            handleClick(
              currentUser?.role === "admin" ? "/admin/dashboard" : "/user/dashboard"
            )
          }
          className="cursor-pointer flex items-center"
        >
          <BrandLogo
            variant={collapsed && !isMobile ? "icon" : "full"}
            size="sm"
          />
        </div>

        {!isMobile && onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer",
              collapsed && "hidden"
            )}
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {collapsed && !isMobile && onToggleCollapse && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand sidebar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {!collapsed && (
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Workspace
          </p>
        )}

        {mainItems.map((item) => {
          const isActive =
            activeMenu === item.label ||
            (activeMenu === "Manage Task" && item.label === "Manage Tasks") ||
            (activeMenu === "Get AI Help" && item.label === "AI Task Guide")

          return (
            <button
              key={item.id}
              type="button"
              title={collapsed && !isMobile ? item.label : undefined}
              onClick={() => handleClick(item.path)}
              className={cn(
                "relative w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-150 cursor-pointer",
                collapsed && !isMobile && "justify-center px-0",
                isActive
                  ? "bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] dark:text-indigo-300 font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100 font-medium"
              )}
            >
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#6366F1]" />
              )}
              <item.icon className="h-[18px] w-[18px] shrink-0" />
              {(!collapsed || isMobile) && (
                <span className="truncate">{item.label}</span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Bottom User Card + Logout */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2 shrink-0">
        {currentUser && (!collapsed || isMobile) && (
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
            <UserAvatar
              src={currentUser.profileImageUrl}
              name={currentUser.name}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                {currentUser.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize truncate">
                {currentUser.role === "admin" ? "Workspace Admin" : "Team Member"}
              </p>
            </div>
          </div>
        )}

        {logoutItem && (
          <button
            type="button"
            title={collapsed && !isMobile ? "Logout" : undefined}
            onClick={() => handleClick("logout")}
            className={cn(
              "w-full flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer",
              collapsed && !isMobile && "justify-center px-0"
            )}
          >
            <logoutItem.icon className="h-[18px] w-[18px] shrink-0" />
            {(!collapsed || isMobile) && <span>Sign out</span>}
          </button>
        )}
      </div>
    </aside>
  )
}

export default SideMenu
