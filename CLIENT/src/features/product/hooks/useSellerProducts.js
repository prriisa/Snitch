import { useCallback, useEffect, useState } from "react"
import { deleteProduct, fetchAllProducts } from "../api/productApi"
import { fetchSellerProductSales } from "../../user/api/orderApi"

export const useSellerProducts = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadProducts = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetchAllProducts()
      setProducts(response.data?.data?.allProducts || [])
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
    Promise.resolve().then(() => loadProducts().catch(() => {}))
  }, [loadProducts])

  return {
    products,
    loading,
    error,
    reload: loadProducts,
    deleteProduct,
    fetchSellerProductSales
  }
}
