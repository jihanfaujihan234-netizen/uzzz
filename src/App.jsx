import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { SmoothScrollProvider } from './context/SmoothScrollContext'
import { PortfolioProvider } from './context/PortfolioContext'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import AdminLoginPage from './pages/AdminLoginPage'
import ProjectDetail from './components/ProjectDetail'
import NotFound from './components/NotFound'

const GalleryPage = lazy(() => import('./pages/GalleryPage'))

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SmoothScrollProvider>
          <PortfolioProvider>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/admin-login" element={<AdminLoginPage />} />
              <Route
                path="/login"
                element={<Navigate to="/admin-login" replace />}
              />
              <Route
                path="/gallery"
                element={
                  <ProtectedRoute>
                    <Suspense
                      fallback={
                        <main
                          className="auth-guard-screen"
                          aria-busy="true"
                        />
                      }
                    >
                      <GalleryPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route path="/project/:slug" element={<ProjectDetail />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PortfolioProvider>
        </SmoothScrollProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
