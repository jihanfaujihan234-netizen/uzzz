import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading, verifySession } = useAuth()
  const location = useLocation()

  useEffect(() => {
    if (!loading && isAuthenticated) {
      verifySession()
    }
  }, [location.pathname, verifySession, loading, isAuthenticated])

  if (loading) {
    return (
      <main className="auth-guard-screen" aria-busy="true">
        <div className="auth-guard-card">
          <span className="auth-guard-icon" aria-hidden="true">
            <ShieldCheck size={24} />
          </span>
          <p className="auth-guard-title">Memverifikasi sesi admin...</p>
          <span className="auth-guard-sub">
            Memastikan akses aman menuju MY GALERY
          </span>
        </div>
      </main>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin-login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  return children
}
