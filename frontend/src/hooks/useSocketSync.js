import { useEffect, useRef } from "react"
import { getSocket } from "../utils/socket"

/**
 * Subscribe to real-time Socket.io events without stale closures or
 * clobbering other components' listeners for the same event.
 */
export const useSocketSync = (handlers) => {
  const handlersRef = useRef(handlers)
  handlersRef.current = handlers
  const eventKey = Object.keys(handlers).sort().join(",")

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    const wrapped = {}
    Object.keys(handlersRef.current).forEach((event) => {
      wrapped[event] = (...args) => {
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
