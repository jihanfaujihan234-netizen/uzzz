import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'

const ADMIN_WHATSAPP_URL = `https://wa.me/6281541151157?text=${encodeURIComponent(
  'Halo Admin, saya ingin masuk untuk melihat My Gallery.',
)}`

function PhoneLockIllustration() {
  return (
    <div className="admin-login-illustration" aria-hidden="true">
      <svg
        viewBox="0 0 420 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="admin-login-svg"
      >
        <defs>
          <linearGradient
            id="haloGrad"
            x1="60"
            y1="40"
            x2="360"
            y2="320"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>
          <linearGradient
            id="phoneBody"
            x1="120"
            y1="42"
            x2="258"
            y2="314"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient
            id="screenGrad"
            x1="130"
            y1="56"
            x2="246"
            y2="296"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#E0EEFF" />
          </linearGradient>
          <linearGradient
            id="blueCard"
            x1="145"
            y1="92"
            x2="232"
            y2="182"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient
            id="lockBody"
            x1="234"
            y1="176"
            x2="344"
            y2="294"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient
            id="shackleGrad"
            x1="258"
            y1="112"
            x2="320"
            y2="182"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient
            id="greenBadge"
            x1="82"
            y1="108"
            x2="132"
            y2="158"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
          <filter
            id="softShadow"
            x="80"
            y="30"
            width="290"
            height="310"
            filterUnits="userSpaceOnUse"
          >
            <feDropShadow
              dx="0"
              dy="18"
              stdDeviation="14"
              floodColor="#1E3A8A"
              floodOpacity="0.16"
            />
          </filter>
        </defs>

        {/* Soft ambient backdrop */}
        <circle cx="210" cy="182" r="144" fill="url(#haloGrad)" />
        <circle
          cx="210"
          cy="182"
          r="116"
          stroke="#BFDBFE"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />

        {/* Subtle decorative shapes */}
        <circle cx="76" cy="96" r="8" fill="#93C5FD" opacity="0.7" />
        <circle cx="348" cy="108" r="11" fill="#BFDBFE" />
        <circle cx="332" cy="288" r="7" fill="#86EFAC" />
        <rect
          x="74"
          y="252"
          width="16"
          height="16"
          rx="4"
          transform="rotate(-18 74 252)"
          fill="#DBEAFE"
        />

        {/* Ground shadow */}
        <ellipse
          cx="214"
          cy="318"
          rx="112"
          ry="13"
          fill="#1E3A8A"
          opacity="0.1"
        />

        {/* Smartphone */}
        <g filter="url(#softShadow)">
          <rect
            x="118"
            y="42"
            width="144"
            height="268"
            rx="26"
            fill="url(#phoneBody)"
          />
          <rect
            x="127"
            y="52"
            width="126"
            height="248"
            rx="19"
            fill="url(#screenGrad)"
          />
          {/* Speaker notch */}
          <rect x="169" y="60" width="42" height="6" rx="3" fill="#CBD5E1" />

          {/* Screen UI header */}
          <rect
            x="141"
            y="82"
            width="98"
            height="74"
            rx="14"
            fill="url(#blueCard)"
          />
          {/* User avatar on screen */}
          <circle cx="190" cy="110" r="14" fill="#FFFFFF" opacity="0.95" />
          <circle cx="190" cy="106" r="5" fill="#2563EB" />
          <path
            d="M180 119C182.2 114.8 185.8 113 190 113C194.2 113 197.8 114.8 200 119"
            stroke="#2563EB"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect
            x="166"
            y="134"
            width="48"
            height="7"
            rx="3.5"
            fill="#93C5FD"
            opacity="0.9"
          />

          {/* Screen input bars */}
          <rect
            x="141"
            y="172"
            width="98"
            height="24"
            rx="12"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.4"
          />
          <circle cx="155" cy="184" r="4" fill="#3B82F6" />
          <rect x="165" y="181" width="52" height="6" rx="3" fill="#CBD5E1" />

          <rect
            x="141"
            y="206"
            width="98"
            height="24"
            rx="12"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.4"
          />
          <circle cx="155" cy="218" r="3" fill="#64748B" />
          <circle cx="164" cy="218" r="3" fill="#64748B" />
          <circle cx="173" cy="218" r="3" fill="#64748B" />
          <circle cx="182" cy="218" r="3" fill="#64748B" />
          <circle cx="191" cy="218" r="3" fill="#64748B" />

          {/* Screen green button */}
          <rect
            x="151"
            y="246"
            width="78"
            height="26"
            rx="13"
            fill="#22C55E"
          />
          <rect
            x="171"
            y="256"
            width="38"
            height="6"
            rx="3"
            fill="#FFFFFF"
            opacity="0.95"
          />
        </g>

        {/* Floating verification badge */}
        <g className="admin-login-float-badge">
          <circle cx="106" cy="133" r="24" fill="url(#greenBadge)" />
          <path
            d="M96.5 133.5L103 140L116 126.5"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Padlock (Gembok) */}
        <g className="admin-login-float-lock" filter="url(#softShadow)">
          {/* Shackle */}
          <path
            d="M259 184V152C259 135.431 272.431 122 289 122C305.569 122 319 135.431 319 152V184"
            stroke="url(#shackleGrad)"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M259 184V152C259 135.431 272.431 122 289 122C305.569 122 319 135.431 319 152V184"
            stroke="#DBEAFE"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Padlock body */}
          <rect
            x="234"
            y="176"
            width="110"
            height="108"
            rx="22"
            fill="url(#lockBody)"
          />
          <rect
            x="240"
            y="182"
            width="98"
            height="96"
            rx="17"
            stroke="#60A5FA"
            strokeOpacity="0.45"
            strokeWidth="2"
          />
          {/* Keyhole */}
          <circle cx="289" cy="222" r="12" fill="#FFFFFF" />
          <path
            d="M284.5 228L282.5 251H295.5L293.5 228H284.5Z"
            fill="#FFFFFF"
          />
          {/* Highlight */}
          <path
            d="M250 198C250 193.582 253.582 190 258 190H278"
            stroke="#FFFFFF"
            strokeOpacity="0.35"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  )
}

export default function AdminLoginPage() {
  const { isAuthenticated, loading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [errorCount, setErrorCount] = useState(0)

  const redirectTarget =
    typeof location.state?.from === 'string' &&
    location.state.from.startsWith('/gallery')
      ? location.state.from
      : '/gallery'

  useEffect(() => {
    document.title = 'Admin Login | MY GALERY'
    window.scrollTo(0, 0)
  }, [])

  if (!loading && isAuthenticated) {
    return <Navigate to={redirectTarget} replace />
  }

  const handleSubmit = async event => {
    event.preventDefault()
    if (submitting) return

    setErrorMessage('')
    setSubmitting(true)

    try {
      const result = await login(username, password)
      if (!result.ok) {
        setErrorMessage(result.error || 'Username atau password tidak valid.')
        setErrorCount(count => count + 1)
        return
      }
      navigate(redirectTarget, { replace: true })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-split" aria-label="Halaman Login Admin">
        {/* Bagian kiri putih dengan ilustrasi HP dan gembok */}
        <div className="admin-login-left">
          <div className="admin-login-left-top">
            <Link
              className="admin-login-home-link"
              to="/"
              state={{ scrollTo: 'About' }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Kembali ke Portofolio
            </Link>
          </div>

          <div className="admin-login-visual-wrap">
            <PhoneLockIllustration />
            <div className="admin-login-security-pill">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Akses Terproteksi — MY GALERY</span>
            </div>
          </div>
        </div>

        {/* Bagian kanan berwarna biru cerah */}
        <div className="admin-login-right">
          <span
            className="admin-login-blob admin-login-blob--1"
            aria-hidden="true"
          />
          <span
            className="admin-login-blob admin-login-blob--2"
            aria-hidden="true"
          />

          <div className="admin-login-card">
            <header className="admin-login-header">
              <h1 className="admin-login-welcome">WELCOME</h1>
              <p className="admin-login-subtitle">
                Jika Ingin Masuk Untuk Melihat my Galery Harap Chat Admin
                Terlebih Dahulu
              </p>
              <a
                className="admin-login-whatsapp"
                href={ADMIN_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat Admin via WhatsApp di nomor 0815-4115-1157"
              >
                <FaWhatsapp
                  className="admin-login-whatsapp-icon"
                  aria-hidden="true"
                />
                <span>Chat Admin via WhatsApp</span>
              </a>
            </header>

            <form
              className="admin-login-form"
              onSubmit={handleSubmit}
              noValidate
            >
              <div className="admin-login-field admin-login-stagger-1">
                <label className="sr-only" htmlFor="admin-username">
                  Username
                </label>
                <div className="admin-input-wrap">
                  <span className="admin-input-icon" aria-hidden="true">
                    <User size={18} />
                  </span>
                  <input
                    id="admin-username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    placeholder="Username"
                    value={username}
                    onChange={event => {
                      setUsername(event.target.value)
                      if (errorMessage) setErrorMessage('')
                    }}
                    disabled={submitting}
                    required
                  />
                </div>
              </div>

              <div className="admin-login-field admin-login-stagger-2">
                <label className="sr-only" htmlFor="admin-password">
                  Password
                </label>
                <div className="admin-input-wrap">
                  <span className="admin-input-icon" aria-hidden="true">
                    <Lock size={18} />
                  </span>
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Password"
                    value={password}
                    onChange={event => {
                      setPassword(event.target.value)
                      if (errorMessage) setErrorMessage('')
                    }}
                    disabled={submitting}
                    required
                  />
                  <button
                    type="button"
                    className="admin-password-toggle"
                    onClick={() => setShowPassword(visible => !visible)}
                    aria-label={
                      showPassword
                        ? 'Sembunyikan password'
                        : 'Tampilkan password'
                    }
                    aria-pressed={showPassword}
                    disabled={submitting}
                  >
                    {showPassword ? (
                      <EyeOff size={18} aria-hidden="true" />
                    ) : (
                      <Eye size={18} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {errorMessage ? (
                <div
                  key={errorCount}
                  className="admin-login-error"
                  role="alert"
                  aria-live="assertive"
                >
                  <AlertCircle
                    size={18}
                    className="admin-login-error-icon"
                    aria-hidden="true"
                  />
                  <span>{errorMessage}</span>
                </div>
              ) : null}

              <div className="admin-login-actions admin-login-stagger-3">
                <button
                  type="submit"
                  className="admin-login-submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2
                        size={18}
                        className="admin-login-spin"
                        aria-hidden="true"
                      />
                      MEMVERIFIKASI...
                    </>
                  ) : (
                    'SUBMIT'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  )
}
