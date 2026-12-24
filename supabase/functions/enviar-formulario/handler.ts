// Verifica Turnstile y solo entonces guarda el formulario con la clave de servicio.
// Esa clave se salta la RLS: por eso aquí se limitan tablas y columnas.
const COLUMNAS: Record<string, string[]> = {
  pedidos: ['empresa', 'telefono', 'tipo_entrega', 'direccion', 'sucursal', 'productos', 'fecha_entrega', 'ventana_horaria', 'metodo_pago', 'observaciones'],
  encuestas: ['q1_rating', 'sucursal', 'q2_quality', 'q3_nps', 'q4_improvement', 'q5_contact'],
  quejas: ['tipo', 'sucursal', 'pedido_id', 'detalle'],
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

type Env = { secreto?: string; url: string; clave: string }

export async function handler(req: Request, env: Env, fetchFn: typeof fetch = fetch): Promise<Response> {
  const responder = (status: number, error?: string) =>
    new Response(JSON.stringify(error ? { error } : { ok: true }), {
      status,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    })

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  if (req.method !== 'POST') return responder(405, 'metodo')

  const texto = await req.text()
  if (texto.length > 40000) return responder(413, 'tamano')
  let cuerpo: any
  try {
    cuerpo = JSON.parse(texto)
  } catch {
    return responder(400, 'json')
  }
  const { tabla, datos, token } = cuerpo ?? {}
  if (!Object.hasOwn(COLUMNAS, tabla) || typeof datos !== 'object' || !datos) return responder(400, 'datos')
  if (typeof token !== 'string' || !token || token.length > 2048) return responder(403, 'captcha')
  if (!env.secreto) {
    console.error('Falta el secreto TURNSTILE_SECRET_KEY')
    return responder(500, 'sin-secreto')
  }

  const form = new URLSearchParams({ secret: env.secreto, response: token })
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim()
  if (ip) form.set('remoteip', ip)
  const verificacion = await (
    await fetchFn('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })
  ).json()
  if (!verificacion.success) {
    const codigos: string[] = verificacion['error-codes'] ?? []
    console.error('Turnstile rechazó:', codigos.join(','))
    return codigos.includes('invalid-input-secret') ? responder(500, 'secreto-invalido') : responder(403, 'captcha')
  }

  // Antes lo exigía la política RLS
  if (tabla === 'pedidos') {
    const dia = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10)
    const fecha = String(datos.fecha_entrega)
    if (!(fecha >= dia(-1) && fecha <= dia(365))) return responder(400, 'fecha')
  }

  const fila = Object.fromEntries(COLUMNAS[tabla].filter((c) => datos[c] !== undefined).map((c) => [c, datos[c]]))
  const res = await fetchFn(`${env.url}/rest/v1/${tabla}`, {
    method: 'POST',
    headers: {
      apikey: env.clave,
      Authorization: `Bearer ${env.clave}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(fila),
  })
  if (!res.ok) {
    console.error(`Insert ${tabla} ${res.status}: ${await res.text()}`)
    return responder(400, 'guardar')
  }
  return responder(200)
}
