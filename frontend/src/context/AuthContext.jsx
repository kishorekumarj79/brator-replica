import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, CUSTOMER_TOKEN_KEY } from '../api/client'
import { lockStore } from '../pages/Password'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null)
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(CUSTOMER_TOKEN_KEY)
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(Boolean(token))

  const clearSession = useCallback(() => {
    try {
      localStorage.removeItem(CUSTOMER_TOKEN_KEY)
    } catch {
      // ignore
    }
    setToken(null)
    setCustomer(null)
  }, [])

  const refreshProfile = useCallback(async () => {
    const activeToken = localStorage.getItem(CUSTOMER_TOKEN_KEY)
    if (!activeToken) {
      setCustomer(null)
      setLoading(false)
      return null
    }
    try {
      const { data } = await api.get('/auth/profile')
      setCustomer(data.customer)
      return data.customer
    } catch {
      clearSession()
      return null
    } finally {
      setLoading(false)
    }
  }, [clearSession])

  useEffect(() => {
    if (token) {
      refreshProfile()
    } else {
      setLoading(false)
    }
  }, [token, refreshProfile])

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token)
    setToken(data.token)
    setCustomer(data.customer)
    return data.customer
  }

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload)
    localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token)
    setToken(data.token)
    setCustomer(data.customer)
    return data.customer
  }

  const updateProfile = async (payload) => {
    const { data } = await api.put('/auth/profile', payload)
    setCustomer(data.customer)
    return data
  }

  const logout = () => {
    clearSession()
    lockStore()
  }

  return (
    <AuthContext.Provider
      value={{
        customer,
        token,
        loading,
        isAuthenticated: Boolean(customer && token),
        login,
        register,
        updateProfile,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
