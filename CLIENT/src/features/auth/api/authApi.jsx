import axiosInstance from "../../../shared/api/axiosInstance";

const apiBaseUrl = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "")

export const loginUser = (data) => axiosInstance.post("/auth/login", data)

export const registerUser = (data) => axiosInstance.post("/auth/register", data)

export const googleAuthUrl = `${apiBaseUrl}/auth/google`

export const refreshTokens = () => axiosInstance.post("/auth/refresh")

export const getMe = () => axiosInstance.post("/auth/me")

export const logoutUser = () => axiosInstance.post("/auth/logOut")