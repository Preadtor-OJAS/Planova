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
  const cleaned = removeTaskFromColumns(columns, task._id)
  const targetCol = cleaned[task.status] ? task.status : "todo"
  return {
    ...cleaned,
    [targetCol]: [...cleaned[targetCol], task],
  }
}
