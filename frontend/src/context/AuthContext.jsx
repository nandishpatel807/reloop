import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const hydrate = async () => {
      const token = localStorage.getItem('reloop_token')
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const { data } = await api.get('/auth/me')
        setUser(data.user)
      } catch {
        localStorage.removeItem('reloop_token')
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    const handleUnauth = () => setUser(null)
    window.addEventListener('reloop:unauthorized', handleUnauth)
    hydrate()
    return () => window.removeEventListener('reloop:unauthorized', handleUnauth)
  }, [])

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    localStorage.setItem('reloop_token', data.token)
    setUser(data.user)
    return data.user
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      localStorage.removeItem('reloop_token')
      setUser(null)
    }
  }

  const hasRole = (...roles) => Boolean(user && roles.includes(user.role))

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
