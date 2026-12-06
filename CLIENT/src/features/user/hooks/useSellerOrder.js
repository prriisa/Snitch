import { useCallback, useEffect, useState } from "react"
import { fetchSellerOrder } from "../api/orderApi"

export const useSellerOrder = (orderId) => {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadOrder = useCallback(async () => {
    if (!orderId) return
    setLoading(true)
    try {
      const response = await fetchSellerOrder(orderId)
      setOrder(response.data?.data?.notification || response.data?.data?.order || null)
      setError("")
      return response
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message)
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [orderId])

  useEffect(() => {
    Promise.resolve().then(() => loadOrder().catch(() => {}))
  }, [loadOrder])

  return { order, loading, error, reload: loadOrder }
}
