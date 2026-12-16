import React from "react"
import { Button } from "./ui/Button"

const DeleteAlert = ({ content, onDelete, onCancel }) => {
  return (
    <div>
      <p className="text-sm text-slate-600 dark:text-slate-300">{content}</p>

      <div className="flex justify-end gap-2.5 mt-6">
        {onCancel && (
          <Button variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button variant="danger" size="sm" onClick={onDelete}>
          Delete
        </Button>
      </div>
    </div>
  )
}

export default DeleteAlert
