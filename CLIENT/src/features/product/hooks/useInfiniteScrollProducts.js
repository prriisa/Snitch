import { useEffect, useRef } from "react"

export const useInfiniteScrollProducts = ({ enabled, onLoadMore }) => {
  const sentinelRef = useRef(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!enabled || !sentinel) return undefined

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onLoadMore()?.catch(() => {})
    }, { rootMargin: "300px 0px" })

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [enabled, onLoadMore])

  return sentinelRef
}
