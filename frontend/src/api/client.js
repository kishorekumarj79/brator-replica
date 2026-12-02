import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

export const CUSTOMER_TOKEN_KEY = 'brator_customer_token'
export const ADMIN_TOKEN_KEY = 'brator_admin_token'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(CUSTOMER_TOKEN_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch {
    // storage unavailable
  }
  return config
})

export const adminApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
})

export function getAdminToken() {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || sessionStorage.getItem(ADMIN_TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAdminToken(token, remember = false) {
  try {
    localStorage.removeItem(ADMIN_TOKEN_KEY)
    sessionStorage.removeItem(ADMIN_TOKEN_KEY)
    if (token) {
      if (remember) localStorage.setItem(ADMIN_TOKEN_KEY, token)
      else sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
    }
  } catch {
    // storage unavailable
  }
}

adminApi.interceptors.request.use((config) => {
  const token = getAdminToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
