import React, { useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import {
  CheckCircle2,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Users as UsersIcon,
} from "lucide-react"
import toast from "react-hot-toast"
import NotificationBell from "./NotificationBell"
import { useTheme } from "../context/ThemeContext"
import BrandLogo from "./ui/BrandLogo"
import { UserAvatar } from "./ui/Avatar"
import { StatusBadge } from "./ui/Badge"
import Modal from "./Modal"
import { Input } from "./ui/Input"
import { Button } from "./ui/Button"
import axiosInstance from "../utils/axiosInstance"
import { disconnectSocket } from "../utils/socket"
import { clearCache } from "../utils/cache"
import { signOutSuccess, updateUserProfileState } from "../redux/slice/userSlice"

const Navbar = ({ activeMenu, onOpenMobileMenu }) => {
  const { theme, toggleTheme } = useTheme()
  const { currentUser } = useSelector((state) => state.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // Global search state
  const [searchQuery, setSearchQuery] = useState("")
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTasks, setSearchTasks] = useState([])
  const [searchUsers, setSearchUsers] = useState([])
  const [searching, setSearching] = useState(false)
  const searchRef = useRef(null)
  const searchInputRef = useRef(null)

  // Profile dropdown & edit modal state
  const [profileOpen, setProfileOpen] = useState(false)
  const [editProfileOpen, setEditProfileOpen] = useState(false)
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    password: "",
  })
  const [savingProfile, setSavingProfile] = useState(false)
  const profileRef = useRef(null)

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        searchInputRef.current?.focus()
        setSearchOpen(true)
      }
      if (e.key === "Escape") {
        setSearchOpen(false)
        setProfileOpen(false)
      }
    }
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    window.addEventListener("keydown", handleKey)
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      window.removeEventListener("keydown", handleKey)
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const loadSearchIndex = async () => {
    if (!currentUser) return
    setSearching(true)
    try {
      const reqs = [axiosInstance.get("/tasks")]
      if (currentUser.role === "admin") {
        reqs.push(axiosInstance.get("/users/get-users"))
      }
      const [tasksRes, usersRes] = await Promise.all(reqs)
      setSearchTasks(tasksRes?.data?.tasks || [])
      setSearchUsers(Array.isArray(usersRes?.data) ? usersRes.data : [])
    } catch (err) {
      console.error("Global search fetch failed:", err)
    } finally {
      setSearching(false)
    }
  }

  const q = searchQuery.trim().toLowerCase()
  const filteredTasks = q
    ? searchTasks
        .filter(
          (t) =>
            t.title?.toLowerCase().includes(q) ||
            t.description?.toLowerCase().includes(q)
        )
        .slice(0, 5)
    : searchTasks.slice(0, 4)

  const filteredUsers =
    currentUser?.role === "admin" && q
      ? searchUsers
          .filter(
            (u) =>
              u.name?.toLowerCase().includes(q) ||
              u.email?.toLowerCase().includes(q)
          )
          .slice(0, 3)
      : []

  const handleSelectTask = (task) => {
    setSearchOpen(false)
    setSearchQuery("")
    if (currentUser?.role === "admin") {
      navigate("/admin/create-task", { state: { taskId: task._id } })
    } else {
      navigate(`/user/task-details/${task._id}`)
    }
  }

  const handleLogout = async () => {
    try {
      await axiosInstance.post("/auth/sign-out")
    } catch (err) {
      console.error(err)
    } finally {
      disconnectSocket()
      clearCache()
      localStorage.removeItem("token")
      dispatch(signOutSuccess())
      navigate("/login")
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      toast.error("Name and email are required")
      return
    }
    setSavingProfile(true)
    try {
      const payload = {
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
      }
      if (profileForm.password.trim()) {
        payload.password = profileForm.password.trim()
      }
      const res = await axiosInstance.put("/auth/update-profile", payload)
      dispatch(updateUserProfileState(res.data))
      toast.success("Profile updated")
      setEditProfileOpen(false)
      setProfileForm((prev) => ({ ...prev, password: "" }))
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update profile")
    } finally {
      setSavingProfile(false)
    }
  }

  return (
    <>
      <header className="h-16 px-4 sm:px-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 sticky top-0 z-30 flex items-center justify-between gap-4">
        {/* Left: Mobile trigger + compact logo + Breadcrumb title */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            aria-label="Open menu"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div
            onClick={() =>
              navigate(
                currentUser?.role === "admin"
                  ? "/admin/dashboard"
                  : "/user/dashboard"
              )
            }
            className="lg:hidden cursor-pointer flex items-center"
          >
            <BrandLogo variant="icon" size="sm" />
          </div>

          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="hidden sm:inline text-slate-400 dark:text-slate-500">
              Planova
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">
              /
            </span>
            <h1 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
              {activeMenu}
            </h1>
          </div>
        </div>

        {/* Center/Right: Global Search + Theme + Notifications + Profile */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Global Search */}
          <div className="relative hidden md:block w-64 lg:w-80" ref={searchRef}>
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onFocus={() => {
                setSearchOpen(true)
                loadSearchIndex()
              }}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setSearchOpen(true)
              }}
              placeholder="Search tasks..."
              className="w-full h-9 pl-9 pr-14 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6366F1]/25 focus:border-[#6366F1] transition-all"
            />
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5">
              Ctrl K
            </kbd>

            {searchOpen && (
              <div className="absolute left-0 right-0 top-11 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden z-50">
                <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                  {searching && searchTasks.length === 0 ? (
                    <p className="text-xs text-slate-400 px-3 py-4 text-center">
                      Loading workspace items...
                    </p>
                  ) : filteredTasks.length === 0 && filteredUsers.length === 0 ? (
                    <p className="text-xs text-slate-400 px-3 py-5 text-center">
                      No matching tasks{currentUser?.role === "admin" ? " or members" : ""} found
                    </p>
                  ) : (
                    <>
                      {filteredTasks.length > 0 && (
                        <div>
                          <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Tasks
                          </p>
                          {filteredTasks.map((t) => (
                            <button
                              key={t._id}
                              type="button"
                              onClick={() => handleSelectTask(t)}
                              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#6366F1] shrink-0" />
                                <span className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                                  {t.title}
                                </span>
                              </div>
                              <StatusBadge status={t.status} />
                            </button>
                          ))}
                        </div>
                      )}

                      {filteredUsers.length > 0 && (
                        <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                          <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Members
                          </p>
                          {filteredUsers.map((u) => (
                            <button
                              key={u._id}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false)
                                navigate("/admin/users")
                              }}
                              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                            >
                              <UsersIcon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                                  {u.name}
                                </p>
                                <p className="text-[11px] text-slate-400 truncate">
                                  {u.email}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            aria-label="Toggle theme"
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {/* Notifications */}
          <NotificationBell />

          {/* Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <UserAvatar
                src={currentUser?.profileImageUrl}
                name={currentUser?.name}
                size="sm"
                className="h-7 w-7"
              />
              <span className="hidden sm:inline text-xs font-medium text-slate-700 dark:text-slate-200 max-w-[110px] truncate">
                {currentUser?.name}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-12 w-60 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-50">
                <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {currentUser?.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {currentUser?.email}
                  </p>
                  <span className="inline-block mt-1.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] dark:text-indigo-300">
                    {currentUser?.role}
                  </span>
                </div>

                <div className="p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      setProfileForm({
                        name: currentUser?.name || "",
                        email: currentUser?.email || "",
                        password: "",
                      })
                      setEditProfileOpen(true)
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Settings className="h-3.5 w-3.5 text-slate-400" />
                    Account Settings
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Edit Profile Modal (connected to PUT /api/auth/update-profile) */}
      <Modal
        isOpen={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        title="Account Settings"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Full name
            </label>
            <Input
              type="text"
              value={profileForm.name}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, name: e.target.value }))
              }
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Email address
            </label>
            <Input
              type="email"
              value={profileForm.email}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, email: e.target.value }))
              }
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              New password{" "}
              <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <Input
              type="password"
              value={profileForm.password}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, password: e.target.value }))
              }
              placeholder="Leave blank to keep current password"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              variant="outline"
              onClick={() => setEditProfileOpen(false)}
              disabled={savingProfile}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Navbar
