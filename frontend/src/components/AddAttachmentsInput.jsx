import React, { useRef, useState } from "react"
import { Link2, Paperclip, Plus, Trash2, Upload } from "lucide-react"
import toast from "react-hot-toast"
import axiosInstance from "../utils/axiosInstance"
import { Input } from "./ui/Input"
import { Button } from "./ui/Button"

const AddAttachmentsInput = ({ attachments = [], setAttachments }) => {
  const [option, setOption] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef(null)

  const handleAddOption = () => {
    if (option.trim() !== "") {
      setAttachments([...attachments, option.trim()])
      setOption("")
    }
  }

  const handleFileUpload = async (e) => {
    const files = e.target.files
    if (!files) return

    setIsUploading(true)
    try {
      const next = [...attachments]
      for (const file of files) {
        const formData = new FormData()
        formData.append("file", file)

        try {
          const response = await axiosInstance.post("/upload", formData)
          if (response.data.success) {
            next.push(response.data.filePath)
            toast.success(`${file.name} uploaded`)
          }
        } catch (error) {
          console.error("Upload error for", file.name, ":", error)
          toast.error(`Failed to upload ${file.name}`)
        }
      }
      setAttachments(next)
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleDeleteOption = (index) => {
    setAttachments(attachments.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-2.5">
      {attachments.map((item, index) => (
        <div
          key={index}
          className="flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 px-3.5 py-2.5 rounded-xl"
        >
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <Paperclip className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <p className="text-xs text-slate-700 dark:text-slate-200 truncate">
              {item}
            </p>
          </div>
          <button
            type="button"
            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
            onClick={() => handleDeleteOption(index)}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
        <div className="relative flex-1">
          <Link2 className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            placeholder="Paste attachment URL or reference..."
            value={option}
            onChange={(e) => setOption(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                handleAddOption()
              }
            }}
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleAddOption}
            disabled={isUploading}
          >
            <Plus className="h-4 w-4" /> Add Link
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
            onChange={handleFileUpload}
            className="hidden"
          />

          <Button
            type="button"
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            <Upload className="h-3.5 w-3.5" />
            {isUploading ? "Uploading..." : "Upload File"}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default AddAttachmentsInput
