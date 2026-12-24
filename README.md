# 🥩 Carnicerías RLA

**Sitio web oficial de Carnicerías RLA**: presentación de la carnicería, sucursales, formulario de pedidos mayoristas, encuesta de satisfacción y un panel interno para que el equipo revise pedidos, encuestas y quejas.

![Preact](https://img.shields.io/badge/Preact-10-673AB8?logo=preact&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ECF8E?logo=supabase&logoColor=white)
![Cloudflare Turnstile](https://img.shields.io/badge/Cloudflare-Turnstile-F38020?logo=cloudflare&logoColor=white)

---

## ✨ Características

### Para clientes
- 🏠 **Inicio** con nuestra historia, misión, visión, valores y equipo, carrusel de procesados y galería de productos.
- 📍 **Sucursales**: Hidalgo, Pino Suárez y Boulevard, con dirección, teléfonos, enlace y código QR de WhatsApp. Los tres WhatsApp también están en el pie de página.
- 🧾 **Pedidos mayoristas en 3 pasos**: datos del negocio, productos y especificaciones, y entrega y pago.
  - Teléfono con lada (+52 MX o +1 EE. UU.) y validación de 10 dígitos.
  - Entrega a domicilio o recolección en sucursal.
  - Selección de sucursal obligatoria.
- ⭐ **Encuesta de satisfacción** de 4 preguntas, con opción de reportar una **queja**.

### Para el equipo (panel de administración)
- 🔐 **Inicio de sesión** con Supabase Auth. Las cuentas las crea el administrador.
- 👑 **Roles**:
  - **Administración**: ve pedidos, encuestas y quejas de todas las sucursales.
  - **Sucursal**: ve solo los pedidos, encuestas y quejas de su sucursal.
- 🔎 **Filtros** por fecha específica, rango de fechas y nombre de cliente, con búsqueda libre.
- 📄 **Paginación** de 10 registros por página.
- 🔔 **Avisos de pedidos nuevos** mientras el panel está abierto, con notificación de escritorio opcional.
- 📱 Vista de **tarjetas en móvil**, para revisar desde el teléfono sin deslizar tablas.

---

## 🧱 Stack

| Capa | Tecnología |
|------|------------|
| Interfaz | [Preact](https://preactjs.com/) + TypeScript |
| Build y dev server | [Vite](https://vitejs.dev/) |
| Íconos | [react-icons](https://react-icons.github.io/react-icons/) |
| Base de datos y autenticación | [Supabase](https://supabase.com/) (PostgreSQL, Auth, Row Level Security) |
| Protección contra spam | [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) + Supabase Edge Function |
| Imágenes | Supabase Storage (bucket público `imagenes`) |
| Hosting | Cloudflare (`wrangler.jsonc`) |
| Estilos | CSS propio, sin frameworks |

No usa SDK de Supabase: las llamadas se hacen directo a su API REST con `fetch`.

---

## 📁 Estructura

```
rla-carnicerias/
├── index.html            # Inicio
├── pedido/               # Formulario de pedidos mayoristas
├── satisfaccion/         # Encuesta de satisfacción y quejas
├── sucursales/           # Sucursales
├── acceso/               # Inicio de sesión y panel de administración
├── src/
│   ├── app.tsx           # Componentes de las páginas públicas
│   ├── acceso-page.tsx   # Login y panel
│   ├── admin-panel.tsx   # Tablas, filtros, paginación y avisos
│   ├── turnstile.tsx     # Widget de verificación (clave del sitio)
│   ├── lib/
│   │   ├── auth.ts       # Sesión (Supabase Auth por REST)
│   │   └── supabase.ts   # Enviar formularios y consultar filas
│   └── *.css             # Estilos por sección
└── supabase/
    ├── config.toml       # Configuración de la Edge Function
    ├── functions/
    │   └── enviar-formulario/  # Verifica Turnstile y guarda
    └── migrations/       # Tablas, políticas RLS, validaciones y bucket
```

---

## 🚀 Puesta en marcha

### Requisitos
- Node.js 20 o superior
- [pnpm](https://pnpm.io/) (el proyecto incluye `pnpm-lock.yaml`)
- Un proyecto de Supabase
- Un widget de Cloudflare Turnstile

### 1. Instalar dependencias

```bash
pnpm install
```

### 2. Configurar variables de entorno

Copia `.env.example` a `.env.local` y completa los datos de tu proyecto de Supabase:

```bash
cp .env.example .env.local
```

```env
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
```

> 🔒 La clave es la **publishable** (pública). Nunca pongas la `service_role` en el frontend.

### 3. Crear la base de datos

Aplica las migraciones de `supabase/migrations/` en orden (con `supabase db push` o pegándolas en el SQL Editor).

> ⚠️ En un proyecto nuevo, antes de aplicarlas cambia el `user_id` del administrador inicial en `20261208010000_admins_lectura.sql` y los correos de sucursal en `20261210010000_roles_sucursales.sql`. Las cuentas deben existir primero en Authentication.

### 4. Configurar Turnstile y la Edge Function

1. En Cloudflare → **Turnstile**, crea un widget con tu dominio y `localhost`.
2. Pon la **clave del sitio** en `src/turnstile.tsx`.
3. En Supabase → **Edge Functions → Secrets**, guarda la clave secreta como `TURNSTILE_SECRET_KEY`. No la subas al repositorio.
4. Publica la función:

```bash
supabase functions deploy enviar-formulario
```

Sin la función y el secreto, los formularios no se pueden enviar.

### 5. Subir las imágenes

El sitio lee las fotos del bucket `imagenes`, en las carpetas `Equipo/`, `Fachadas/`, `Procesados/`, `Productos/` y `QR/`. Los nombres de archivo están en `src/app.tsx`: una foto nueva hay que agregarla ahí. Al reemplazar una con el mismo nombre, el navegador puede seguir mostrando la anterior un rato; para evitarlo, añade o sube el `?v=` en su ruta. El logo va en el código (`src/assets/logo.webp`).

### 6. Ejecutar en local

```bash
pnpm dev
```

Abre [http://localhost:5173](http://localhost:5173).

---

## 🛠️ Scripts

| Comando | Qué hace |
|---------|----------|
| `pnpm dev` | Servidor de desarrollo con recarga en caliente |
| `pnpm build` | Verifica tipos con `tsc` y genera la versión de producción en `dist/` |
| `pnpm preview` | Sirve localmente la carpeta `dist/` |
| `node --test supabase/functions/enviar-formulario/handler.test.ts` | Pruebas de la Edge Function (Node 24) |

---

## ☁️ Publicar

El sitio se sirve desde `dist/` en Cloudflare. Las variables `VITE_*` deben estar definidas al compilar. La función y las migraciones se publican en Supabase por separado.

Si un cambio toca ambos lados, publica en este orden: función, sitio y, al final, las migraciones que quiten permisos.

---

## 🗄️ Modelo de datos

| Tabla | Quién escribe | Quién lee |
|-------|---------------|-----------|
| `pedidos` | Visitantes, vía `enviar-formulario` (Turnstile) | Administración: todos. Sucursal: solo los suyos. |
| `encuestas` | Visitantes, vía `enviar-formulario` (Turnstile) | Administración: todas. Sucursal: solo las suyas. |
| `quejas` | Visitantes, vía `enviar-formulario` (Turnstile) | Administración: todas. Sucursal: solo las suyas. |
| `admins` | Dashboard de Supabase | Función `es_admin()` |
| `sucursal_usuarios` | Dashboard de Supabase | Función `mi_sucursal()` |

Las políticas de **Row Level Security** hacen el control de acceso: aunque alguien llame la API directamente, solo ve lo que su rol permite.

---

## 🛡️ Seguridad

- **Sin escritura pública:** los visitantes no pueden insertar directo en las tablas. La función `enviar-formulario` verifica Turnstile y guarda solo las columnas permitidas.
- **Validación en la base:** restricciones sobre longitudes, teléfono, productos, sucursal y opciones. Si cambias las opciones de un formulario (horarios, métodos de pago, unidades, tipos de queja, aspectos de calidad), añade una migración o los envíos fallarán.
- **Imágenes:** el bucket es público por URL, pero solo un administrador puede listar, subir o borrar archivos.
- **Límite:** Turnstile frena bots, no envíos hechos a mano.

---

## 👥 Cómo dar acceso a una persona

1. En **Supabase → Authentication → Users**, crea la cuenta con correo y contraseña.
2. Según el rol:
   - **Administración**: agrega su `user_id` a la tabla `admins`.
   - **Sucursal**: agrega una fila en `sucursal_usuarios` con `hidalgo`, `pino_suarez` o `boulevard`.

```sql
-- Administrador
insert into public.admins (user_id)
select id from auth.users where email = 'correo@ejemplo.com';

-- Cuenta de sucursal
insert into public.sucursal_usuarios (user_id, sucursal)
select id, 'hidalgo' from auth.users where email = 'hidalgo@ejemplo.com';
```

---

## 🗺️ Rutas

| Ruta | Página |
|------|--------|
| `/` | Inicio |
| `/pedido/` | Formulario de pedidos |
| `/satisfaccion/` | Encuesta y quejas |
| `/sucursales/` | Sucursales |
| `/acceso/` | Inicio de sesión y panel |

---

## 🧭 Roadmap

- [ ] Actualización en tiempo real del panel (Supabase Realtime)
- [ ] Exportar pedidos a CSV
- [ ] Calendario de fechas de entrega

---

## 🤝 Contribuir

1. Haz un fork y crea tu rama: `git checkout -b mi-cambio`
2. Confirma tus cambios y verifica que `pnpm build` pase.
3. Abre un Pull Request describiendo qué cambia y por qué.

---

<p align="center">
  <strong>Carnicerías RLA</strong> · <em>Calidad y economía a tu alcance</em> 🐷
</p>
