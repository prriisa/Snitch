import { useCallback, useEffect, useState } from "react"
import { cancelOrder, fetchMyOrders } from "../api/orderApi"

export const useOrders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadOrders = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetchMyOrders()
      setOrders(response.data?.data?.orders || [])
      setError("")
      return response
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message)
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    Promise.resolve().then(() => loadOrders().catch(() => {}))
  }, [loadOrders])

  return { orders, loading, error, reload: loadOrders, cancelOrder }
}
