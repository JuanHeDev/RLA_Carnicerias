import { useEffect, useRef, useState } from 'preact/hooks'

// La clave del sitio es pública; la secreta vive en los secretos de la Edge Function.
const SITE_KEY = '0x4AAAAAAHAERrTA80BkNdWc'
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let carga: Promise<any> | null = null
function cargar(): Promise<any> {
  carga ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT
    script.onload = () => resolve((window as any).turnstile)
    script.onerror = () => {
      script.remove()
      carga = null // permite reintentar al volver a abrir el formulario
      reject(new Error('No se pudo cargar Turnstile'))
    }
    document.head.append(script)
  })
  return carga
}

// Cada token sirve para un solo envío: cambia la `key` para pedir otro.
export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const caja = useRef<HTMLDivElement>(null)
  const [fallo, setFallo] = useState(false)

  useEffect(() => {
    let id: string | undefined
    let activo = true
    cargar().then(
      (turnstile) => {
        if (!activo) return
        id = turnstile.render(caja.current, {
          sitekey: SITE_KEY,
          callback: onToken,
          'expired-callback': () => onToken(''),
          'error-callback': () => onToken(''),
        })
      },
      () => activo && setFallo(true),
    )
    return () => {
      activo = false
      onToken('')
      if (id !== undefined) (window as any).turnstile.remove(id)
    }
  }, [])

  return (
    <div className="turnstile">
      <div ref={caja} />
      {fallo && (
        <p className="pedido-error" role="alert">
          No se pudo cargar la verificación de seguridad. Revisa tu conexión o bloqueador y recarga la página.
        </p>
      )}
    </div>
  )
}
