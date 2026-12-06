import axiosInstance from "../../../shared/api/axiosInstance";

export const loginUser = (data) => axiosInstance.post("/auth/login", data)

export const registerUser = (data) => axiosInstance.post("/auth/register", data)

export const refreshTokens = () => axiosInstance.post("/auth/refresh")

export const getMe = () => axiosInstance.post("/auth/me")

export const logoutUser = () => axiosInstance.post("/auth/logOut")