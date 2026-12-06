import { useCallback, useEffect, useState } from "react"
import { createSavedAddress, deleteSavedAddress, fetchSavedAddresses, setDefaultSavedAddress, updateSavedAddress } from "../api/accountApi"

export const useSavedAddresses = () => {
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadAddresses = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetchSavedAddresses()
      setAddresses(response.data?.data?.addresses || [])
      setError("")
      return response
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message)
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    Promise.resolve().then(() => loadAddresses().catch(() => {}))
  }, [loadAddresses])

  return {
    addresses,
    loading,
    error,
    reload: loadAddresses,
    createAddress: createSavedAddress,
    updateAddress: updateSavedAddress,
    setDefaultAddress: setDefaultSavedAddress,
    deleteAddress: deleteSavedAddress
  }
}
