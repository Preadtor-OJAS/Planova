import React, { useEffect, useState } from "react"
import { Search, Users } from "lucide-react"
import axiosInstance from "../utils/axiosInstance"
import Modal from "./Modal"
import AvatarGroup from "./AvatarGroup"
import { useSocketSync } from "../hooks/useSocketSync"
import { UserAvatar } from "./ui/Avatar"
import { Button } from "./ui/Button"
import { Input } from "./ui/Input"

const SelectedUsers = ({ selectedUser, setSelectedUser }) => {
  const [allUsers, setAllUsers] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [tempSelectedUser, setTempSelectedUser] = useState([])
  const [search, setSearch] = useState("")

  const getAllUsers = async () => {
    try {
      const response = await axiosInstance.get("/users/get-users")
      setAllUsers(Array.isArray(response.data) ? response.data : [])
    } catch (error) {
      console.log("Error fetching users:", error)
    }
  }

  const openModal = () => {
    setTempSelectedUser(selectedUser || [])
    setSearch("")
    getAllUsers()
    setIsModalOpen(true)
  }

  const toggleUserSelection = (userId) => {
    setTempSelectedUser((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    )
  }

  const handleAssign = () => {
    setSelectedUser(tempSelectedUser)
    setIsModalOpen(false)
  }

  const selectedUsersList = allUsers.filter((user) =>
    selectedUser.includes(user._id)
  )

  useEffect(() => {
    getAllUsers()
  }, [])

  useSocketSync({
    users_updated: () => getAllUsers(),
  })

  useEffect(() => {
    if (isModalOpen) {
      setTempSelectedUser(selectedUser || [])
    }
  }, [isModalOpen, selectedUser])

  const filteredUsers = allUsers.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.trim().toLowerCase()) ||
      u.email?.toLowerCase().includes(search.trim().toLowerCase())
  )

  return (
    <div className="space-y-3 mt-1">
      {selectedUsersList.length === 0 ? (
        <Button type="button" variant="outline" onClick={openModal}>
          <Users className="h-4 w-4 text-[#6366F1]" /> Add Members
        </Button>
      ) : (
        <div
          onClick={openModal}
          className="inline-flex items-center gap-3 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 cursor-pointer hover:border-[#6366F1] transition-colors"
        >
          <AvatarGroup avatars={selectedUsersList} maxVisible={4} />
          <span className="text-xs font-medium text-[#6366F1] dark:text-indigo-300">
            Edit ({selectedUsersList.length})
          </span>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Assign Team Members"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members by name or email..."
              className="pl-9 h-9 text-xs"
            />
          </div>

          <div className="space-y-1.5 max-h-[50vh] overflow-y-auto pr-1">
            {filteredUsers.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8">
                No team members available yet. Users who sign up without an admin invite code appear here.
              </p>
            ) : (
              filteredUsers.map((user) => (
                <label
                  key={user._id}
                  className="flex items-center gap-3 p-2.5 border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer rounded-xl transition-colors"
                >
                  <UserAvatar
                    src={user?.profileImageUrl}
                    name={user?.name}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {user?.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {user?.email}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={tempSelectedUser.includes(user._id)}
                    onChange={() => toggleUserSelection(user._id)}
                    className="w-4 h-4 accent-[#6366F1] rounded cursor-pointer"
                  />
                </label>
              ))
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleAssign}>
              Assign ({tempSelectedUser.length})
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default SelectedUsers
