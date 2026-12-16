import React, { useEffect, useRef, useState } from "react"
import { useSelector } from "react-redux"
import { MessageSquare, Send } from "lucide-react"
import moment from "moment"
import axiosInstance from "../utils/axiosInstance"
import { getSocket } from "../utils/socket"
import { UserAvatar } from "./ui/Avatar"
import { Button } from "./ui/Button"

const TaskChat = ({ taskId, taskStatus }) => {
  const { currentUser } = useSelector((state) => state.user)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState("")
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  const fetchMessages = async () => {
    try {
      const res = await axiosInstance.get(`/messages/${taskId}`)
      setMessages(res.data.messages || [])
    } catch (err) {
      console.error(err)
    }
  }

  const sendMessage = async () => {
    if (!text.trim()) return
    setLoading(true)
    try {
      await axiosInstance.post(`/messages/${taskId}`, { text: text.trim() })
      setText("")
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!taskId) return
    fetchMessages()

    const socket = getSocket()
    if (!socket) return

    const joinRoom = () => socket.emit("join_task", taskId)
    const handleNewMessage = (msg) => {
      if (msg.taskId && msg.taskId !== taskId) return
      setMessages((prev) =>
        prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
      )
    }

    joinRoom()
    socket.on("connect", joinRoom)
    socket.on("new_message", handleNewMessage)

    return () => {
      socket.emit("leave_task", taskId)
      socket.off("connect", joinRoom)
      socket.off("new_message", handleNewMessage)
    }
  }, [taskId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  if (taskStatus === "done") {
    return (
      <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 text-center text-xs text-slate-400 dark:text-slate-500">
        Chat is archived for completed tasks
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col h-96 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-[#6366F1]" />
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-xs">
            Task Discussion
          </h3>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Real-time thread with assignees
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-10">
            No messages yet. Start the conversation!
          </p>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUser?._id
            return (
              <div
                key={msg._id}
                className={`flex items-end gap-2 ${isMe ? "flex-row-reverse" : ""}`}
              >
                <UserAvatar
                  src={msg.senderImage}
                  name={msg.senderName}
                  size="xs"
                />

                <div
                  className={`max-w-[75%] flex flex-col ${
                    isMe ? "items-end" : "items-start"
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">
                      {msg.senderName}
                    </span>
                    {msg.senderRole === "admin" && (
                      <span className="text-[10px] bg-indigo-50 dark:bg-indigo-500/15 text-[#6366F1] dark:text-indigo-300 px-1.5 py-0.5 rounded-full font-medium">
                        Admin
                      </span>
                    )}
                  </div>
                  <div
                    className={`px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                      isMe
                        ? "bg-[#6366F1] text-white rounded-br-sm"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                    {moment(msg.createdAt).format("h:mm A")}
                  </span>
                </div>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      <div className="px-3 py-2.5 border-t border-slate-100 dark:border-slate-800 flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Write a message..."
          className="flex-1 h-9 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 rounded-xl px-3 outline-none focus:border-[#6366F1] transition-colors"
        />
        <Button
          size="sm"
          onClick={sendMessage}
          disabled={loading || !text.trim()}
          className="h-9 px-3"
        >
          <Send className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  )
}

export default TaskChat
