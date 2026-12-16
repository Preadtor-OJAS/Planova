import axios from "axios"

const rawApiUrl = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:3000/api"
)
  .trim()
  .replace(/\/+$/, "")

const BASE_URL = rawApiUrl.endsWith("/api") ? rawApiUrl : `${rawApiUrl}/api`

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 45000,
  withCredentials: true,
})

// ✅ Request Interceptor - Add token to all requests
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token")

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // For file uploads, let browser set Content-Type with boundary
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"]
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

export default axiosInstance