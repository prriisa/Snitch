import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { fetchProductPage } from "../api/productApi"

const MAX_PRODUCTS = 100

export const loadProductsPage = createAsyncThunk(
  "products/loadPage",
  async (params, { rejectWithValue }) => {
    try {
      const queryParams = { ...params }
      delete queryParams.queryKey
      const response = await fetchProductPage(queryParams)
      const products = response.data?.data?.allProducts
      const pagination = response.data?.data?.pagination
      if (!Array.isArray(products) || !pagination || typeof pagination.hasMore !== "boolean") {
        return rejectWithValue("The server returned an invalid product page.")
      }
      return { products, pagination }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Could not load products."
      )
    }
  },
  {
    condition: (params, { getState }) => {
      const state = getState().products
      if (state.status === "loading"
        && state.queryKey === params.queryKey
        && state.loadingPage === params.page) return false
      if (params.page > 1
        && (state.queryKey !== params.queryKey
          || state.status === "loading"
          || !state.hasMore
          || params.page !== state.page + 1)) return false
      if (params.page === 1
        && state.queryKey === params.queryKey
        && state.status === "succeeded") return false
      return true
    }
  }
)

const initialState = {
  items: [],
  status: "idle",
  error: "",
  queryKey: "",
  page: 0,
  loadingPage: null,
  failedPage: null,
  hasMore: true,
  total: null,
  activeRequestId: null
}

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadProductsPage.pending, (state, action) => {
        const { page, queryKey } = action.meta.arg
        if (page === 1 && state.queryKey !== queryKey) {
          state.items = []
          state.page = 0
          state.hasMore = true
          state.total = null
        }
        state.queryKey = queryKey
        state.status = "loading"
        state.loadingPage = page
        state.failedPage = null
        state.error = ""
        state.activeRequestId = action.meta.requestId
      })
      .addCase(loadProductsPage.fulfilled, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) return
        const { page } = action.meta.arg
        const { products, pagination } = action.payload
        if (page === 1) {
          state.items = products.slice(0, MAX_PRODUCTS)
        } else {
          const existingIds = new Set(state.items.map((product) => String(product._id || product.id)))
          state.items.push(...products
            .filter((product) => !existingIds.has(String(product._id || product.id)))
            .slice(0, Math.max(0, MAX_PRODUCTS - state.items.length)))
        }
        state.page = page
        state.hasMore = pagination.hasMore
        state.total = pagination.total
        state.status = "succeeded"
        state.loadingPage = null
        state.activeRequestId = null
      })
      .addCase(loadProductsPage.rejected, (state, action) => {
        if (action.meta.condition || state.activeRequestId !== action.meta.requestId) return
        state.status = "failed"
        state.error = action.payload || "Could not load products."
        state.failedPage = action.meta.arg.page
        state.loadingPage = null
        state.activeRequestId = null
      })
  }
})

export default productsSlice.reducer
