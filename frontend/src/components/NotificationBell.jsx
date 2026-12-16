import React, { useEffect, useRef, useState } from "react"
import { Bell, CheckCheck } from "lucide-react"
import moment from "moment"
import axiosInstance from "../utils/axiosInstance"
import { useSocketSync } from "../hooks/useSocketSync"

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([])
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const unreadCount = notifications.filter((n) => !n.isRead).length

  const fetchNotifications = async () => {
    try {
      const res = await axiosInstance.get("/notifications")
      setNotifications(res.data.notifications || [])
    } catch (err) {
      console.error(err)
    }
  }

  const markAllRead = async () => {
    try {
      await axiosInstance.put("/notifications/mark-all-read")
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    } catch (err) {
      console.error(err)
    }
  }

  useSocketSync({
    new_notification: (notification) => {
      setNotifications((prev) =>
        prev.some((n) => n._id === notification._id)
          ? prev
          : [notification, ...prev]
      )
    },
    connect: () => {
      fetchNotifications()
    },
  })

  useEffect(() => {
    fetchNotifications()

    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label="Notifications"
        onClick={() => {
          const next = !open
          setOpen(next)
          if (next && unreadCount > 0) markAllRead()
        }}
        className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#6366F1] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] dark:text-indigo-300 font-medium">
                  {unreadCount} new
                </span>
              )}
            </div>
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-[#6366F1] dark:text-slate-400 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center text-xs text-slate-400 dark:text-slate-500">
                You&apos;re all caught up
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  className={`px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors ${
                    !n.isRead ? "bg-indigo-50/40 dark:bg-indigo-500/5" : ""
                  }`}
                >
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {n.message}
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                    {moment(n.createdAt).fromNow()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationBell
