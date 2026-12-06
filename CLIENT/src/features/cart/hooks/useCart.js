import { useCallback } from "react"
import { useDispatch, useSelector } from "react-redux"
import { addToCart, fetchCart, fetchCartTotal, removeCartItem, updateCartQuantity, updateCartSize } from "../api/cartApi"
import { setCart, setTotalPrice, setCartLoading, setCartError, clearCart } from "../state/cartSlice"

export const useCart = () => {
  const dispatch = useDispatch()
  const cart = useSelector((state) => state.cart)

  const loadCart = useCallback(async () => {
    dispatch(setCartLoading(true))
    dispatch(setCartError(null))
    try {
      const [cartResponse, totalResponse] = await Promise.all([fetchCart(), fetchCartTotal()])
      dispatch(setCart(cartResponse.data?.data?.cartItems || []))
      dispatch(setTotalPrice(totalResponse.data?.data?.totalPrice || 0))
      return cartResponse
    } catch (error) {
      dispatch(setCartError(error.response?.data?.message || error.message))
      throw error
    } finally {
      dispatch(setCartLoading(false))
    }
  }, [dispatch])

  return {
    ...cart,
    loadCart,
    removeItem: (id) => removeCartItem(id),
    addItem: (productId, size, quantity = 1) => addToCart(productId, size, quantity),
    updateQuantity: (id, action) => updateCartQuantity(id, action),
    updateSize: (id, size) => updateCartSize(id, size),
    clearCart: () => dispatch(clearCart())
  }
}
