import { useDispatch } from "react-redux"
import { registerUser } from "../api/authApi"
import { authenticate } from "../state/authSlice"

export const useRegister = () => {
  const dispatch = useDispatch()

  const register = async (data) => {
    const response = await registerUser(data)
    dispatch(authenticate({
      user: response.data.data.userData || response.data.data.user,
      accessToken: response.data.data.accessToken
    }))
    return response
  }

  return { register }
}
