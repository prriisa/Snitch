import { fetchCart } from "../api/cartApi"
import { fetchSingleProduct } from "../../product/api/productApi"
import { createOrder } from "../../user/api/orderApi"
import { createSavedAddress, fetchSavedAddresses } from "../../user/api/accountApi"

export const useCheckout = () => ({
  loadCart: fetchCart,
  loadSingleProduct: fetchSingleProduct,
  loadSavedAddresses: fetchSavedAddresses,
  createSavedAddress,
  createOrder
})
