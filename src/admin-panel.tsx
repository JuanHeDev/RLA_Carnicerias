import { useEffect, useMemo, useState } from 'preact/hooks'
import type { ComponentChildren } from 'preact'
import { FaArrowLeft, FaBell, FaMagnifyingGlass, FaReceipt, FaRotate, FaStar, FaTriangleExclamation, FaClipboardList, FaTruck, FaStore, FaXmark } from 'react-icons/fa6'
import { getSession } from './lib/auth.ts'
import { callRpc, selectRows } from './lib/supabase.ts'
import './admin.css'

export type Vista = 'pedidos' | 'quejas' | 'encuestas'

type Pedido = {
  id: string
  created_at: string
  sucursal: string | null
  empresa: string
  telefono: string
  tipo_entrega: 'entrega' | 'recoleccion'
  direccion: string | null
  productos: { corte: string; presentacion: string; cantidad: string; unidad: string }[]
  fecha_entrega: string
  ventana_horaria: string
  metodo_pago: string
  observaciones: string | null
}
type Encuesta = {
  id: string
  created_at: string
  sucursal: string | null
  q1_rating: number
  q2_quality: string[]
  q3_nps: number
  q4_improvement: string | null
  q5_contact: string | null
}
type Queja = { id: string; created_at: string; sucursal: string | null; tipo: string; pedido_id: string | null; detalle: string }

const SUCURSAL_NOMBRES: Record<string, string> = { hidalgo: 'Hidalgo', pino_suarez: 'Pino Suárez', boulevard: 'Boulevard' }
const celdaSucursal = (s: string | null) =>
  s ? SUCURSAL_NOMBRES[s] ?? s : <span className="admin-muted">—</span>


const RATINGS = ['Mala', 'Regular', 'Buena', 'Excelente']
const EMOJIS = ['😡', '😐', '🙂', '😍']
const NPS = ['Nada probable', 'Poco probable', 'Neutral', 'Probable', 'Muy probable']
const MOTIVOS: Record<string, string> = {
  calidad: 'Calidad del producto',
  entrega: 'Entrega / demora',
  facturacion: 'Cobro o facturación',
  atencion: 'Atención del personal',
  otro: 'Otro',
}
const UNIDADES: Record<string, string> = { kg: 'kg', g: 'g', pza: 'pza', caja: 'caja' }
const CONSULTAS: Record<Vista, string> = {
  pedidos: 'select=*&order=created_at.desc&limit=500',
  quejas: 'select=*&order=created_at.desc&limit=500',
  encuestas: 'select=*&order=created_at.desc&limit=500',
}

const TITULOS: Record<Vista, string> = {
  pedidos: 'Pedidos mayoristas',
  quejas: 'Reporte de quejas',
  encuestas: 'Encuestas de satisfacción',
}

const fmtFecha = (iso: string) =>
  new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })
// Las fechas "día" llegan como YYYY-MM-DD: se parsean en hora local para no correrlas un día.
const fmtDia = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('es-MX', { dateStyle: 'medium' })
const capitalizar = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '—')
const hace7Dias = () => Date.now() - 7 * 24 * 60 * 60 * 1000

async function tokenVigente(): Promise<string> {
  const s = await getSession()
  if (!s) throw new Error('Tu sesión expiró. Vuelve a iniciar sesión.')
  return s.access_token
}

// Avisa de los pedidos nuevos mientras el panel está abierto. Consulta cada 30 s
// los pedidos creados desde el último aviso; la RLS limita a cada cuenta a sus pedidos.
const INTERVALO_AVISOS_MS = 30_000

type PedidoAviso = { id: string; empresa: string; sucursal: string | null; created_at: string }

export function AvisosPedidos() {
  const [avisos, setAvisos] = useState<PedidoAviso[]>([])
  const [permiso, setPermiso] = useState<string>(() =>
    'Notification' in window ? Notification.permission : 'unsupported',
  )

  useEffect(() => {
    // Solo cuentan los pedidos que llegan a partir de que se abre el panel
    let desde = new Date().toISOString()
    const revisar = async () => {
      try {
        const t = await tokenVigente()
        const nuevos = await selectRows<PedidoAviso>(
          'pedidos',
          `select=id,empresa,sucursal,created_at&created_at=gt.${encodeURIComponent(desde)}&order=created_at.asc`,
          t,
        )
        if (nuevos.length === 0) return
        desde = nuevos[nuevos.length - 1].created_at
        setAvisos((prev) => [...[...nuevos].reverse(), ...prev].slice(0, 5))
        if ('Notification' in window && Notification.permission === 'granted') {
          for (const n of nuevos) {
            const sucursal = n.sucursal ? ` · ${SUCURSAL_NOMBRES[n.sucursal] ?? n.sucursal}` : ''
            new Notification('Nuevo pedido', { body: `${n.empresa}${sucursal}`, tag: n.id })
          }
        }
      } catch {
        // Si falla, se vuelve a intentar en el siguiente ciclo
      }
    }
    const id = setInterval(revisar, INTERVALO_AVISOS_MS)
    return () => clearInterval(id)
  }, [])

  const activarEscritorio = () => {
    Notification.requestPermission().then(setPermiso)
  }

  if (avisos.length === 0 && permiso !== 'default') return null

  return (
    <div className="admin-avisos" role="status" aria-live="polite">
      {permiso === 'default' && (
        <button type="button" className="admin-avisos-activar" onClick={activarEscritorio}>
          <FaBell size={14} /> Activar avisos de escritorio
        </button>
      )}
      {avisos.map((a) => (
        <div key={a.id} className="admin-aviso">
          <FaBell size={16} aria-hidden="true" />
          <span>
            <strong>Nuevo pedido</strong> de {a.empresa}
            {a.sucursal && <small> · {SUCURSAL_NOMBRES[a.sucursal] ?? a.sucursal}</small>}
          </span>
          <button
            type="button"
            className="admin-aviso-cerrar"
            aria-label="Cerrar aviso"
            onClick={() => setAvisos((prev) => prev.filter((x) => x.id !== a.id))}
          >
            <FaXmark size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}

// Administradores y sucursales ven los tres accesos; el alcance de los datos lo define la base de datos.
type Rol = { admin: boolean; sucursal: string | null }

export function AdminMenu({ onSelect }: { onSelect: (v: Vista) => void }) {
  const [rol, setRol] = useState<Rol | null>(null)

  useEffect(() => {
    tokenVigente()
      .then((t) => callRpc<Rol>('mi_rol', t))
      .then(setRol)
      .catch(() => setRol({ admin: false, sucursal: null }))
  }, [])

  if (rol === null) return <Cargando texto="Verificando permisos…" />
  if (!rol.admin && !rol.sucursal) return <p className="pedido-error">Tu cuenta no tiene acceso a la administración.</p>

  const todas: { vista: Vista; icono: ComponentChildren; texto: string }[] = [
    { vista: 'pedidos', icono: <FaReceipt size={26} />, texto: 'Revisa los pedidos mayoristas' },
    { vista: 'encuestas', icono: <FaClipboardList size={26} />, texto: 'Opiniones de tus clientes' },
    { vista: 'quejas', icono: <FaTriangleExclamation size={26} />, texto: 'Incidencias reportadas' },
  ]
  // Las sucursales ven las tres tarjetas; la base de datos limita cada lista a su sucursal.
  const opciones = todas

  return (
    <div className="admin-menu">
      {opciones.map((o) => (
        <button key={o.vista} type="button" className="admin-menu-card" onClick={() => onSelect(o.vista)}>
          <span className="admin-menu-icon">{o.icono}</span>
          <strong>{TITULOS[o.vista]}</strong>
          <span>{o.texto}</span>
        </button>
      ))}
    </div>
  )
}

const POR_PAGINA = 10

// Spinner con altura fija: la página no se comprime mientras carga.
function Cargando({ texto }: { texto: string }) {
  return (
    <div className="admin-loading" role="status" aria-live="polite">
      <span className="admin-spinner" aria-hidden="true" />
      <span>{texto}</span>
    </div>
  )
}

// Fecha local YYYY-MM-DD de una marca de tiempo (para comparar con los inputs de fecha).
const diaLocal = (iso: string) => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Vista de una tabla: filtros, búsqueda, listado paginado.
export function AdminView({ vista, onBack }: { vista: Vista; onBack: () => void }) {
  const [rows, setRows] = useState<unknown[] | null>(null)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [dia, setDia] = useState('')
  const [nombre, setNombre] = useState('')
  const [pagina, setPagina] = useState(1)

  // Al cambiar cualquier filtro o de vista, volver a la primera página.
  useEffect(() => setPagina(1), [busqueda, desde, hasta, dia, nombre, vista])

  const cargar = () => {
    setError('')
    setRows(null)
    tokenVigente()
      .then((t) => selectRows<unknown>(vista, CONSULTAS[vista], t))
      .then(setRows)
      .catch((e: Error) => setError(e.message))
  }

  useEffect(cargar, [vista])

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    const cliente = nombre.trim().toLowerCase()
    return (rows ?? []).filter((r) => {
      const dRow = diaLocal((r as { created_at: string }).created_at)
      if (dia && dRow !== dia) return false
      if (desde && dRow < desde) return false
      if (hasta && dRow > hasta) return false
      // Solo los pedidos tienen nombre de cliente (empresa)
      if (cliente && vista === 'pedidos' && !(r as Pedido).empresa.toLowerCase().includes(cliente)) return false
      return !q ||
        Object.values(r as object)
          .map((v) => (typeof v === 'object' ? JSON.stringify(v) : String(v ?? '')))
          .join(' ')
          .toLowerCase()
          .includes(q)
    })
  }, [rows, busqueda, desde, hasta, dia, nombre, vista])

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA))
  const paginaActual = Math.min(pagina, totalPaginas)
  const visibles = filtradas.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA)
  const hayFiltros = !!(busqueda || desde || hasta || dia || nombre)
  const limpiarFiltros = () => {
    setBusqueda('')
    setDesde('')
    setHasta('')
    setDia('')
    setNombre('')
  }

  return (
    <div className="admin">
      <div className="admin-head">
        <button type="button" className="btn-secondary" onClick={onBack}>
          <FaArrowLeft size={16} /> Menú
        </button>
        <div>
          <h2>{TITULOS[vista]}</h2>
          <p className="admin-muted">
            {rows ? `${rows.length} registro${rows.length === 1 ? '' : 's'}` : 'Cargando…'}
          </p>
        </div>
        <button type="button" className="admin-refresh" onClick={cargar} aria-label="Actualizar">
          <FaRotate size={16} /> Actualizar
        </button>
      </div>

      {error && <p className="pedido-error" role="alert">{error}</p>}
      {!rows && !error && <Cargando texto="Cargando registros…" />}

      {rows && (
        <>
          {vista === 'pedidos' && <PedidosKpis rows={rows as Pedido[]} />}
          {vista === 'encuestas' && <EncuestasKpis rows={rows as Encuesta[]} />}
          {vista === 'quejas' && <QuejasKpis rows={rows as Queja[]} />}

          <div className="admin-toolbar">
            <label className="admin-search">
              <FaMagnifyingGlass size={14} />
              <input
                type="search"
                placeholder="Buscar en estos registros…"
                value={busqueda}
                onInput={(e) => setBusqueda((e.currentTarget as HTMLInputElement).value)}
              />
            </label>
            <div className="admin-filtros">
              <label>
                <span>Fecha específica</span>
                <input type="date" value={dia} onInput={(e) => setDia((e.currentTarget as HTMLInputElement).value)} />
              </label>
              <label>
                <span>Desde</span>
                <input type="date" value={desde} max={hasta || undefined} onInput={(e) => setDesde((e.currentTarget as HTMLInputElement).value)} />
              </label>
              <label>
                <span>Hasta</span>
                <input type="date" value={hasta} min={desde || undefined} onInput={(e) => setHasta((e.currentTarget as HTMLInputElement).value)} />
              </label>
              {vista === 'pedidos' && (
                <label>
                  <span>Nombre del cliente</span>
                  <input
                    type="search"
                    placeholder="Ej. Restaurante"
                    value={nombre}
                    onInput={(e) => setNombre((e.currentTarget as HTMLInputElement).value)}
                  />
                </label>
              )}
              {hayFiltros && (
                <button type="button" className="btn-secondary admin-limpiar" onClick={limpiarFiltros}>
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>

          {filtradas.length === 0 ? (
            <div className="admin-empty">
              <FaStar size={28} />
              <p>{rows.length === 0 ? 'Todavía no hay registros.' : 'Ningún registro coincide con los filtros.'}</p>
            </div>
          ) : (
            <>
              <div className="admin-table-wrap">
                {vista === 'pedidos' && <PedidosTabla rows={visibles as Pedido[]} />}
                {vista === 'encuestas' && <EncuestasTabla rows={visibles as Encuesta[]} />}
                {vista === 'quejas' && <QuejasTabla rows={visibles as Queja[]} />}
              </div>
              <nav className="admin-pager" aria-label="Paginación">
                <span className="admin-muted">
                  {(paginaActual - 1) * POR_PAGINA + 1}–{Math.min(paginaActual * POR_PAGINA, filtradas.length)} de {filtradas.length}
                </span>
                <div className="admin-pager-botones">
                  <button type="button" className="btn-secondary" onClick={() => setPagina(paginaActual - 1)} disabled={paginaActual <= 1}>
                    Anterior
                  </button>
                  <span>Página {paginaActual} de {totalPaginas}</span>
                  <button type="button" className="btn-secondary" onClick={() => setPagina(paginaActual + 1)} disabled={paginaActual >= totalPaginas}>
                    Siguiente
                  </button>
                </div>
              </nav>
            </>
          )}
        </>
      )}
    </div>
  )
}

function Kpi({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="kpi">
      <span className="kpi-label">{label}</span>
      <strong className="kpi-value">{value}</strong>
      {hint && <span className="kpi-hint">{hint}</span>}
    </div>
  )
}

function PedidosKpis({ rows }: { rows: Pedido[] }) {
  const semana = rows.filter((r) => new Date(r.created_at).getTime() > hace7Dias()).length
  const domicilio = rows.filter((r) => r.tipo_entrega === 'entrega').length
  const pct = rows.length ? Math.round((domicilio / rows.length) * 100) : 0
  return (
    <div className="admin-kpis">
      <Kpi label="Pedidos totales" value={rows.length} />
      <Kpi label="Últimos 7 días" value={semana} />
      <Kpi label="A domicilio" value={`${pct}%`} hint={`${domicilio} de ${rows.length}`} />
    </div>
  )
}

function QuejasKpis({ rows }: { rows: Queja[] }) {
  const semana = rows.filter((r) => new Date(r.created_at).getTime() > hace7Dias()).length
  const conteo: Record<string, number> = {}
  rows.forEach((r) => (conteo[r.tipo] = (conteo[r.tipo] ?? 0) + 1))
  const top = Object.entries(conteo).sort((a, b) => b[1] - a[1])[0]
  return (
    <div className="admin-kpis">
      <Kpi label="Quejas totales" value={rows.length} />
      <Kpi label="Últimos 7 días" value={semana} />
      <Kpi label="Motivo más frecuente" value={top ? MOTIVOS[top[0]] ?? top[0] : '—'} hint={top ? `${top[1]} casos` : undefined} />
    </div>
  )
}

function EncuestasKpis({ rows }: { rows: Encuesta[] }) {
  const n = rows.length || 1
  const rating = rows.reduce((a, r) => a + r.q1_rating, 0) / n
  const nps = rows.reduce((a, r) => a + r.q3_nps, 0) / n
  const promotores = rows.filter((r) => r.q3_nps >= 4).length
  return (
    <div className="admin-kpis">
      <Kpi label="Respuestas" value={rows.length} />
      <Kpi label="Experiencia promedio" value={rows.length ? `${rating.toFixed(1)} / 4` : '—'} hint={rows.length ? RATINGS[Math.round(rating) - 1] : undefined} />
      <Kpi label="Recomendación promedio" value={rows.length ? `${nps.toFixed(1)} / 5` : '—'} hint={rows.length ? `${Math.round((promotores / n) * 100)}% la recomendaría` : undefined} />
    </div>
  )
}

function PedidosTabla({ rows }: { rows: Pedido[] }) {
  return (
    <table className="admin-table">
      <thead>
        <tr>
          <th>Recibido</th>
          <th>Sucursal</th>
          <th>Empresa</th>
          <th>Contacto</th>
          <th>Entrega</th>
          <th>Fecha y horario</th>
          <th>Pago</th>
          <th>Productos</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <td data-label="Recibido" className="admin-nowrap">{fmtFecha(r.created_at)}</td>
            <td data-label="Sucursal">{celdaSucursal(r.sucursal)}</td>
            <td data-label="Empresa"><strong>{r.empresa}</strong></td>
            <td data-label="Contacto"><a href={`tel:${r.telefono}`} className="admin-link">{r.telefono}</a></td>
            <td data-label="Entrega">
              <span className={`chip ${r.tipo_entrega === 'entrega' ? 'chip-azul' : 'chip-gris'}`}>
                {r.tipo_entrega === 'entrega' ? <FaTruck size={12} /> : <FaStore size={12} />}
                {r.tipo_entrega === 'entrega' ? 'A domicilio' : 'Recolección'}
              </span>
              {r.direccion && <small className="admin-sub">{r.direccion}</small>}
            </td>
            <td data-label="Fecha y horario" className="admin-nowrap">
              {fmtDia(r.fecha_entrega)}
              <small className="admin-sub">{r.ventana_horaria}</small>
            </td>
            <td data-label="Pago">{capitalizar(r.metodo_pago)}</td>
            <td data-label="Productos">
              <details className="admin-details">
                <summary>{(r.productos ?? []).length} producto(s)</summary>
                <ul>
                  {(r.productos ?? []).map((p, i) => (
                    <li key={i}>
                      <strong>{p.cantidad} {UNIDADES[p.unidad] ?? p.unidad}</strong> · {p.corte}
                      {p.presentacion && <small className="admin-sub"> ({p.presentacion})</small>}
                    </li>
                  ))}
                </ul>
                {r.observaciones && <p className="admin-obs">{r.observaciones}</p>}
              </details>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function EncuestasTabla({ rows }: { rows: Encuesta[] }) {
  return (
    <table className="admin-table">
      <thead>
        <tr>
          <th>Recibido</th>
          <th>Sucursal</th>
          <th>Experiencia</th>
          <th>Recomendación</th>
          <th>Lo más destacado</th>
          <th>Mejoras sugeridas</th>
          <th>Contacto</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <td data-label="Recibido" className="admin-nowrap">{fmtFecha(r.created_at)}</td>
            <td data-label="Sucursal">{celdaSucursal(r.sucursal)}</td>
            <td data-label="Experiencia">
              <span className="chip chip-azul">
                {EMOJIS[r.q1_rating - 1]} {RATINGS[r.q1_rating - 1]}
              </span>
            </td>
            <td data-label="Recomendación">
              <div className="nps" aria-label={`${r.q3_nps} de 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className={`nps-dot ${n <= r.q3_nps ? 'on' : ''} ${r.q3_nps >= 4 ? 'good' : r.q3_nps <= 2 ? 'bad' : ''}`} />
                ))}
              </div>
              <small className="admin-sub">{r.q3_nps}/5 · {NPS[r.q3_nps - 1]}</small>
            </td>
            <td data-label="Lo más destacado">
              <div className="admin-chips">
                {(r.q2_quality ?? []).map((q) => <span key={q} className="chip chip-gris">{q}</span>)}
              </div>
            </td>
            <td data-label="Mejoras sugeridas" className="admin-texto">{r.q4_improvement || <span className="admin-muted">—</span>}</td>
            <td data-label="Contacto">{r.q5_contact || <span className="admin-muted">—</span>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function QuejasTabla({ rows }: { rows: Queja[] }) {
  return (
    <table className="admin-table">
      <thead>
        <tr>
          <th>Recibido</th>
          <th>Sucursal</th>
          <th>Motivo</th>
          <th>Pedido</th>
          <th>Detalle</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <td data-label="Recibido" className="admin-nowrap">{fmtFecha(r.created_at)}</td>
            <td data-label="Sucursal">{celdaSucursal(r.sucursal)}</td>
            <td data-label="Motivo"><span className={`chip chip-${r.tipo === 'calidad' ? 'rojo' : 'gris'}`}>{MOTIVOS[r.tipo] ?? r.tipo}</span></td>
            <td data-label="Pedido">{r.pedido_id || <span className="admin-muted">—</span>}</td>
            <td data-label="Detalle" className="admin-texto">{r.detalle}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
