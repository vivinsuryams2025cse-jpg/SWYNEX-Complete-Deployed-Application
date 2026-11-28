import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { LoadingState } from './UI.jsx'

export default function ProtectedRoute({ role, children }) {
  const { session, loading } = useAuth()
  const location = useLocation()
  if (loading) return <main className="route-loading"><LoadingState /></main>
  if (!session?.accessToken) return <Navigate to="/login" replace state={{ from: location }} />
  if (session.role !== role) {
    return <Navigate to={session.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />
  }
  return children
}
