import { useEffect, useState } from 'preact/hooks'
import './app.css'
import { Footer, Header } from './app.tsx'
import { AdminMenu, AdminView, AvisosPedidos, type Vista } from './admin-panel.tsx'
import { FaEnvelope, FaEye, FaEyeSlash, FaLock } from 'react-icons/fa6'
import cerdoImg from './assets/cerdo.webp'
import './acceso.css'
import { getSession, signIn, signOut, type Session } from './lib/auth.ts'

export function AccesoPage() {
  const [session, setSession] = useState<Session | null>(null)
  const [checking, setChecking] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [verClave, setVerClave] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [vista, setVista] = useState<Vista | 'inicio'>('inicio')

  useEffect(() => {
    getSession()
      .then(setSession)
      .catch((e: Error) => setError(e.message))
      .finally(() => setChecking(false))
  }, [])

  const onLogin = async (e: Event) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      setSession(await signIn(email.trim(), password))
      setPassword('')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const onSalir = async () => {
    setBusy(true)
    await signOut()
    setSession(null)
    setVista('inicio')
    setBusy(false)
  }

  return (
    <>
      <Header variant="acceso" />
      <main>
        <section className="pedido acceso">
          <div className="container">
            {checking ? (
              <div className="acceso-loading" role="status" aria-live="polite">
                <span className="acceso-spinner" aria-hidden="true" />
                <span>Verificando tu sesión…</span>
              </div>
            ) : session ? (
              <>
                <AvisosPedidos />
                <h1 className="pedido-title">{vista === 'inicio' ? 'Mi cuenta' : 'Panel de administración'}</h1>
                {vista === 'inicio' ? (
                  <div className="acceso-cuenta">
                    <p>
                      Sesión iniciada como <strong>{session.user.email}</strong>.
                    </p>
                    <AdminMenu onSelect={setVista} />
                    <div className="pedido-nav">
                      <button type="button" className="btn-secondary" onClick={onSalir} disabled={busy}>
                        Cerrar sesión
                      </button>
                    </div>
                  </div>
                ) : (
                  <AdminView vista={vista} onBack={() => setVista('inicio')} />
                )}
              </>
            ) : (
              <div className="acceso-card">
                <div className="acceso-brand">
                  <img src={cerdoImg} alt="Carnicerías RLA" />
                </div>
                <h1>Bienvenido</h1>
                <p className="acceso-lead">Inicia sesión para revisar pedidos, encuestas y quejas.</p>

                <form className="acceso-form" onSubmit={onLogin}>
                  <label className="acceso-input">
                    <FaEnvelope size={16} aria-hidden="true" />
                    <input
                      type="email"
                      name="email"
                      placeholder="Correo electrónico"
                      autoComplete="email"
                      value={email}
                      required
                      onInput={(e) => setEmail((e.currentTarget as HTMLInputElement).value)}
                    />
                  </label>

                  <label className="acceso-input">
                    <FaLock size={16} aria-hidden="true" />
                    <input
                      type={verClave ? 'text' : 'password'}
                      name="password"
                      placeholder="Contraseña"
                      autoComplete="current-password"
                      value={password}
                      required
                      onInput={(e) => setPassword((e.currentTarget as HTMLInputElement).value)}
                    />
                    <button
                      type="button"
                      className="acceso-ver"
                      aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      aria-pressed={verClave}
                      onClick={() => setVerClave((v) => !v)}
                    >
                      {verClave ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                    </button>
                  </label>

                  {error && <p className="acceso-error" role="alert">{error}</p>}

                  <button type="submit" className="acceso-submit" disabled={busy} aria-busy={busy}>
                    {busy && <span className="acceso-spinner" aria-hidden="true" />}
                    {busy ? 'Entrando…' : 'Entrar'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
