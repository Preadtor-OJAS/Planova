const store = new Map()

export const getCached = (key) => store.get(key)

export const setCached = (key, data) => {
  store.set(key, data)
}

export const clearCache = () => {
  store.clear()
}
