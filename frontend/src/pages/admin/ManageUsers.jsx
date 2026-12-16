import React, { useEffect, useState } from "react"
import { Download, Search, Users } from "lucide-react"
import toast from "react-hot-toast"
import axiosInstance from "../../utils/axiosInstance"
import DashboardLayout from "../../components/DashboardLayout"
import UserCard from "../../components/UserCard"
import { useSocketSync } from "../../hooks/useSocketSync"
import { Button } from "../../components/ui/Button"
import { Input } from "../../components/ui/Input"
import { Skeleton } from "../../components/ui/Skeleton"
import { EmptyState } from "../../components/ui/EmptyState"
import { ConfirmDialog } from "../../components/ui/ConfirmDialog"
import { getCached, setCached } from "../../utils/cache"

const ManageUsers = () => {
  const cached = getCached("admin-users")
  const [allUsers, setAllUsers] = useState(cached || [])
  const [loading, setLoading] = useState(!cached)
  const [search, setSearch] = useState("")
  const [userToRemove, setUserToRemove] = useState(null)
  const [removing, setRemoving] = useState(false)

  const getAllUsers = async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const response = await axiosInstance.get("/users/get-users")
      const list = Array.isArray(response.data) ? response.data : []
      setCached("admin-users", list)
      setAllUsers(list)
    } catch (error) {
      console.log("Error fetching users:", error)
      if (!silent) toast.error("Failed to load team members")
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    getAllUsers(Boolean(cached))
  }, [])

  const handleDownloadReport = async () => {
    try {
      const response = await axiosInstance.get("/reports/export/users", {
        responseType: "blob",
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", "user_details.xlsx")
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast.success("Report downloaded")
    } catch (error) {
      console.log("Error downloading report:", error)
      toast.error("Error downloading user-details report. Please try again!")
    }
  }

  const handleConfirmRemove = async () => {
    if (!userToRemove) return
    setRemoving(true)
    try {
      await axiosInstance.delete(`/users/${userToRemove._id}`)
      setAllUsers((prev) => {
        const next = prev.filter((u) => u._id !== userToRemove._id)
        setCached("admin-users", next)
        return next
      })
      toast.success(`${userToRemove.name} removed from workspace`)
      setUserToRemove(null)
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to remove team member"
      )
    } finally {
      setRemoving(false)
    }
  }

  useSocketSync({
    users_updated: () => getAllUsers(true),
    task_created: () => getAllUsers(true),
    task_updated: () => getAllUsers(true),
    task_deleted: () => getAllUsers(true),
  })

  const filtered = allUsers.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.trim().toLowerCase()) ||
      u.email?.toLowerCase().includes(search.trim().toLowerCase())
  )

  return (
    <DashboardLayout activeMenu="Team Members">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Team Members
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {allUsers.length} active workspace member{allUsers.length === 1 ? "" : "s"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className="pl-9 h-9 text-xs"
              />
            </div>

            <Button variant="outline" onClick={handleDownloadReport}>
              <Download className="h-4 w-4" /> Export Excel
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-36 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No team members found"
            description={
              search
                ? "Try clearing your search filter."
                : "Users who sign up without an admin invite code will appear here."
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((user) => (
              <UserCard
                key={user._id}
                userInfo={user}
                onRemove={(u) => setUserToRemove(u)}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(userToRemove)}
        onClose={() => !removing && setUserToRemove(null)}
        onConfirm={handleConfirmRemove}
        title="Remove team member"
        description={
          userToRemove
            ? `Are you sure you want to remove ${userToRemove.name} (${userToRemove.email})? Their account will be deleted and unassigned from all tasks.`
            : ""
        }
        confirmLabel="Remove Member"
        loading={removing}
      />
    </DashboardLayout>
  )
}

export default ManageUsers
