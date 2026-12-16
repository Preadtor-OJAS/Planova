import { useEffect, useRef } from "react"
import { getSocket } from "../utils/socket"

/**
 * Subscribe to real-time Socket.io events without stale closures,
 * listener clobbering, or duplicate initial-connect refetches.
 */
export const useSocketSync = (handlers) => {
  const handlersRef = useRef(handlers)
  handlersRef.current = handlers
  const eventKey = Object.keys(handlers).sort().join(",")

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    const mountedAt = Date.now()
    const wrapped = {}

    Object.keys(handlersRef.current).forEach((event) => {
      wrapped[event] = (...args) => {
        if (event === "connect" && Date.now() - mountedAt < 2000) {
          return
        }
        handlersRef.current[event]?.(...args)
      }
      socket.on(event, wrapped[event])
    })

    return () => {
      Object.entries(wrapped).forEach(([event, fn]) => {
        socket.off(event, fn)
      })
    }
  }, [eventKey])
}
