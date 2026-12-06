import { useCallback } from "react"
import { useDispatch, useSelector } from "react-redux"
import { addWishlistItem, checkWishlistItem, fetchWishlist, removeWishlistItem } from "../api/wishlistApi"
import { setWishlist, addWishlistId, removeWishlistId } from "../state/wishlistSlice"

export const useWishlist = () => {
  const dispatch = useDispatch()
  const ids = useSelector((state) => state.wishlist.ids)
  const loadWishlist = useCallback(async () => {
    const response = await fetchWishlist()
    dispatch(setWishlist((response.data?.data?.wishlistItems || []).map((item) => item.productId?._id || item.productId)))
    return response
  }, [dispatch])

  return {
    ids,
    loadWishlist,
    checkItem: (id) => checkWishlistItem(id),
    addItem: async (id) => {
      const response = await addWishlistItem(id)
      dispatch(addWishlistId(id))
      return response
    },
    removeItem: async (id) => {
      const response = await removeWishlistItem(id)
      dispatch(removeWishlistId(id))
      return response
    }
  }
}
