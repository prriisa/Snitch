import { useEffect, useRef } from "react"
import { useDispatch } from "react-redux"
import { refreshTokens } from "../api/authApi"
import { authChecked, authenticate } from "../state/authSlice"
import { setToast } from "../../../shared/state/toastSlice"

export const useAuthSession = () => {
  const dispatch = useDispatch()
  const hasRestoredSession = useRef(false)

  useEffect(() => {
    if (hasRestoredSession.current) return
    hasRestoredSession.current = true

    const restoreSession = async () => {
      const currentUrl = new URL(window.location.href)
      const googleSignInSucceeded = currentUrl.searchParams.get("google_auth") === "success"

      try {
        const response = await refreshTokens()
        dispatch(authenticate({
          user: response.data.data.userData,
          accessToken: response.data.data.accessToken
        }))
        if (googleSignInSucceeded) {
          dispatch(setToast({ success: true, message: "Successfully signed in with Google." }))
        }
      } catch (error) {
        if (error.response?.status !== 401) {
          console.error("Could not restore the signed-in session:", error.response?.data?.message || error.message)
        }
      } finally {
        if (googleSignInSucceeded) {
          currentUrl.searchParams.delete("google_auth")
          window.history.replaceState(
            window.history.state,
            "",
            `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`
          )
        }
        dispatch(authChecked())
      }
    }

    restoreSession()
  }, [dispatch])
}
