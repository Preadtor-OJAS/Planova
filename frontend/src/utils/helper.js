export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  return regex.test(email)
}

export const removeTaskFromColumns = (columns, taskId) => ({
  todo: (columns.todo || []).filter((t) => t._id !== taskId),
  "in-progress": (columns["in-progress"] || []).filter((t) => t._id !== taskId),
  done: (columns.done || []).filter((t) => t._id !== taskId),
})

export const upsertTaskInColumns = (columns, task) => {
  const targetCol = columns[task.status] ? task.status : "todo"
  const existingIndex = (columns[targetCol] || []).findIndex(
    (t) => t._id === task._id
  )

  if (existingIndex !== -1) {
    // Update in place so cards never jump/glitch to the bottom after drag
    return {
      ...columns,
      [targetCol]: columns[targetCol].map((t) =>
        t._id === task._id ? task : t
      ),
    }
  }

  const cleaned = removeTaskFromColumns(columns, task._id)
  return {
    ...cleaned,
    [targetCol]: [...cleaned[targetCol], task],
  }
}
