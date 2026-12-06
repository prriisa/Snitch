import { useCallback, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { fetchSingleProduct } from "../api/productApi"
import { clearSingleProduct, setProductLoading, setSingleProduct, setProductError } from "../state/singleProductSlice"

export const useSingleProduct = (id) => {
  const dispatch = useDispatch()
  const productState = useSelector((state) => state.singleProduct)

  const loadProduct = useCallback(async () => {
    if (!id) return
    dispatch(setProductLoading())
    try {
      const response = await fetchSingleProduct(id)
      dispatch(setSingleProduct(response.data?.data?.product))
      return response
    } catch (error) {
      dispatch(setProductError(error.response?.data?.message || error.message))
      throw error
    }
  }, [dispatch, id])

  useEffect(() => {
    loadProduct().catch(() => {})
    return () => dispatch(clearSingleProduct())
  }, [loadProduct, dispatch])

  return { ...productState, reload: loadProduct }
}
