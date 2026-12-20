import axios from 'axios' // Import Axios HTTP client library

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000' // Deployed URL or local FastAPI

const TOKEN_KEY = 'cureq_token' // Storage key for JWT access token
const USER_KEY = 'cureq_user' // Storage key for basic user info

const api = axios.create({
  baseURL: API_BASE_URL, // Base URL for all backend requests
})

// Attach Bearer JWT token automatically to every outgoing API request
api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}` // Send JWT in Authorization header
  }
  return config
})

export function saveAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token) // Save JWT token
  localStorage.setItem(USER_KEY, JSON.stringify(user)) // Save user object as JSON string
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) // Read stored JWT token
}

export function getSavedUser() {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY) // Clear token on logout
  localStorage.removeItem(USER_KEY) // Clear user info on logout
}

export function getDashboardPathByRole(role) {
  if (role === 'DOCTOR') return '/doctor/dashboard'
  if (role === 'ADMIN') return '/admin/dashboard'
  return '/patient/dashboard'
}

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const detail = error?.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg
  return fallback
}

export default api // Export configured Axios instance
