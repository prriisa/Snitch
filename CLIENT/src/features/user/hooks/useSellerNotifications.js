import { useCallback, useEffect, useState } from "react"
import { fetchSellerNotifications, markSellerNotificationRead } from "../api/orderApi"

export const useSellerNotifications = (enabled = true) => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const loadNotifications = useCallback(async () => {
    if (!enabled) return []
    setLoading(true)
    try {
      const response = await fetchSellerNotifications()
      const items = response.data?.data?.notifications || []
      setNotifications(items)
      setError("")
      return items
    } catch (requestError) {
      const message = requestError.response?.data?.message || requestError.message
      setError(message)
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    Promise.resolve().then(() => loadNotifications().catch(() => {}))
  }, [enabled, loadNotifications])

  useEffect(() => {
    if (!enabled) return
    const intervalId = window.setInterval(() => {
      loadNotifications().catch(() => {})
    }, 30000)
    return () => window.clearInterval(intervalId)
  }, [enabled, loadNotifications])

  return {
    notifications,
    loading,
    error,
    reload: loadNotifications,
    markRead: markSellerNotificationRead
  }
}
