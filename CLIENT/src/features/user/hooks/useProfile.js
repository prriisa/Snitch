import { useDispatch, useSelector } from "react-redux"
import { updateMyProfile } from "../api/accountApi"
import { updateUser } from "../../auth/state/authSlice"

export const useProfile = () => {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)

  const updateProfile = async (data) => {
    const response = await updateMyProfile(data)
    dispatch(updateUser(response.data?.data?.user || response.data?.data))
    return response
  }

  return { user, updateProfile }
}
