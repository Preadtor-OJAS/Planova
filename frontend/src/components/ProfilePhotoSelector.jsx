import React, { useRef, useState } from "react"
import { Camera, Trash2, User } from "lucide-react"

const ProfilePhotoSelector = ({ image, setImage }) => {
  const inputRef = useRef(null)
  const [previewUrl, setPreviewUrl] = useState(null)

  const handleImageChange = (event) => {
    const file = event.target.files[0]
    if (file) {
      setImage(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleRemoveImage = () => {
    setImage(null)
    setPreviewUrl(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  return (
    <div className="flex items-center gap-4 pb-1">
      <div className="relative">
        <div
          onClick={() => inputRef.current?.click()}
          className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden cursor-pointer hover:border-[#6366F1] transition-colors"
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Profile preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="h-6 w-6 text-slate-400" />
          )}
        </div>

        {!image ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-[#6366F1] hover:bg-[#5558E6] text-white flex items-center justify-center shadow-xs cursor-pointer"
          >
            <Camera className="h-3 w-3" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleRemoveImage}
            className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow-xs cursor-pointer"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        )}
      </div>

      <div>
        <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
          Profile photo
        </p>
        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          Optional PNG or JPG avatar
        </p>
      </div>

      <input
        type="file"
        ref={inputRef}
        onChange={handleImageChange}
        accept="image/*"
        className="hidden"
      />
    </div>
  )
}

export default ProfilePhotoSelector
