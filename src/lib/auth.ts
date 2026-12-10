// Inicio de sesión con Supabase Auth por la API REST (sin SDK).
// Las cuentas las crea el administrador desde el dashboard de Supabase.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const SESSION_KEY = 'rla-session'

export interface Session {
  access_token: string
  refresh_token: string
  expires_at: number
  user: { id: string; email: string }
}

const MENSAJES: Record<string, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  email_not_confirmed: 'Tu cuenta aún no está activa. Pide al administrador que la revise.',
  over_request_rate_limit: 'Demasiados intentos. Espera un momento.',
}

async function authRequest(path: string, body?: unknown, token?: string, method = 'POST'): Promise<any> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1${path}`, {
    method,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token ?? SUPABASE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(MENSAJES[data.error_code] ?? 'No se pudo completar la operación. Intenta de nuevo.')
  }
  return data
}

function toSession(data: any): Session {
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: data.expires_at,
    user: { id: data.user.id, email: data.user.email },
  }
}

function saveSession(s: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(s))
}

async function refresh(s: Session): Promise<Session> {
  const next = toSession(await authRequest('/token?grant_type=refresh_token', { refresh_token: s.refresh_token }))
  saveSession(next)
  return next
}

// Devuelve la sesión guardada, renovándola si el token ya venció.
export async function getSession(): Promise<Session | null> {
  const raw = localStorage.getItem(SESSION_KEY)
  if (!raw) return null
  const s = JSON.parse(raw) as Session
  if (s.expires_at * 1000 > Date.now()) return s
  try {
    return await refresh(s)
  } catch {
    localStorage.removeItem(SESSION_KEY)
    return null
  }
}

export async function signIn(email: string, password: string): Promise<Session> {
  const s = toSession(await authRequest('/token?grant_type=password', { email, password }))
  saveSession(s)
  return s
}

export async function signOut(): Promise<void> {
  const s = await getSession()
  if (s) await authRequest('/logout', undefined, s.access_token).catch(() => {})
  localStorage.removeItem(SESSION_KEY)
}
