import { useEffect } from "react"
import { useLocation } from "react-router"
import ShopSearch from '../components/ShopSearch'
import ShopTopBanners from '../components/ShopTopBanners'
import ShopCategories from '../components/ShopCategories'
import ShopBottomBanners from '../components/ShopBottomBanners'
import ProductsPage from './ProductsPage'

const ShopPage = () => {
  const location = useLocation()
  const searchParams = new URLSearchParams(location.search)
  const hasSearch = Boolean(searchParams.get("search")?.trim())
  const hasActiveFilters = ["category", "gender", "minPrice", "maxPrice"]
    .some((key) => Boolean(searchParams.get(key)?.trim()))

  useEffect(() => {
    if (!hasActiveFilters) return

    const frameId = window.requestAnimationFrame(() => {
      document.getElementById("shop-products")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      })
    })

    return () => window.cancelAnimationFrame(frameId)
  }, [hasActiveFilters, location.search])

  return (
    <div>
        <ShopSearch/>
        {!hasSearch && (
          <>
            <ShopTopBanners/>
            <ShopCategories/>
            <ShopBottomBanners/>
          </>
        )}

        <ProductsPage paginationMode="infinite" />
    </div>
  )
}

export default ShopPage