import { useCallback, useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import { loadProductsPage } from "../state/productsSlice"

const PAGE_SIZE = 15
const MAX_PRODUCTS = 100

export const useProducts = (filters = {}) => {
  const dispatch = useDispatch()
  const state = useSelector((store) => store.products)
  const queryKey = JSON.stringify(filters)
  const filterParams = useMemo(() => JSON.parse(queryKey), [queryKey])

  const requestPage = useCallback((page) => dispatch(loadProductsPage({
    ...filterParams,
    page,
    limit: PAGE_SIZE,
    queryKey
  })), [dispatch, filterParams, queryKey])

  useEffect(() => {
    requestPage(1)
  }, [requestPage])

  const loadMore = useCallback(() => {
    if (state.queryKey !== queryKey || state.status === "loading" || !state.hasMore || state.items.length >= MAX_PRODUCTS) return
    return requestPage(state.page + 1)
  }, [queryKey, requestPage, state.hasMore, state.items.length, state.page, state.queryKey, state.status])

  const retry = useCallback(() => {
    return requestPage(state.failedPage || (state.page === 0 ? 1 : state.page + 1))
  }, [requestPage, state.failedPage, state.page])

  const isCurrentQuery = state.queryKey === queryKey
  return {
    products: isCurrentQuery ? state.items : [],
    loading: !isCurrentQuery || state.status === "idle" || state.status === "loading" && state.loadingPage === 1,
    loadingMore: isCurrentQuery && state.status === "loading" && state.loadingPage > 1,
    error: isCurrentQuery ? state.error : "",
    hasMore: isCurrentQuery && state.hasMore && state.items.length < MAX_PRODUCTS,
    loadMore,
    reload: retry
  }
}
