import crypto from 'node:crypto'

const SESSION_COOKIE_NAME = 'uzi_admin_session'
const SESSION_TTL_SECONDS = 60 * 60 * 12 // 12 hours
const MAX_BODY_BYTES = 4096
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000
const RATE_LIMIT_MAX_ATTEMPTS = 10

const failedAttemptsByIp = new Map()

function readConfig(envSource = process.env) {
  const username = String(envSource.ADMIN_USERNAME ?? 'uzi').trim()
  const rawHashes = String(envSource.ADMIN_PASSWORD_HASHES ?? '').trim()
  const sessionSecret = String(envSource.ADMIN_SESSION_SECRET ?? '').trim()

  const passwordHashes = rawHashes
    .split(',')
    .map(entry => entry.trim())
    .filter(Boolean)
    .map(entry => {
      const [salt, hash] = entry.split(':')
      if (!salt || !hash || !/^[0-9a-f]+$/i.test(hash)) return null
      return { salt, hashBuffer: Buffer.from(hash, 'hex') }
    })
    .filter(Boolean)

  return {
    username,
    passwordHashes,
    sessionSecret,
    configured: Boolean(
      username && passwordHashes.length > 0 && sessionSecret.length >= 32,
    ),
  }
}

function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || 'unknown'
}

function isRateLimited(ip) {
  const now = Date.now()
  const record = failedAttemptsByIp.get(ip)
  if (!record) return false
  if (now > record.resetAt) {
    failedAttemptsByIp.delete(ip)
    return false
  }
  return record.count >= RATE_LIMIT_MAX_ATTEMPTS
}

function recordFailedAttempt(ip) {
  const now = Date.now()
  const record = failedAttemptsByIp.get(ip)
  if (!record || now > record.resetAt) {
    failedAttemptsByIp.set(ip, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    })
    return
  }
  record.count += 1
}

function clearFailedAttempts(ip) {
  failedAttemptsByIp.delete(ip)
}

function parseCookies(cookieHeader) {
  const cookies = {}
  if (typeof cookieHeader !== 'string' || !cookieHeader) return cookies

  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=')
    if (eqIndex <= 0) continue
    const key = part.slice(0, eqIndex).trim()
    const value = part.slice(eqIndex + 1).trim()
    try {
      cookies[key] = decodeURIComponent(value)
    } catch {
      cookies[key] = value
    }
  }
  return cookies
}

function isHttpsRequest(req) {
  const proto = req.headers?.['x-forwarded-proto']
  if (typeof proto === 'string') {
    return proto.split(',')[0].trim().toLowerCase() === 'https'
  }
  return Boolean(req.socket?.encrypted)
}

function buildSessionCookie(token, maxAge, secure) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ]
  if (secure) parts.push('Secure')
  return parts.join('; ')
}

function signToken(username, secret) {
  const nowSec = Math.floor(Date.now() / 1000)
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      iat: nowSec,
      exp: nowSec + SESSION_TTL_SECONDS,
    }),
    'utf8',
  ).toString('base64url')

  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url')

  return `${payload}.${sig}`
}

function verifyToken(token, expectedUsername, secret) {
  if (typeof token !== 'string' || !token.includes('.')) return null
  const [payload, providedSig] = token.split('.')
  if (!payload || !providedSig) return null

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url')

  const providedBuf = Buffer.from(providedSig, 'utf8')
  const expectedBuf = Buffer.from(expectedSig, 'utf8')
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    )
    const nowSec = Math.floor(Date.now() / 1000)
    if (
      !decoded ||
      decoded.sub !== expectedUsername ||
      typeof decoded.exp !== 'number' ||
      decoded.exp <= nowSec
    ) {
      return null
    }
    return decoded
  } catch {
    return null
  }
}

function verifyPasswordAgainstHashes(password, passwordHashes) {
  let matched = false
  for (const entry of passwordHashes) {
    const derived = crypto.scryptSync(
      password,
      entry.salt,
      entry.hashBuffer.length,
    )
    if (
      derived.length === entry.hashBuffer.length &&
      crypto.timingSafeEqual(derived, entry.hashBuffer)
    ) {
      matched = true
    }
  }
  return matched
}

function constantTimeEqualsText(a, b) {
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA)
    return false
  }
  return crypto.timingSafeEqual(bufA, bufB)
}

function sendJson(res, statusCode, data, extraHeaders = {}) {
  const body = JSON.stringify(data)
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value)
  }
  res.end(body)
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}')
  }

  return new Promise((resolve, reject) => {
    const chunks = []
    let totalBytes = 0

    req.on('data', chunk => {
      totalBytes += chunk.length
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8')
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        reject(new Error('INVALID_JSON'))
      }
    })

    req.on('error', reject)
  })
}

export async function handleAdminLogin(req, res, envSource = process.env) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' })
    return
  }

  const config = readConfig(envSource)
  if (!config.configured) {
    sendJson(res, 503, {
      ok: false,
      error:
        'Backend autentikasi admin belum dikonfigurasi. Periksa environment variable server.',
    })
    return
  }

  const ip = getClientIp(req)
  if (isRateLimited(ip)) {
    sendJson(res, 429, {
      ok: false,
      error: 'Terlalu banyak percobaan gagal. Coba lagi dalam beberapa menit.',
    })
    return
  }

  let body
  try {
    body = await readJsonBody(req)
  } catch (error) {
    const status = error.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400
    sendJson(res, status, { ok: false, error: 'Permintaan login tidak valid.' })
    return
  }

  const username = String(body?.username ?? '').trim()
  const password = String(body?.password ?? '')

  if (!username || !password) {
    sendJson(res, 400, {
      ok: false,
      error: 'Username dan password wajib diisi.',
    })
    return
  }

  const usernameMatches = constantTimeEqualsText(username, config.username)
  const passwordMatches = verifyPasswordAgainstHashes(
    password,
    config.passwordHashes,
  )

  if (!usernameMatches || !passwordMatches) {
    recordFailedAttempt(ip)
    sendJson(res, 401, {
      ok: false,
      error: 'Username atau password salah. Silakan periksa kembali.',
    })
    return
  }

  clearFailedAttempts(ip)
  const token = signToken(config.username, config.sessionSecret)
  const cookie = buildSessionCookie(
    token,
    SESSION_TTL_SECONDS,
    isHttpsRequest(req),
  )

  sendJson(
    res,
    200,
    {
      ok: true,
      user: { username: config.username },
    },
    { 'Set-Cookie': cookie },
  )
}

export function handleAdminSession(req, res, envSource = process.env) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { authenticated: false, error: 'Method not allowed' })
    return
  }

  const config = readConfig(envSource)
  if (!config.configured) {
    sendJson(res, 503, {
      authenticated: false,
      configured: false,
      error: 'Backend autentikasi belum dikonfigurasi.',
    })
    return
  }

  const cookies = parseCookies(req.headers?.cookie)
  const token = cookies[SESSION_COOKIE_NAME]
  const verified = verifyToken(token, config.username, config.sessionSecret)

  if (!verified) {
    sendJson(res, 401, { authenticated: false, configured: true })
    return
  }

  sendJson(res, 200, {
    authenticated: true,
    configured: true,
    user: { username: verified.sub },
  })
}

export function handleAdminLogout(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' })
    return
  }

  const cookie = buildSessionCookie('', 0, isHttpsRequest(req))
  sendJson(res, 200, { ok: true }, { 'Set-Cookie': cookie })
}
