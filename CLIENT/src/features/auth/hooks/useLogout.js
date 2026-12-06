import { useDispatch } from "react-redux"
import { logoutUser } from "../api/authApi"
import { unAuthorize } from "../state/authSlice"

export const useLogout = () => {
  const dispatch = useDispatch()

  const logout = async () => {
    await logoutUser()
    dispatch(unAuthorize())
  }

  return { logout }
}
