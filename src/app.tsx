import { useEffect, useRef, useState } from 'preact/hooks'
import type { ComponentChildren } from 'preact'
import type { IconType } from 'react-icons'
import { enviarFormulario } from './lib/supabase.ts'
import { Turnstile } from './turnstile.tsx'
import {
  FaArrowLeft,
  FaArrowRight,
  FaCalendarDays,
  FaCircleCheck,
  FaCircleInfo,
  FaChevronLeft,
  FaChevronRight,
  FaCircleXmark,
  FaClipboardList,
  FaFacebook,
  FaHandshake,
  FaInstagram,
  FaLocationDot,
  FaMaximize,
  FaPause,
  FaPlay,
  FaMedal,
  FaPaperPlane,
  FaPhone,
  FaPlateWheat,
  FaPlus,
  FaSnowflake,
  FaStar,
  FaStore,
  FaTractor,
  FaTriangleExclamation,
  FaTrash,
  FaTruck,
  FaUtensils,
  FaWhatsapp,
  FaXmark,
} from 'react-icons/fa6'
import cerdoImg from './assets/cerdo.webp'
import logoUrl from './assets/logo.webp'
// Imágenes servidas desde el bucket público 'imagenes' de Supabase
const imagenUrl = (archivo: string) =>
  `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/imagenes/${archivo}`
import misionImg from './assets/mision.jpg'
import visionImg from './assets/vision.jpg'
import './app.css'
import './team.css'
import './productos.css'

/* ---------------------------------- hooks --------------------------------- */

function useInView<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true)
            obs.disconnect()
          }
        })
      },
      { threshold, rootMargin: '0px 0px -60px 0px' },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])

  return { ref, inView }
}

function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ComponentChildren
  className?: string
  delay?: number
}) {
  const { ref, inView } = useInView<HTMLDivElement>()
  return (
    <div
      ref={ref}
      className={`reveal ${inView ? 'is-visible' : ''} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  )
}

/* ----------------------------------- UI ----------------------------------- */

const VALUES = [
  {
    label: 'Calidad',
    desc: 'Seleccionamos cada corte con criterio de maestro carnicero, buscando el mejor sabor, textura y terminado.',
    icon: <FaMedal size={52} />,
  },
  {
    label: 'Frescura',
    desc: 'Sacrificamos 3 veces a la semana para tu mesa: carne recién llegada, cortada y empacada en su punto, para que la disfrutes como debe ser.',
    icon: <FaSnowflake size={52} />,
  },
  {
    label: 'Confianza',
    desc: 'Trato honesto, peso exacto y precio justo en cada visita. Nuestra clientela, hoy, es nuestra mejor carta de presentación.',
    icon: <FaHandshake size={52} />,
  },
]

const JOURNEY = [
  {
    label: 'Granja',
    desc: 'Ganaderos aliados y alimentación natural con bienestar animal.',
    icon: <FaTractor size={60} />,
  },
  {
    label: 'Selección',
    desc: 'Elegimos los mejores cortes con criterio profesional.',
    icon: <FaCircleCheck size={60} />,
  },
  {
    label: 'Corte',
    desc: 'Cortamos, empacamos y refrigeramos en el punto justo.',
    icon: <FaUtensils size={60} />,
  },
  {
    label: 'Tu mesa',
    desc: 'Llega fresco a tu hogar, listo para disfrutar en familia.',
    icon: <FaPlateWheat size={60} />,
  },
]

// Números mexicanos a 10 dígitos: wa.me necesita la lada de país (52)
const whatsappUrl = (n: string) => `https://wa.me/52${n.replace(/\D/g, '')}`

const SUCURSALES = [
  {
    label: 'Sucursal Hidalgo',
    domicilio: 'C. Hidalgo #227, Centro, #59359',
    telefonos: ['352 522 8000'],
    whatsapp: '352 207 2340',
    qr: 'QR/hidalgo.png',
    fachada: 'Fachadas/Fachada_Hidalgo.jpg',
    // Acercamiento al letrero: la toma general lo deja muy chico
    fachadaZoom: 1.5,
    fachadaOrigen: '48% 24%',
  },
  {
    label: 'Sucursal Boulevard',
    domicilio: 'C. Blvd. Lázaro Cárdenas, Centro, #59300',
    telefonos: ['352 522 5092'],
    whatsapp: '352 208 8559',
    qr: 'QR/blvd.png',
    fachada: 'Fachadas/Fachada_BLVD.png',
    fachadaZoom: 1,
    fachadaOrigen: '50% 50%',
  },
  {
    label: 'Sucursal Pino Suárez',
    domicilio: 'C. Pino Suárez #187, Centro, #59300',
    telefonos: ['352 522 7750'],
    whatsapp: '352 208 1764',
    qr: 'QR/pino_suarez.jpeg',
    fachada: 'Fachadas/Fachada_Pino_Suarez.jpg',
    fachadaZoom: 1,
    fachadaOrigen: '50% 50%',
  },
]

/* --------------------------------- sections -------------------------------- */

export const SATISFACCION_PATH = '/satisfaccion/'
export const SUCURSALES_PATH = '/sucursales/'
export const PEDIDO_PATH = '/pedido/'

const NAV_LINKS = [
  { label: 'Nosotros', href: '#nosotros' },
  { label: 'Equipo', href: '#equipo' },
  { label: 'Sucursales', href: '#' },
  { label: 'Satisfacción al cliente', href: '#satisfaccion' },
]

export function Header({
  variant = 'home',
}: {
  variant?: 'home' | 'satisfaccion' | 'sucursales' | 'acceso' | 'pedido'
}) {
  const [open, setOpen] = useState(false)
  const home = variant === 'home'

  const links = NAV_LINKS.map((link) => {
    if (link.label === 'Satisfacción al cliente') {
      return variant !== 'satisfaccion'
        ? { label: link.label, href: SATISFACCION_PATH, newTab: false }
        : { label: link.label, href: '#satisfaccion', newTab: false }
    }
    if (link.label === 'Sucursales') {
      return { label: link.label, href: SUCURSALES_PATH, newTab: false }
    }
if (!home && link.label === 'Nosotros') {
      return { label: link.label, href: '/', newTab: false }
    }
    if (!home && link.label === 'Equipo') {
      return { label: link.label, href: '/#equipo', newTab: false }
    }
    return { label: link.label, href: link.href, newTab: false }
  })

  return (
    <header className="header">
      <div className="header-inner">
        <a
          href={home ? '#nosotros' : '/'}
          className="brand"
          onClick={() => setOpen(false)}
        >
          <img
            src={cerdoImg}
            alt="Logo Carnicerías RLA"
            className="brand-logo"
          />
          <span className="brand-text">
            <span className="brand-name">Carnicerías RLA</span>
            <span className="brand-tag">Calidad y economía a tu alcance</span>
          </span>
        </a>

        <nav className={`nav ${open ? 'nav-open' : ''}`} aria-label="Principal">
          <ul className="nav-links">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={link.newTab ? '_blank' : undefined}
                  rel={link.newTab ? 'noreferrer' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
            {/* Solo visible en móvil: en escritorio está el botón .cta */}
            <li className="nav-pedido">
              <a href={PEDIDO_PATH} onClick={() => setOpen(false)}>
                Hacer pedido
              </a>
            </li>
          </ul>
        </nav>

        <a href={PEDIDO_PATH} className="cta">
          Hacer pedido
        </a>

        <button
          type="button"
          className={`menu-btn ${open ? 'menu-btn-close' : ''}`}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section id="nosotros" className="hero">
      <div className="container hero-inner">
        <div className="hero-logo fade-up" style={{ animationDelay: '80ms' }}>
          <img
            src={logoUrl}
            alt="Logo Carnicerías RLA"
            className="hero-logo-img"
            // Enfocable para que el toque en móvil (y el teclado) también lo expanda
            tabIndex={0}
          />
        </div>
        <p className="hero-desc fade-up" style={{ animationDelay: '240ms' }}>
          Desde nuestros inicios nos dedicamos a llevar a tu mesa las mejores
          carnes: seleccionadas, cortadas con maestría y siempre frescas.
          Calidad, proximidad y trato cercano: ese es nuestro compromiso.
        </p>
        <div className="hero-badges fade-up" style={{ animationDelay: '320ms' }}>
          <span>🥩 Producto fresco</span>
          <span>🏷️ Precio justo</span>
          <span>🤝 Atención cercana</span>
        </div>
      </div>
    </section>
  )
}

function MissionVision() {
  return (
    <section className="mv">
      <div className="container">
        <Reveal>
          <h2 className="section-title">Nuestra esencia</h2>
          <p className="section-sub">Lo que nos mueve cada mañana en el mostrador.</p>
        </Reveal>

        <div className="mv-grid">
          <div className="mv-block">
            <Reveal className="mv-img">
              <div className="mv-card">
                <img
                  src={misionImg}
                  alt="Misión Carnicerías RLA"
                  className="mv-card-img"
                />
                <span className="mv-tag">Misión</span>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="mv-text">
                <h3>Misión</h3>
                <p>
                  Llevar a las mesas de nuestras familias proteínas de la más
                  alta calidad, garantizando frescura, trazabilidad y un
                  servicio cercano que inspire confianza en cada compra.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="mv-block mv-block-reverse">
            <Reveal className="mv-img">
              <div className="mv-card mv-card-alt">
                <img
                  src={visionImg}
                  alt="Visión Carnicerías RLA"
                  className="mv-card-img"
                />
                <span className="mv-tag">Visión</span>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="mv-text">
                <h3>Visión</h3>
                <p>
                  Ser la cadena de carnicerías líder de la región, reconocida por
                  la excelencia de su producto, su respaldo al campo mexicano y
                  la modernización del oficio carnicero.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

function Values() {
  return (
    <section className="values">
      <div className="container">
        <Reveal>
          <h2 className="section-title">Nuestros valores</h2>
          <p className="section-sub">
            Tres pilares sostienen la confianza que has puesto en nosotros.
          </p>
        </Reveal>

        <div className="values-grid">
          {VALUES.map((value, i) => (
            <Reveal key={value.label} delay={i * 120} className="values-col">
              <article className={`value-card ${i === 1 ? 'value-card-dark' : ''}`}>
                <div className="value-icon">{value.icon}</div>
                <h3>{value.label}</h3>
                <p>{value.desc}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Journey() {
  return (
    <section className="journey">
      <div className="container">
        <Reveal>
          <h2 className="section-title section-title-light">
            De la granja a tu mesa
          </h2>
          <p className="section-sub section-sub-light">
            Conoce el camino que recorre cada corte antes de llegar a ti.
          </p>
        </Reveal>

        <div className="journey-track">
          <div className="journey-line" aria-hidden="true" />
          {JOURNEY.map((step, i) => (
            <Reveal key={step.label} delay={i * 140} className="journey-col">
              <div className="journey-step">
                <div className="journey-img">
                  <span className="journey-num">{i + 1}</span>
                  {step.icon}
                </div>
                <h3>{step.label}</h3>
                <p>{step.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Satisfaction() {
  const [showSurvey, setShowSurvey] = useState(false)
  const [surveyStep, setSurveyStep] = useState(1)
  const [answers, setAnswers] = useState({
    q1_rating: 0, // 1-4
    sucursal: '',
    q2_quality: [] as string[],
    q3_nps: 0, // 1-5
    q4_improvement: '',
    q5_contact: '',
  })
  const [submitted, setSubmitted] = useState(false)

  // Complaint modal state
  const [showComplaint, setShowComplaint] = useState(false)
  const [complaintForm, setComplaintForm] = useState({
    tipo: '',
    sucursal: '',
    pedido_id: '',
    detalle: '',
  })
  const [complaintErrors, setComplaintErrors] = useState({
    tipo: '',
    sucursal: '',
    detalle: '',
  })
  const [complaintSubmitted, setComplaintSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [surveyError, setSurveyError] = useState('')
  const [token, setToken] = useState('') // solo hay un modal abierto a la vez
  const [intento, setIntento] = useState(0)

  const openSurvey = () => {
    setShowSurvey(true)
    setSurveyStep(1)
    setAnswers({ q1_rating: 0, sucursal: '', q2_quality: [], q3_nps: 0, q4_improvement: '', q5_contact: '' })
    setSubmitted(false)
  }

  const closeSurvey = () => {
    setShowSurvey(false)
    setSurveyStep(1)
    setAnswers({ q1_rating: 0, sucursal: '', q2_quality: [], q3_nps: 0, q4_improvement: '', q5_contact: '' })
    setSubmitted(false)
  }

  const openComplaint = () => {
    setShowComplaint(true)
    setComplaintForm({ tipo: '', sucursal: '', pedido_id: '', detalle: '' })
    setComplaintErrors({ tipo: '', sucursal: '', detalle: '' })
    setComplaintSubmitted(false)
  }

  const closeComplaint = () => {
    setShowComplaint(false)
    setComplaintForm({ tipo: '', sucursal: '', pedido_id: '', detalle: '' })
    setComplaintErrors({ tipo: '', sucursal: '', detalle: '' })
    setComplaintSubmitted(false)
  }

  const handleComplaintChange = (field: string, value: string) => {
    setComplaintForm(prev => ({ ...prev, [field]: value }))
    setComplaintErrors(prev => ({ ...prev, [field]: '' }))
  }

  const validateComplaint = (): boolean => {
    const errors = { tipo: '', sucursal: '', detalle: '' }
    if (!complaintForm.tipo) errors.tipo = 'Selecciona el tipo de queja'
    if (!complaintForm.sucursal) errors.sucursal = 'Selecciona la sucursal'
    if (!complaintForm.detalle.trim()) errors.detalle = 'El detalle es obligatorio'
    setComplaintErrors(errors)
    return Object.keys(errors).every(k => !errors[k as keyof typeof errors])
  }

  const submitComplaint = async () => {
    if (sending || !token || !validateComplaint()) return
    setSending(true)
    try {
      await enviarFormulario('quejas', {
        tipo: complaintForm.tipo,
        sucursal: complaintForm.sucursal,
        pedido_id: complaintForm.pedido_id.trim() || null,
        detalle: complaintForm.detalle.trim(),
      }, token)
      setComplaintSubmitted(true)
      setTimeout(() => closeComplaint(), 3000)
    } catch (err) {
      console.error(err)
      setComplaintErrors(prev => ({ ...prev, detalle: 'No se pudo enviar. Intenta de nuevo.' }))
    } finally {
      setSending(false)
      setIntento((n) => n + 1)
    }
  }

  const handleAnswer = (question: string, value: any) => {
    setAnswers(prev => ({ ...prev, [question]: value }))
  }

  const nextStep = () => {
    if (surveyStep < 5) setSurveyStep(s => s + 1)
  }

  const prevStep = () => {
    if (surveyStep > 1) setSurveyStep(s => s - 1)
  }

  const submitSurvey = async () => {
    if (sending || !token) return
    setSending(true)
    setSurveyError('')
    try {
      await enviarFormulario('encuestas', {
        q1_rating: answers.q1_rating,
        sucursal: answers.sucursal,
        q2_quality: answers.q2_quality,
        q3_nps: answers.q3_nps,
        q4_improvement: answers.q4_improvement.trim() || null,
        q5_contact: answers.q5_contact.trim() || null,
      }, token)
      setSubmitted(true)
      setTimeout(() => closeSurvey(), 3000)
    } catch (err) {
      console.error(err)
      setSurveyError('No se pudo enviar tu opinión. Intenta de nuevo.')
    } finally {
      setSending(false)
      setIntento((n) => n + 1)
    }
  }

  const emojis = ['😡', '😐', '🙂', '😍']
  const ratings = ['Mala', 'Regular', 'Buena', 'Excelente']

  const qualityOptions = [
    'Frescura de la carne',
    'Empaque y presentación',
    'Variedad de cortes',
    'Atención / Rapidez en el servicio',
    'Tiempo de entrega (Si aplica a pedidos en línea)',
  ]

  return (
    <section id="satisfaccion" className="sat">
      <div className="sat-blob sat-blob-1" aria-hidden="true" />
      <div className="sat-blob sat-blob-2" aria-hidden="true" />
      <div className="container">
        <Reveal>
          <h1 className="sat-title">Ayúdanos a mejorar</h1>
          <p className="sat-sub">
            En RLA valoramos tu opinión. Comparte tu experiencia para ofrecerte un
            mejor servicio.
          </p>
        </Reveal>

        <div className="sat-cards">
          <Reveal delay={100} className="sat-col">
            <article className="sat-card" onClick={openSurvey} style={{ cursor: 'pointer' }}>
              <div className="sat-card-icon">
                <FaClipboardList size={48} />
              </div>
              <h2>Encuesta de satisfacción</h2>
              <p>Cuéntanos cómo fue tu experiencia de compra.</p>
              <span className="sat-card-cta">Comenzar encuesta <FaArrowRight size={16} /></span>
            </article>
          </Reveal>
          <Reveal delay={220} className="sat-col">
            <article className="sat-card" onClick={openComplaint} style={{ cursor: 'pointer' }}>
              <div className="sat-card-icon">
                <FaTriangleExclamation size={48} />
              </div>
              <h2>Reporte de quejas</h2>
              <p>Ayúdanos a detectar y corregir lo que falló.</p>
              <span className="sat-card-cta">Reportar incidencia <FaArrowRight size={16} /></span>
            </article>
          </Reveal>
        </div>

        <Reveal>
          <div className="sat-notice">
            <strong>Confidencialidad garantizada.</strong> Toda la información
            que compartas será manejada de forma confidencial.
          </div>
        </Reveal>

        {/* Survey Modal */}
        {showSurvey && (
          <div className="survey-modal-overlay" onClick={closeSurvey} role="dialog" aria-modal="true" aria-labelledby="survey-title">
            <div className="survey-modal" onClick={e => e.stopPropagation()}>
              <button className="survey-close" onClick={closeSurvey} aria-label="Cerrar encuesta">
                <FaXmark size={24} />
              </button>

              {!submitted ? (
                <>
                  <div className="survey-progress" role="progressbar" aria-valuenow={surveyStep} aria-valuemin={1} aria-valuemax={4}>
                    {[1, 2, 3, 4].map((s) => (
                      <span key={s} className={s <= surveyStep ? 'active' : ''}>{s}</span>
                    ))}
                  </div>

                  <h2 id="survey-title" className="survey-title">Encuesta de satisfacción</h2>
                  <p className="survey-subtitle">Paso {surveyStep} de 4</p>

                  {surveyStep === 1 && (
                    <fieldset className="survey-fieldset">
                      <legend>PREGUNTA 1: Calificación general</legend>
                      <p className="survey-question">¿Cómo evaluarías tu experiencia general con nuestra carnicería?</p>
                      <div className="emoji-rating" role="radiogroup" aria-label="Calificación general">
                        {emojis.map((emoji, i) => (
                          <label key={i} className={`emoji-option ${answers.q1_rating === i + 1 ? 'selected' : ''}`}>
                            <input
                              type="radio"
                              name="q1"
                              value={i + 1}
                              checked={answers.q1_rating === i + 1}
                              onChange={() => handleAnswer('q1_rating', i + 1)}
                            />
                            <span className="emoji">{emoji}</span>
                            <span className="emoji-label">{ratings[i]}</span>
                          </label>
                        ))}
                      </div>
                      <div className="complaint-field">
                        <label htmlFor="sucursal-encuesta">¿En qué sucursal compraste? *</label>
                        <select
                          id="sucursal-encuesta"
                          value={answers.sucursal}
                          onChange={(e: any) => handleAnswer('sucursal', e.target.value)}
                        >
                          <option value="">Selecciona una sucursal</option>
                          {SUCURSAL_OPCIONES.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                      </div>
                    </fieldset>
                  )}

                  {surveyStep === 2 && (
                    <fieldset className="survey-fieldset">
                      <legend>PREGUNTA 2: Calidad del producto</legend>
                      <p className="survey-question">¿Qué aspecto te pareció el más destacado de tu compra?</p>
                      <p className="survey-hint">Puedes seleccionar varias opciones</p>
                      <div className="checkbox-group" role="group" aria-label="Aspectos de calidad">
                        {qualityOptions.map((opt, i) => (
                          <label key={i} className="checkbox-option">
                            <input
                              type="checkbox"
                              value={opt}
                              checked={answers.q2_quality.includes(opt)}
                              onChange={(e: any) => {
                                const next = e.target.checked
                                  ? [...answers.q2_quality, opt]
                                  : answers.q2_quality.filter((v) => v !== opt)
                                handleAnswer('q2_quality', next)
                              }}
                            />
                            <span className="checkbox-custom"></span>
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  )}

                  {surveyStep === 3 && (
                    <fieldset className="survey-fieldset">
                      <legend>PREGUNTA 3: Lealtad / NPS</legend>
                      <p className="survey-question">¿Qué tan probable es que nos recomiendes con un familiar o amigo?</p>
                      <div className="star-rating" role="radiogroup" aria-label="Probabilidad de recomendación">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <label key={star} className={`star-option ${answers.q3_nps === star ? 'selected' : ''}`}>
                            <input
                              type="radio"
                              name="q3"
                              value={star}
                              checked={answers.q3_nps === star}
                              onChange={() => handleAnswer('q3_nps', star)}
                            />
                            <FaStar size={36} />
                          </label>
                        ))}
                      </div>
                      <p className="nps-label">
                        {answers.q3_nps > 0
                          ? ['Nada probable', 'Poco probable', 'Neutral', 'Probable', 'Muy probable'][answers.q3_nps - 1]
                          : 'Selecciona una calificación'}
                      </p>
                    </fieldset>
                  )}

                  {surveyStep === 4 && (
                    <fieldset className="survey-fieldset">
                      <legend>PREGUNTA 4: Mejora continua (Opcional)</legend>
                      <p className="survey-question">¿Hay algún corte que no encontraste o algo que debamos mejorar?</p>
                      <textarea
                        value={answers.q4_improvement}
                        onChange={(e: any) => handleAnswer('q4_improvement', e.target.value)}
                        placeholder="Cuéntanos qué cortes echaste de menos o qué podríamos mejorar..."
                        maxLength={200}
                        rows={4}
                      />
                      <span className="char-count">{answers.q4_improvement.length}/200</span>
                    </fieldset>
                  )}

                  {surveyStep === 4 && <Turnstile key={intento} onToken={setToken} />}
                  {surveyError && <p className="pedido-error" role="alert">{surveyError}</p>}
                  <div className="survey-nav">
                    {surveyStep > 1 && (
                      <button type="button" className="btn-secondary" onClick={prevStep}>
                        <FaArrowLeft size={18} />
                        Anterior
                      </button>
                    )}
                    {surveyStep < 4 ? (
                      <button type="button" className="btn-primary" onClick={nextStep} disabled={!canProceed(surveyStep)}>
                        Siguiente <FaArrowRight size={18} />
                      </button>
                    ) : (
                      <button type="button" className="btn-primary" onClick={submitSurvey} disabled={sending || !token}>
                        Enviar opinión <FaPaperPlane size={18} />
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="survey-success">
                  <FaCircleCheck size={64} className="success-icon" />
                  <h3>¡Gracias por tu opinión!</h3>
                  <p>Tu opinión nos ayuda a mejorar cada día.</p>
                  <p className="success-note">Nos pondremos en contacto si nos dejaste tu WhatsApp.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Complaint Modal */}
        {showComplaint && (
          <div className="survey-modal-overlay" onClick={closeComplaint} role="dialog" aria-modal="true" aria-labelledby="complaint-title">
            <div className="survey-modal" onClick={e => e.stopPropagation()}>
              <button className="survey-close" onClick={closeComplaint} aria-label="Cerrar reporte">
                <FaXmark size={24} />
              </button>

              {!complaintSubmitted ? (
                <>
                  <h2 id="complaint-title" className="survey-title">Reporte de quejas</h2>
                  <p className="survey-subtitle">Ayúdanos a detectar y corregir lo que falló</p>

                  <form onSubmit={(e) => { e.preventDefault(); submitComplaint(); }}>
                    <fieldset className="survey-fieldset">
                      <legend>1. Tipo o motivo de la queja</legend>
                      <div className="complaint-field">
                        <label htmlFor="tipo">Tipo o motivo *</label>
                        <select
                          id="tipo"
                          name="tipo"
                          value={complaintForm.tipo}
                          onChange={(e: any) => handleComplaintChange('tipo', e.target.value)}
                          aria-invalid={!!complaintErrors.tipo}
                          aria-describedby={complaintErrors.tipo ? 'tipo-error' : undefined}
                        >
                          <option value="">Selecciona el motivo</option>
                          <option value="calidad">Calidad del producto (ej. corte equivocado, empaque dañado, estado de la carne)</option>
                          <option value="entrega">Problema con la entrega / Tiempo de demora</option>
                          <option value="facturacion">Error en cobro o facturación</option>
                          <option value="atencion">Mala atención del personal</option>
                          <option value="otro">Otro</option>
                        </select>
                        {complaintErrors.tipo && (
                          <span id="tipo-error" className="pedido-error" role="alert">
                            {complaintErrors.tipo}
                          </span>
                        )}
                      </div>
                      <div className="complaint-field">
                        <label htmlFor="sucursal-queja">Sucursal *</label>
                        <select
                          id="sucursal-queja"
                          name="sucursal"
                          value={complaintForm.sucursal}
                          onChange={(e: any) => handleComplaintChange('sucursal', e.target.value)}
                          aria-invalid={!!complaintErrors.sucursal}
                          aria-describedby={complaintErrors.sucursal ? 'sucursal-queja-error' : undefined}
                        >
                          <option value="">Selecciona la sucursal</option>
                          {SUCURSAL_OPCIONES.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                        {complaintErrors.sucursal && (
                          <span id="sucursal-queja-error" className="pedido-error" role="alert">
                            {complaintErrors.sucursal}
                          </span>
                        )}
                      </div>
                    </fieldset>

                    <fieldset className="survey-fieldset">
                      <legend>2. Identificación del pedido o compra</legend>
                      <div className="complaint-field">
                        <label htmlFor="pedido_id">Número de pedido, folio o nota de venta</label>
                        <input
                          type="text"
                          id="pedido_id"
                          name="pedido_id"
                          maxLength={50}
                          value={complaintForm.pedido_id}
                          onChange={(e: any) => handleComplaintChange('pedido_id', e.target.value)}
                          placeholder="Opcional: ej. PED-2024-00123"
                        />
                        <span className="field-hint">Opcional</span>
                      </div>
                    </fieldset>

                    <fieldset className="survey-fieldset">
                      <legend>3. Detalle de la situación</legend>
                      <div className="complaint-field">
                        <label htmlFor="detalle">¿Qué sucedió? *</label>
                        <textarea
                          id="detalle"
                          name="detalle"
                          maxLength={2000}
                          value={complaintForm.detalle}
                          onChange={(e: any) => handleComplaintChange('detalle', e.target.value)}
                          placeholder="Cuéntanos brevemente qué pasó para poder ayudar a resolverlo..."
                          rows={5}
                          aria-invalid={!!complaintErrors.detalle}
                          aria-describedby={complaintErrors.detalle ? 'detalle-error' : undefined}
                        />
                        {complaintErrors.detalle && (
                          <span id="detalle-error" className="pedido-error" role="alert">
                            {complaintErrors.detalle}
                          </span>
                        )}
                      </div>
                    </fieldset>

                    <Turnstile key={intento} onToken={setToken} />

                    <div className="survey-nav">
                      <button type="button" className="btn-secondary" onClick={closeComplaint}>
                        <FaArrowLeft size={18} />
                        Cancelar
                      </button>
                      <button type="button" className="btn-primary" onClick={submitComplaint} disabled={sending || !token}>
                        <FaPaperPlane size={18} />
                        Enviar reporte
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="survey-success">
                  <FaCircleCheck size={64} className="success-icon" />
                  <h3>¡Reporte enviado!</h3>
                  <p>Gracias por reportar la incidencia. Nuestro equipo la revisará a la brevedad.</p>
                  <p className="success-note">Te contactaremos si necesitamos más información.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )

  function canProceed(step: number) {
    if (step === 1) return answers.q1_rating > 0 && answers.sucursal !== ''
    if (step === 2) return answers.q2_quality.length > 0
    if (step === 3) return answers.q3_nps > 0
    return true
  }
}

/* ----------------------------------- Equipo ---------------------------------- */

// Fotos del equipo en el bucket 'imagenes', carpeta Equipo/
const EQUIPO = [
  'Equipo/Equipo_1.jpg',
  'Equipo/Equipo_2.jpg',
  'Equipo/Equipo_3.jpg',
  'Equipo/Equipo_4.jpg',
  'Equipo/Equipo_5.jpg',
]

// Punto de enfoque del recorte en el mosaico (por defecto, centro)
const EQUIPO_FOCO: Record<string, string> = {
  'Equipo/Equipo_4.jpg': '50% 12%', // rostro en la parte alta de la foto
}

function Team() {
  const [activa, setActiva] = useState<number | null>(null)

  // Teclado en la vista ampliada: Esc cierra, flechas cambian de foto
  useEffect(() => {
    if (activa === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiva(null)
      if (e.key === 'ArrowRight') setActiva((i) => (i === null ? null : (i + 1) % EQUIPO.length))
      if (e.key === 'ArrowLeft') setActiva((i) => (i === null ? null : (i - 1 + EQUIPO.length) % EQUIPO.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activa])

  const stop = (fn: () => void) => (e: Event) => {
    e.stopPropagation()
    fn()
  }

  return (
    <section id="equipo" className="team">
      <div className="container">
        <Reveal>
          <p className="team-eyebrow">Las personas detrás de cada corte</p>
          <h2 className="team-title">Nuestro equipo</h2>
          <p className="team-sub">
            Carniceros, cajeros y repartidores que cuidan cada pedido, desde la granja hasta tu mesa.
          </p>
        </Reveal>

        <div className="team-grid">
          {EQUIPO.map((archivo, i) => (
            <Reveal key={archivo} delay={i * 90} className="team-col">
              <button
                type="button"
                className="team-tile"
                onClick={() => setActiva(i)}
                aria-label={`Ampliar foto ${i + 1} del equipo`}
              >
                <img
                  src={imagenUrl(archivo)}
                  alt={`Equipo Carnicerías RLA, foto ${i + 1}`}
                  loading="lazy"
                  style={{ objectPosition: EQUIPO_FOCO[archivo] ?? 'center' }}
                />
                <span className="team-tile-hint">
                  <FaMaximize size={14} /> Ver foto
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {activa !== null && (
        <div
          className="team-lb"
          role="dialog"
          aria-modal="true"
          aria-label="Foto del equipo"
          onClick={() => setActiva(null)}
        >
          <img
            className="team-lb-img"
            src={imagenUrl(EQUIPO[activa])}
            alt={`Equipo Carnicerías RLA, foto ${activa + 1}`}
            onClick={(e) => e.stopPropagation()}
          />
          <button type="button" className="team-lb-btn team-lb-close" aria-label="Cerrar" onClick={stop(() => setActiva(null))}>
            <FaXmark size={22} />
          </button>
          <button
            type="button"
            className="team-lb-btn team-lb-prev"
            aria-label="Foto anterior"
            onClick={stop(() => setActiva((activa - 1 + EQUIPO.length) % EQUIPO.length))}
          >
            <FaChevronLeft size={20} />
          </button>
          <button
            type="button"
            className="team-lb-btn team-lb-next"
            aria-label="Foto siguiente"
            onClick={stop(() => setActiva((activa + 1) % EQUIPO.length))}
          >
            <FaChevronRight size={20} />
          </button>
          <span className="team-lb-count">
            {activa + 1} / {EQUIPO.length}
          </span>
        </div>
      )}
    </section>
  )
}

/* ---------------------------------- Procesados -------------------------------- */

// Fotos de la carpeta Procesados/ del bucket
const PROCESADOS = [
  { nombre: 'Chicharrón prensado', archivo: 'Procesados/Chicharron_Prensado.jpg' },
  { nombre: 'Chicharrón', archivo: 'Procesados/Chicharron.jpg' },
  { nombre: 'Chorizo', archivo: 'Procesados/Chorizo.jpg' },
  { nombre: 'Chorizo amarrado', archivo: 'Procesados/Chorizo_Amarrado.jpg' },
  { nombre: 'Carnitas', archivo: 'Productos/Carnitas.jpg' },
  { nombre: 'Chuleta', archivo: 'Procesados/Chuleta.jpg' },
  { nombre: 'Manteca', archivo: 'Procesados/Manteca.jpg' },
  { nombre: 'Pastor', archivo: 'Procesados/Pastor.jpg' },
]

function Procesados() {
  const [pausado, setPausado] = useState(false)

  return (
    <section id="procesados" className="proc">
      <div className="container">
        <Reveal>
          <p className="proc-eyebrow">Receta de la casa</p>
          <h2 className="proc-title">Procesados</h2>
          <p className="proc-sub">Chorizo, pastor, chicharrón y más, preparados en nuestra carnicería y listos para tu mesa.</p>
        </Reveal>
      </div>

      {/* Se duplican las tarjetas para que el bucle no tenga un salto visible */}
      <div className="proc-pista">
        <div className={`proc-track ${pausado ? 'is-paused' : ''}`}>
          {[...PROCESADOS, ...PROCESADOS].map((p, i) => {
            const copia = i >= PROCESADOS.length
            return (
              <figure key={`${p.archivo}-${i}`} className="proc-card" aria-hidden={copia || undefined}>
                <img src={imagenUrl(p.archivo)} alt={copia ? '' : p.nombre} loading="lazy" />
                <figcaption>
                  <span className="proc-num">{String((i % PROCESADOS.length) + 1).padStart(2, '0')}</span>
                  <strong>{p.nombre}</strong>
                </figcaption>
              </figure>
            )
          })}
        </div>
      </div>

      <div className="container proc-controles">
        <button
          type="button"
          className="proc-btn"
          aria-pressed={pausado}
          aria-label={pausado ? 'Reanudar movimiento' : 'Pausar movimiento'}
          onClick={() => setPausado((v) => !v)}
        >
          {pausado ? <FaPlay size={14} /> : <FaPause size={14} />}
        </button>
      </div>
    </section>
  )
}

/* ----------------------------------- Productos -------------------------------- */

// Fotos de la carpeta Productos/ del bucket
const PRODUCTOS = [
  'Productos/Productos_1.jpg',
  'Productos/Productos_2.jpg',
  'Productos/Productos_3.jpg',
  'Productos/Productos_4.jpg',
  // ?v= evita que se siga viendo la foto anterior en caché; súbelo al reemplazarla
  'Productos/Productos_5.jpg?v=2',
]

function Productos() {
  return (
    <section id="productos" className="prod">
      <div className="container">
        <Reveal>
          <p className="prod-eyebrow">Cortes frescos</p>
          <h2 className="prod-title">Nuestros productos</h2>
          <p className="prod-sub">Carne de cerdo seleccionada, cortada a diario para ti.</p>
        </Reveal>
        <div className="prod-grid">
          {PRODUCTOS.map((archivo, i) => (
            <Reveal key={archivo} delay={i * 80} className={`prod-col prod-${i + 1}`}>
              <figure className="prod-item">
                <img src={imagenUrl(archivo)} alt={`Producto Carnicerías RLA, foto ${i + 1}`} loading="lazy" />
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const socials: { label: string; href: string; Icon: IconType }[] = [
    { label: 'Facebook', href: 'https://www.facebook.com/share/1DrnMbDwN7/', Icon: FaFacebook },
    { label: 'Instagram', href: 'https://www.instagram.com/rlacarnicerias?stkn=OHdpdGFydnN5am90', Icon: FaInstagram },
  ]

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="#nosotros" className="brand footer-brand-link">
              <img
                src={logoUrl}
                alt="Logo Carnicerías RLA"
                className="footer-logo"
              />
              <span className="brand-text">
                <span className="brand-name">Carnicerías RLA</span>
                <span className="brand-tag">Calidad y economía a tu alcance</span>
              </span>
            </a>
            <p className="footer-about">
              Calidad, frescura y confianza en cada corte. De la granja a tu
              mesa, siempre.
            </p>
          </div>

          <div className="footer-social">
            <h3>Síguenos en nuestras redes sociales</h3>
            <div className="social-row">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="social-btn"
                >
                  <s.Icon size={20} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <ul className="footer-whatsapp">
          {SUCURSALES.map((s) => (
            <li key={s.label}>
              <a href={whatsappUrl(s.whatsapp)} target="_blank" rel="noreferrer">
                <FaWhatsapp size={20} />
                <span>
                  <strong>{s.label}</strong>
                  {s.whatsapp}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} Carnicerías RLA · Todos los derechos
            reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}

/* ---------------------------------- Paginado ---------------------------------- */

export function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <MissionVision />
        <Values />
        <Journey />
        <Team />
        <Procesados />
        <Productos />
      </main>
      <Footer />
    </>
  )
}

export function SatisfactionPage() {
  return (
    <>
      <Header variant="satisfaccion" />
      <main>
        <Satisfaction />
      </main>
      <Footer />
    </>
  )
}

export function SucursalesPage() {
  return (
    <>
      <Header variant="sucursales" />
      <main>
        <section id="sucursales" className="suc">
          <div className="container">
            <Reveal>
              <h1 className="suc-title">Nuestras sucursales</h1>
              <p className="suc-sub">
                Encuentra la más cercana y visítanos para llevarte lo mejor
                de la granja a tu mesa.
              </p>
            </Reveal>
            <div className="suc-cards">
              {SUCURSALES.map((s, i) => (
                <Reveal key={s.label} delay={i * 120} className="suc-col">
                  <article className="suc-card">
                    <div className="suc-card-icon suc-card-foto">
                      <img
                        src={imagenUrl(s.fachada)}
                        alt={`Fachada de ${s.label}`}
                        loading="lazy"
                        style={{ '--zoom': s.fachadaZoom, '--origen': s.fachadaOrigen } as any}
                      />
                    </div>
                    <div className="suc-card-body">
                      <h2>{s.label}</h2>
                      <p className="suc-row">
                        <FaLocationDot size={16} />
                        <span>{s.domicilio}</span>
                      </p>
                      {s.telefonos.map((t) => (
                        <p className="suc-row" key={t}>
                          <FaPhone size={16} />
                          <span>{t}</span>
                        </p>
                      ))}
                      <p className="suc-row">
                        <FaWhatsapp size={16} />
                        <a
                          href={whatsappUrl(s.whatsapp)}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`WhatsApp de ${s.label}: ${s.whatsapp}`}
                        >
                          {s.whatsapp}
                        </a>
                      </p>
                      <img
                        className="suc-qr"
                        src={imagenUrl(s.qr)}
                        alt={`Código QR de WhatsApp de ${s.label}`}
                        loading="lazy"
                        width="160"
                        height="160"
                      />
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
/* ---------------------------------- Pedido ---------------------------------- */

const SUCURSAL_OPCIONES = [
  { value: 'hidalgo', label: 'Hidalgo' },
  { value: 'pino_suarez', label: 'Pino Suárez' },
  { value: 'boulevard', label: 'Boulevard (Blvd)' },
]

interface PedidoStep1 {
  empresa: string
  lada: string
  telefono: string
  tipoEntrega: 'entrega' | 'recoleccion'
  direccion: string
  sucursal: string
}

interface ProductoRow {
  id: number
  corte: string
  presentacion: string
  cantidad: string
  unidad: string
}

interface PedidoStep3 {
  fechaEntrega: string
  ventanaHoraria: string
  metodoPago: string
  observaciones: string
}

interface Step1Errors {
  empresa?: string
  telefono?: string
  direccion?: string
  sucursal?: string
}

interface ProductoErrors {
  corte?: string
  presentacion?: string
  cantidad?: string
}

interface Step3Errors {
  fechaEntrega?: string
  ventanaHoraria?: string
}

interface Toast {
  type: 'success' | 'error' | 'info'
  message: string
}

type PedidoStep = 1 | 2 | 3

// Toast component
function Toast({ toast, onClose }: { toast: Toast | null; onClose: () => void }) {
  if (!toast) return null
  return (
    <div
      className={`toast toast-${toast.type}`}
      role="alert"
      aria-live="polite"
    >
      <div className="toast-content">
        {toast.type === 'success' && <FaCircleCheck size={20} />}
        {toast.type === 'error' && <FaCircleXmark size={20} />}
        {toast.type === 'info' && <FaCircleInfo size={20} />}
        <span>{toast.message}</span>
      </div>
      <button
        className="toast-close"
        onClick={onClose}
        aria-label="Cerrar"
      >
        <FaXmark size={16} />
      </button>
    </div>
  )
}

export function PedidoPage() {
  return (
    <>
      <Header variant="pedido" />
      <main>
        <Pedido />
      </main>
      <Footer />
    </>
  )
}

export function Pedido() {
  const [step, setStep] = useState<PedidoStep>(1)
  const [step1, setStep1] = useState<PedidoStep1>({
    empresa: '',
    lada: '52',
    telefono: '',
    tipoEntrega: 'entrega',
    direccion: '',
    sucursal: '',
  })
  const [productos, setProductos] = useState<ProductoRow[]>([
    { id: 1, corte: '', presentacion: '', cantidad: '', unidad: 'kg' },
  ])
  const [step3, setStep3] = useState<PedidoStep3>({
    fechaEntrega: '',
    ventanaHoraria: '',
    metodoPago: 'transferencia',
    observaciones: '',
  })
  const [step1Errors, setStep1Errors] = useState<Step1Errors>({})
  const [productoErrors, setProductoErrors] = useState<Record<number, ProductoErrors>>({})
  const [step3Errors, setStep3Errors] = useState<Step3Errors>({})
  const [toast, setToast] = useState<Toast | null>(null)
  const [sending, setSending] = useState(false)
  const [token, setToken] = useState('')
  const [intento, setIntento] = useState(0)

  const showToast = (type: Toast['type'], message: string) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }

  const handleStep1Change = (e: Event) => {
    const target = e.target as HTMLInputElement | HTMLSelectElement
    const { name, value } = target
    if (name === 'tipoEntrega') {
      setStep1(prev => ({ ...prev, tipoEntrega: value as 'entrega' | 'recoleccion' }))
    } else if (name === 'telefono') {
      // Solo dígitos, 10 como máximo (la lada va en su propio campo)
      setStep1(prev => ({ ...prev, telefono: value.replace(/\D/g, '').slice(0, 10) }))
    } else {
      setStep1(prev => ({ ...prev, [name]: value }))
    }
    // Clear error for this field
    setStep1Errors(prev => ({ ...prev, [name]: undefined }))
  }

  const handleProductoChange = (id: number, field: keyof ProductoRow, value: string) => {
    setProductos(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p))
    // Clear error for this field
    setProductoErrors(prev => {
      const next = { ...prev }
      if (next[id]) {
        next[id] = { ...next[id], [field]: undefined }
        if (!next[id].corte && !next[id].presentacion && !next[id].cantidad) {
          delete next[id]
        }
      }
      return next
    })
  }

  const addProducto = () => {
    setProductos(prev => [...prev, { id: Date.now(), corte: '', presentacion: '', cantidad: '', unidad: 'kg' }])
  }

  const removeProducto = (id: number) => {
    if (productos.length <= 1) return
    setProductos(prev => prev.filter(p => p.id !== id))
  }

  const handleStep3Change = (e: Event) => {
    const target = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    setStep3(prev => ({ ...prev, [target.name]: target.value }))
    // Clear error for this field
    setStep3Errors(prev => ({ ...prev, [target.name]: undefined }))
  }

  const validateStep1 = (): boolean => {
    const errors: Step1Errors = {}
    if (!step1.empresa.trim()) errors.empresa = 'El nombre de la empresa es obligatorio'
    if (!step1.telefono.trim()) {
      errors.telefono = 'El teléfono es obligatorio'
    } else if (!/^\d{10}$/.test(step1.telefono)) {
      errors.telefono = 'Ingresa un teléfono de 10 dígitos'
    }
    if (step1.tipoEntrega === 'entrega' && !step1.direccion.trim()) {
      errors.direccion = 'La dirección de entrega es obligatoria'
    }
    if (!step1.sucursal) errors.sucursal = 'Selecciona la sucursal para tu pedido'
    setStep1Errors(errors)
    return Object.keys(errors).length === 0
  }

  const validateStep2 = (): boolean => {
    const errors: Record<number, ProductoErrors> = {}
    let hasErrors = false
    productos.forEach((p) => {
      const err: ProductoErrors = {}
      if (!p.corte.trim()) {
        err.corte = 'El corte/producto es obligatorio'
        hasErrors = true
      }
      if (!p.presentacion.trim()) {
        err.presentacion = 'La presentación es obligatoria'
        hasErrors = true
      }
      if (!p.cantidad.trim() || parseFloat(p.cantidad) <= 0) {
        err.cantidad = 'La cantidad debe ser mayor a 0'
        hasErrors = true
      }
      if (hasErrors) errors[p.id] = err
    })
    setProductoErrors(errors)
    return !hasErrors
  }

  const validateStep3 = (): boolean => {
    const errors: Step3Errors = {}
    if (!step3.fechaEntrega) errors.fechaEntrega = 'La fecha de entrega es obligatoria'
    if (!step3.ventanaHoraria) errors.ventanaHoraria = 'La ventana horaria es obligatoria'
    setStep3Errors(errors)
    return Object.keys(errors).length === 0
  }

  const nextStep = () => {
    let valid = false
    if (step === 1) valid = validateStep1()
    else if (step === 2) valid = validateStep2()
    if (valid) setStep(s => (s === 3 ? 3 : s + 1) as PedidoStep)
    else showToast('error', 'Por favor corrige los errores marcados')
  }

  const prevStep = () => setStep(s => (s === 1 ? 1 : s - 1) as PedidoStep)

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    if (sending || !token) return
    if (!validateStep3()) {
      showToast('error', 'Por favor corrige los errores marcados')
      return
    }
    setSending(true)
    try {
      await enviarFormulario('pedidos', {
        empresa: step1.empresa.trim(),
        telefono: `+${step1.lada} ${step1.telefono}`,
        tipo_entrega: step1.tipoEntrega,
        direccion: step1.direccion.trim() || null,
        sucursal: step1.sucursal,
        productos: productos.map(({ corte, presentacion, cantidad, unidad }) => ({ corte, presentacion, cantidad, unidad })),
        fecha_entrega: step3.fechaEntrega,
        ventana_horaria: step3.ventanaHoraria,
        metodo_pago: step3.metodoPago,
        observaciones: step3.observaciones.trim() || null,
      }, token)
    } catch (err) {
      console.error(err)
      showToast('error', 'No se pudo enviar el pedido. Intenta de nuevo.')
      return
    } finally {
      setSending(false)
      setIntento((n) => n + 1)
    }
    showToast('success', 'Pedido enviado correctamente. Te contactaremos pronto.')
    setStep(1 as PedidoStep)
    setStep1({ empresa: '', lada: '52', telefono: '', tipoEntrega: 'entrega', direccion: '', sucursal: '' })
    setProductos([{ id: 1, corte: '', presentacion: '', cantidad: '', unidad: 'kg' }])
    setStep3({ fechaEntrega: '', ventanaHoraria: '', metodoPago: 'transferencia', observaciones: '' })
    setStep1Errors({})
    setProductoErrors({})
    setStep3Errors({})
  }

  return (
    <section id="pedido" className="pedido">
      <div className="container">
        <Reveal>
          <h1 className="pedido-title">Formulario de Pedido</h1>
          <p className="pedido-tagline">Clientes mayoristas</p>
          <p className="pedido-subtitle">Completa los 3 pasos para realizar tu pedido</p>
        </Reveal>

        <div className="pedido-progress" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={3}>
          <div className="pedido-step" data-step={1}>
            <span className={step >= 1 ? 'active' : ''}>1</span>
            <span>Datos</span>
          </div>
          <div className="pedido-step" data-step={2}>
            <span className={step >= 2 ? 'active' : ''}>2</span>
            <span>Productos</span>
          </div>
          <div className="pedido-step" data-step={3}>
            <span className={step >= 3 ? 'active' : ''}>3</span>
            <span>Entrega</span>
          </div>
        </div>

        <form className="pedido-form" onSubmit={handleSubmit}>
          {/* Paso 1: Datos de la empresa */}
          {step === 1 && (
            <fieldset className="pedido-fieldset">
              <legend>Paso 1: Datos del negocio</legend>
              <div className="pedido-grid">
                <div className="pedido-field">
                  <label htmlFor="empresa">Nombre del negocio *</label>
                  <input
                    type="text"
                    id="empresa"
                    name="empresa"
                    maxLength={200}
                    value={step1.empresa}
                    onChange={handleStep1Change}
                    required
                    placeholder="Ej. Restaurante El Buen Sabor"
                    aria-invalid={!!step1Errors.empresa}
                    aria-describedby={step1Errors.empresa ? 'empresa-error' : undefined}
                  />
                  {step1Errors.empresa && (
                    <span id="empresa-error" className="pedido-error" role="alert">
                      {step1Errors.empresa}
                    </span>
                  )}
                </div>
                <div className="pedido-field">
                  <label htmlFor="telefono">Teléfono *</label>
                  <div className="pedido-phone">
                    <select
                      aria-label="Lada del país"
                      name="lada"
                      value={step1.lada}
                      onChange={handleStep1Change}
                    >
                      <option value="52">+52 MX</option>
                      <option value="1">+1 EE. UU.</option>
                    </select>
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      id="telefono"
                      name="telefono"
                      value={step1.telefono}
                      onChange={handleStep1Change}
                      required
                      maxLength={10}
                      placeholder="3521234567"
                      aria-invalid={!!step1Errors.telefono}
                      aria-describedby={step1Errors.telefono ? 'telefono-error' : undefined}
                    />
                  </div>
                  {step1Errors.telefono && (
                    <span id="telefono-error" className="pedido-error" role="alert">
                      {step1Errors.telefono}
                    </span>
                  )}
                </div>
              </div>

              <fieldset className="pedido-radio-group">
                <legend>Tipo de entrega *</legend>
                <div className="pedido-radio-options">
                  <label className="pedido-radio-label">
                    <input
                      type="radio"
                      name="tipoEntrega"
                      value="entrega"
                      checked={step1.tipoEntrega === 'entrega'}
                      onChange={handleStep1Change}
                    />
                    <span className="radio-custom"></span>
                    <FaTruck size={20} />
                    <span>Entrega a domicilio</span>
                  </label>
                  <label className="pedido-radio-label">
                    <input
                      type="radio"
                      name="tipoEntrega"
                      value="recoleccion"
                      checked={step1.tipoEntrega === 'recoleccion'}
                      onChange={handleStep1Change}
                    />
                    <span className="radio-custom"></span>
                    <FaStore size={20} />
                    <span>Recolección en sucursal</span>
                  </label>
                </div>
              </fieldset>

              <fieldset className="pedido-radio-group">
                <legend>Sucursal *</legend>
                <div className="pedido-radio-options">
                  {SUCURSAL_OPCIONES.map((s) => (
                    <label key={s.value} className="pedido-radio-label">
                      <input
                        type="radio"
                        name="sucursal"
                        value={s.value}
                        checked={step1.sucursal === s.value}
                        onChange={handleStep1Change}
                      />
                      <span className="radio-custom"></span>
                      <span>{s.label}</span>
                    </label>
                  ))}
                </div>
                {step1Errors.sucursal && (
                  <span className="pedido-error" role="alert">
                    {step1Errors.sucursal}
                  </span>
                )}
              </fieldset>

              {step1.tipoEntrega === 'entrega' && (
                <div className="pedido-field">
                  <label htmlFor="direccion">Dirección de entrega *</label>
                  <textarea
                    id="direccion"
                    name="direccion"
                    maxLength={300}
                    value={step1.direccion}
                    onChange={handleStep1Change}
                    required
                    placeholder="Calle, número, colonia, código postal, referencias..."
                    rows={3}
                    aria-invalid={!!step1Errors.direccion}
                    aria-describedby={step1Errors.direccion ? 'direccion-error' : undefined}
                  />
                  {step1Errors.direccion && (
                    <span id="direccion-error" className="pedido-error" role="alert">
                      {step1Errors.direccion}
                    </span>
                  )}
                </div>
              )}
            </fieldset>
          )}

          {/* Paso 2: Matriz de productos */}
          {step === 2 && (
            <fieldset className="pedido-fieldset">
              <legend>Paso 2: Productos y especificaciones</legend>
              <div className="pedido-table-wrapper">
                <table className="pedido-table">
                  <thead>
                    <tr>
                      <th>Corte / Producto *</th>
                      <th>Presentación / Especificación *</th>
                      <th>Cantidad *</th>
                      <th>Unidad</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {productos.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <input
                            type="text"
                            maxLength={100}
                            value={p.corte}
                            onChange={(e: any) => handleProductoChange(p.id, 'corte', e.target.value)}
                            placeholder="Ej. Lomo, Pierna, etc"
                            required
                            aria-invalid={!!productoErrors[p.id]?.corte}
                          />
                          {productoErrors[p.id]?.corte && (
                            <span className="pedido-error" role="alert">
                              {productoErrors[p.id].corte}
                            </span>
                          )}
                        </td>
                        <td>
                          <input
                            type="text"
                            maxLength={100}
                            value={p.presentacion}
                            onChange={(e: any) => handleProductoChange(p.id, 'presentacion', e.target.value)}
                            placeholder="Ej. Medallones, al vacío"
                            required
                            aria-invalid={!!productoErrors[p.id]?.presentacion}
                          />
                          {productoErrors[p.id]?.presentacion && (
                            <span className="pedido-error" role="alert">
                              {productoErrors[p.id].presentacion}
                            </span>
                          )}
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={p.cantidad}
                            onChange={(e: any) => handleProductoChange(p.id, 'cantidad', e.target.value)}
                            required
                            placeholder="0"
                            aria-invalid={!!productoErrors[p.id]?.cantidad}
                          />
                          {productoErrors[p.id]?.cantidad && (
                            <span className="pedido-error" role="alert">
                              {productoErrors[p.id].cantidad}
                            </span>
                          )}
                        </td>
                        <td>
                          <select
                            value={p.unidad}
                            onChange={(e: any) => handleProductoChange(p.id, 'unidad', e.target.value)}
                          >
                            <option value="kg">Kg</option>
                            <option value="g">g</option>
                            <option value="pza">Pieza</option>
                            <option value="caja">Caja</option>
                          </select>
                        </td>
                        <td className="pedido-actions">
                          {productos.length > 1 && (
                            <button
                              type="button"
                              className="btn-icon danger"
                              onClick={() => removeProducto(p.id)}
                              aria-label="Eliminar producto"
                            >
                              <FaTrash size={18} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="pedido-table-actions">
                <button type="button" className="btn-secondary" onClick={addProducto}>
                  <FaPlus size={18} />
                  Agregar producto
                </button>
              </div>
            </fieldset>
          )}

          {/* Paso 3: Entrega y pago */}
          {step === 3 && (
            <fieldset className="pedido-fieldset">
              <legend>Paso 3: Entrega, pago y observaciones</legend>
              <div className="pedido-grid">
                <div className="pedido-field">
                  <label htmlFor="fechaEntrega">Fecha de entrega *</label>
                  <div className="pedido-date">
                    <FaCalendarDays size={18} />
                    <input
                      type="date"
                      id="fechaEntrega"
                      name="fechaEntrega"
                      value={step3.fechaEntrega}
                      onChange={handleStep3Change}
                      required
                      min={new Date().toISOString().split('T')[0]}
                      aria-invalid={!!step3Errors.fechaEntrega}
                      aria-describedby={step3Errors.fechaEntrega ? 'fechaEntrega-error' : undefined}
                    />
                  </div>
                  {step3Errors.fechaEntrega && (
                    <span id="fechaEntrega-error" className="pedido-error" role="alert">
                      {step3Errors.fechaEntrega}
                    </span>
                  )}
                </div>
                <div className="pedido-field">
                  <label htmlFor="ventanaHoraria">Ventana horaria *</label>
                  <select
                    id="ventanaHoraria"
                    name="ventanaHoraria"
                    value={step3.ventanaHoraria}
                    onChange={handleStep3Change}
                    required
                    aria-invalid={!!step3Errors.ventanaHoraria}
                    aria-describedby={step3Errors.ventanaHoraria ? 'ventanaHoraria-error' : undefined}
                  >
                    <option value="">Selecciona horario</option>
                    <option value="08:00-10:00">08:00 - 10:00</option>
                    <option value="10:00-12:00">10:00 - 12:00</option>
                    <option value="12:00-14:00">12:00 - 14:00</option>
                    <option value="14:00-16:00">14:00 - 16:00</option>
                  </select>
                  {step3Errors.ventanaHoraria && (
                    <span id="ventanaHoraria-error" className="pedido-error" role="alert">
                      {step3Errors.ventanaHoraria}
                    </span>
                  )}
                </div>
              </div>

              <div className="pedido-field">
                <label htmlFor="metodoPago">Método de pago *</label>
                <select
                  id="metodoPago"
                  name="metodoPago"
                  value={step3.metodoPago}
                  onChange={handleStep3Change}
                >
                  <option value="transferencia">Transferencia bancaria</option>
                  <option value="efectivo">Efectivo en entrega</option>
                  <option value="tarjeta">Tarjeta (terminal en sucursal)</option>
                </select>
              </div>

              <div className="pedido-field">
                <label htmlFor="observaciones">Observaciones especiales</label>
                <textarea
                  id="observaciones"
                  name="observaciones"
                  maxLength={1000}
                  value={step3.observaciones}
                  onChange={handleStep3Change}
                  placeholder="Instrucciones de corte, referencias de entrega, etc."
                  rows={4}
                />
              </div>
            </fieldset>
          )}

          {step === 3 && <Turnstile key={intento} onToken={setToken} />}

          {/* Navegación entre pasos */}
          <div className="pedido-nav">
            {step > 1 && (
              <button type="button" className="btn-secondary" onClick={prevStep}>
                <FaArrowLeft size={18} />
                Anterior
              </button>
            )}
            {step < 3 ? (
              <button type="button" className="btn-primary" onClick={nextStep}>
                Siguiente <FaArrowRight size={18} />
              </button>
            ) : (
              <button type="submit" className="btn-primary" disabled={sending || !token}>
                <FaPaperPlane size={18} />
                Enviar pedido
              </button>
            )}
          </div>
        </form>
        <Toast toast={toast} onClose={() => setToast(null)} />
      </div>
    </section>
  )
}
