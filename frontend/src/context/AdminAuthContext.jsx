import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { adminApi, getAdminToken, setAdminToken } from '../api/client'

const AdminAuthContext = createContext(null)

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(getAdminToken()))

  const clearSession = useCallback(() => {
    setAdminToken(null)
    setAdmin(null)
  }, [])

  const verifyAdmin = useCallback(async () => {
    const token = getAdminToken()
    if (!token) {
      setAdmin(null)
      setLoading(false)
      return null
    }
    try {
      const { data } = await adminApi.get('/admin/profile')
      setAdmin(data.admin)
      return data.admin
    } catch {
      clearSession()
      return null
    } finally {
      setLoading(false)
    }
  }, [clearSession])

  useEffect(() => {
    verifyAdmin()
  }, [verifyAdmin])

  const login = async (email, password, rememberMe = false) => {
    const { data } = await adminApi.post('/admin/login', { email, password, rememberMe })
    setAdminToken(data.token, rememberMe)
    setAdmin(data.admin)
    return data.admin
  }

  const logout = () => {
    clearSession()
  }

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        isAdminAuthenticated: Boolean(admin),
        login,
        logout,
        verifyAdmin,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}

export const useAdminAuth = () => useContext(AdminAuthContext)
