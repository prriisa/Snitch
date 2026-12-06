import { useDispatch } from "react-redux"
import { loginUser } from "../api/authApi"
import { authenticate } from "../state/authSlice"

export const useLogin = () => {
  const dispatch = useDispatch()

  const login = async (data) => {
    const response = await loginUser(data)
    dispatch(authenticate({
      user: response.data.data.userData || response.data.data.user,
      accessToken: response.data.data.accessToken
    }))
    return response
  }

  return { login }
}
