// node --test supabase/functions/enviar-formulario/handler.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handler } from './handler.ts'

const env = { secreto: 's', url: 'http://db', clave: 'k' }
const req = (cuerpo: unknown) => new Request('http://f', { method: 'POST', body: JSON.stringify(cuerpo) })
function falso(success: boolean) {
  const inserts: any[] = []
  const f = (async (url: string, init: any) => {
    if (url.includes('siteverify')) return Response.json({ success })
    inserts.push(JSON.parse(init.body))
    return new Response(null, { status: 201 })
  }) as typeof fetch
  return { f, inserts }
}
const queja = { tipo: 'otro', sucursal: 'hidalgo', detalle: 'x' }

test('sin captcha válido no guarda', async () => {
  const { f, inserts } = falso(false)
  assert.equal((await handler(req({ tabla: 'quejas', datos: queja, token: 't' }), env, f)).status, 403)
  assert.equal((await handler(req({ tabla: 'quejas', datos: queja }), env, f)).status, 403)
  assert.equal(inserts.length, 0)
})

test('guarda solo las columnas permitidas', async () => {
  const { f, inserts } = falso(true)
  const datos = { ...queja, id: '1', created_at: '2000-01-01' }
  assert.equal((await handler(req({ tabla: 'quejas', datos, token: 't' }), env, f)).status, 200)
  assert.deepEqual(inserts, [queja])
})

test('rechaza otras tablas y fechas fuera de rango', async () => {
  const { f, inserts } = falso(true)
  for (const tabla of ['admins', 'toString']) {
    assert.equal((await handler(req({ tabla, datos: {}, token: 't' }), env, f)).status, 400)
  }
  const pedido = { tabla: 'pedidos', datos: { fecha_entrega: '2000-01-01' }, token: 't' }
  assert.equal((await handler(req(pedido), env, f)).status, 400)
  assert.equal(inserts.length, 0)
})
