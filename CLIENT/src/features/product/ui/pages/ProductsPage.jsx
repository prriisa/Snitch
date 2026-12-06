import { useMemo } from "react";
import { useLocation } from "react-router";
import ProductCard from "../components/ProductCard";
import ProductCardSkeleton from "../components/ProductCardSkeleton";
import Trending from "../components/Trending";
import { filterProductsBySearch } from "../../../../shared/utils/productSearch"
import { useProducts } from "../../hooks/useProducts"
import { useInfiniteScrollProducts } from "../../hooks/useInfiniteScrollProducts"

export default function ProductsPage({ paginationMode = "button" }) {
    const location = useLocation()
    const searchParams = new URLSearchParams(location.search)
    const search = searchParams.get("search") || ""
    const categoryFilter = searchParams.get("category") || ""
    const genderFilter = searchParams.get("gender") || ""
    const minPriceFilter = searchParams.get("minPrice") || ""
    const maxPriceFilter = searchParams.get("maxPrice") || ""
    const filters = {
        search,
        category: categoryFilter,
        gender: genderFilter,
        minPrice: minPriceFilter,
        maxPrice: maxPriceFilter,
        sort: searchParams.get("sort") || "",
        order: searchParams.get("order") || ""
    }
    const { products, loading, loadingMore, error, hasMore, loadMore, reload } = useProducts(filters)
    const hasActiveSearch = Boolean(search.trim())
    const filteredProducts = useMemo(
        () => filterProductsBySearch(products, search, {
            category: categoryFilter,
            gender: genderFilter,
            minPrice: minPriceFilter,
            maxPrice: maxPriceFilter
        }),
        [products, search, categoryFilter, genderFilter, minPriceFilter, maxPriceFilter]
    )
    const visibleProducts = filteredProducts.slice(0, 100)
    const infiniteScrollRef = useInfiniteScrollProducts({
        enabled: paginationMode === "infinite" && !loading && !loadingMore && !error && hasMore && visibleProducts.length < 100,
        onLoadMore: loadMore
    })

    return (
        <section id="shop-products" className="w-full scroll-mt-24 px-2 py-4 md:px-4">
            <Trending compact={hasActiveSearch} />

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-x-1 gap-y-3">
                {loading
                    ? Array.from({ length: 15 }).map((_, i) => (
                        <ProductCardSkeleton key={i} />
                    ))
                    : visibleProducts.map((product) => (
                      <ProductCard key={product._id || product.id} product={product} />
                    ))}
                {paginationMode === "infinite" && loadingMore && Array.from({ length: 5 }, (_, i) => (
                    <ProductCardSkeleton key={`loading-more-${i}`} />
                ))}
            </div>
            {!loading && error && (
                <div role="alert" className="mx-auto my-8 flex max-w-xl flex-col items-center gap-3 text-center">
                    <p className="text-sm text-neutral-600">{error}</p>
                    <button type="button" onClick={() => { reload().catch(() => {}) }} className="border border-black px-5 py-3 text-xs uppercase tracking-widest hover:bg-black hover:text-white">Try again</button>
                </div>
            )}
            {!loading && !error && visibleProducts.length === 0 && (
                <p className="py-12 text-center text-sm uppercase tracking-widest text-neutral-500">
                    {search ? `No products found for "${search}".` : "No products available yet."}
                </p>
            )}
            {!loading && !error && hasMore && visibleProducts.length < 100 && paginationMode === "infinite" && (
                <div ref={infiniteScrollRef} aria-hidden="true" className="h-px w-full" />
            )}
            {!loading && !error && hasMore && visibleProducts.length < 100 && paginationMode === "button" && (
                <div className="mt-8 flex justify-center">
                    <button
                        type="button"
                        onClick={() => { loadMore()?.catch(() => {}) }}
                        disabled={loadingMore}
                        className="min-w-40 border border-black px-8 py-3 text-xs uppercase tracking-widest hover:bg-black hover:text-white disabled:cursor-wait disabled:opacity-60"
                    >
                        {loadingMore ? "Loading..." : "Load More"}
                    </button>
                </div>
            )}
        </section>
    );
}