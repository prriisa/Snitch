import { configureStore } from "@reduxjs/toolkit"
import toastReducer from "../shared/state/toastSlice"
import authreducer from "../features/auth/state/authSlice"
import singleProductReducer from "../features/product/state/singleProductSlice"
import wishlistReducer from "../features/wishlist/state/wishlistSlice"
import cartSlice from "../features/cart/state/cartSlice"
import productsReducer from "../features/product/state/productsSlice"


export const store = configureStore({
    reducer: {
        toast: toastReducer,
        auth: authreducer,
        singleProduct: singleProductReducer,
        wishlist: wishlistReducer,
        cart: cartSlice,
        products: productsReducer
    }
})
