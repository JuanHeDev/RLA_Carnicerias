const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Envía un formulario público a la Edge Function, que verifica Turnstile antes de guardar.
// Lanza error si falla para que el formulario muestre el mensaje correspondiente.
export async function enviarFormulario(tabla: string, datos: Record<string, unknown>, token: string): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/enviar-formulario`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ tabla, datos, token }),
  })
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`)
}

// Lee filas con el token del usuario; la RLS decide qué filas ve (solo administradores).
export async function selectRows<T>(table: string, query: string, token: string): Promise<T[]> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`No se pudieron cargar los datos (${res.status}).`)
  return res.json()
}

export async function callRpc<T>(fn: string, token: string): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: '{}',
  })
  if (!res.ok) throw new Error(`No se pudo verificar tu acceso (${res.status}).`)
  return res.json()
}
