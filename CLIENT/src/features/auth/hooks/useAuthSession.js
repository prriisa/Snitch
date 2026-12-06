import { useEffect, useRef } from "react"
import { useDispatch } from "react-redux"
import { refreshTokens } from "../api/authApi"
import { authChecked, authenticate } from "../state/authSlice"

export const useAuthSession = () => {
  const dispatch = useDispatch()
  const hasRestoredSession = useRef(false)

  useEffect(() => {
    if (hasRestoredSession.current) return
    hasRestoredSession.current = true

    const restoreSession = async () => {
      try {
        const response = await refreshTokens()
        dispatch(authenticate({
          user: response.data.data.userData,
          accessToken: response.data.data.accessToken
        }))
      } catch (error) {
        if (error.response?.status !== 401) {
          console.error("Could not restore the signed-in session:", error.response?.data?.message || error.message)
        }
      } finally {
        dispatch(authChecked())
      }
    }

    restoreSession()
  }, [dispatch])
}
