import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

const AuthContext = createContext(null)

async function fetchAuthJson(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  let payload = {}
  try {
    payload = await response.json()
  } catch {
    payload = {}
  }

  return { response, payload }
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const verifySession = useCallback(async () => {
    try {
      const { response, payload } = await fetchAuthJson('/api/auth/session', {
        method: 'GET',
      })

      if (response.ok && payload?.authenticated && payload?.user) {
        setUser(payload.user)
        return payload.user
      }

      setUser(null)
      return null
    } catch {
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    const initSession = async () => {
      try {
        const { response, payload } = await fetchAuthJson('/api/auth/session', {
          method: 'GET',
        })
        if (!active) return
        if (response.ok && payload?.authenticated && payload?.user) {
          setUser(payload.user)
        } else {
          setUser(null)
        }
      } catch {
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    initSession()

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (username, password) => {
    const cleanUsername = String(username ?? '').trim()
    const rawPassword = String(password ?? '')

    if (!cleanUsername || !rawPassword) {
      return {
        ok: false,
        error: 'Username dan password wajib diisi.',
      }
    }

    try {
      const { response, payload } = await fetchAuthJson('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          username: cleanUsername,
          password: rawPassword,
        }),
      })

      if (!response.ok || !payload?.ok || !payload?.user) {
        return {
          ok: false,
          error:
            payload?.error ||
            'Username atau password salah. Silakan periksa kembali.',
        }
      }

      setUser(payload.user)
      return { ok: true, user: payload.user }
    } catch {
      return {
        ok: false,
        error: 'Tidak dapat terhubung ke server autentikasi. Coba lagi.',
      }
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await fetchAuthJson('/api/auth/logout', {
        method: 'POST',
        body: JSON.stringify({}),
      })
    } finally {
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      verifySession,
    }),
    [user, loading, login, logout, verifySession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
