import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext.js'
import api, { SESSION_KEY } from '../services/api.js'

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  } catch {
    localStorage.removeItem(SESSION_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(() => {
    const initialSession = readSession()
    return Boolean(initialSession?.accessToken && initialSession.role === 'STUDENT')
  })

  const clearSession = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    setSession(null)
    setProfile(null)
    setLoading(false)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => clearSession()
    window.addEventListener('skillbridge:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('skillbridge:unauthorized', handleUnauthorized)
  }, [clearSession])

  useEffect(() => {
    let active = true
    if (!session?.accessToken || session.role !== 'STUDENT') {
      return () => { active = false }
    }
    api.get('/api/students/profile')
      .then(({ data }) => {
        if (active) setProfile(data.data)
      })
      .catch(() => {
        if (active) setProfile(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [session])

  const login = useCallback((loginData) => {
    const nextSession = {
      accessToken: loginData.accessToken,
      tokenType: loginData.tokenType,
      studentId: loginData.studentId,
      fullName: loginData.fullName,
      email: loginData.email,
      role: loginData.role,
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
    setProfile(null)
    setLoading(nextSession.role === 'STUDENT')
  }, [])

  const logout = useCallback(async () => {
    try {
      if (session?.accessToken) await api.post('/api/auth/logout')
    } finally {
      clearSession()
    }
  }, [clearSession, session])

  const value = useMemo(() => ({
    session,
    profile,
    setProfile,
    loading,
    login,
    logout,
    isAuthenticated: Boolean(session?.accessToken),
  }), [session, profile, loading, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
