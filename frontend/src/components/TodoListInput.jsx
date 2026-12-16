import React, { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Input } from "./ui/Input"
import { Button } from "./ui/Button"

const TodoListInput = ({ todoList = [], setTodoList }) => {
  const [option, setOption] = useState("")

  const handleAddOption = () => {
    if (option.trim() !== "") {
      setTodoList([...todoList, option.trim()])
      setOption("")
    }
  }

  const handleDeleteOption = (index) => {
    setTodoList(todoList.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-2.5">
      {todoList.map((item, index) => (
        <div
          key={`${item}-${index}`}
          className="flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 px-3.5 py-2.5 rounded-xl"
        >
          <p className="text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2.5 min-w-0">
            <span className="text-xs text-slate-400 font-mono font-semibold shrink-0">
              {index < 9 ? `0${index + 1}` : index + 1}
            </span>
            <span className="truncate">{item}</span>
          </p>

          <button
            type="button"
            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
            onClick={() => handleDeleteOption(index)}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}

      <div className="flex items-center gap-2.5 pt-1">
        <Input
          type="text"
          placeholder="Add a checklist step..."
          value={option}
          onChange={(e) => setOption(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              handleAddOption()
            }
          }}
        />
        <Button type="button" variant="secondary" onClick={handleAddOption}>
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>
    </div>
  )
}

export default TodoListInput
