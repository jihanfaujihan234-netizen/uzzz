import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import {
  handleAdminLogin,
  handleAdminLogout,
  handleAdminSession,
} from './server/adminAuth.js'

function adminAuthPlugin(env) {
  const attachMiddleware = middlewares => {
    middlewares.use((req, res, next) => {
      const path = (req.url || '').split('?')[0]
      if (path === '/api/auth/login') {
        handleAdminLogin(req, res, env).catch(next)
        return
      }
      if (path === '/api/auth/session') {
        handleAdminSession(req, res, env)
        return
      }
      if (path === '/api/auth/logout') {
        handleAdminLogout(req, res)
        return
      }
      next()
    })
  }

  return {
    name: 'uzi-admin-auth-api',
    configureServer(server) {
      attachMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss(), adminAuthPlugin(env)],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined
            if (
              /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(
                id,
              )
            ) {
              return 'react'
            }
            if (/[\\/]node_modules[\\/](gsap|lenis)[\\/]/.test(id)) {
              return 'motion'
            }
            return undefined
          },
        },
      },
    },
  }
})
