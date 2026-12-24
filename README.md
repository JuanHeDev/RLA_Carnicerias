# 🥩 Carnicerías RLA

**Sitio web oficial de Carnicerías RLA**: presentación de la carnicería, sucursales, formulario de pedidos mayoristas, encuesta de satisfacción y un panel interno para que el equipo revise pedidos, encuestas y quejas en tiempo real.

![Preact](https://img.shields.io/badge/Preact-10-673AB8?logo=preact&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ECF8E?logo=supabase&logoColor=white)

---

## ✨ Características

### Para clientes
- 🏠 **Inicio** con nuestra historia, misión, visión y equipo.
- 📍 **Sucursales**: Hidalgo, Pino Suárez y Boulevard, con teléfonos y ubicación.
- 🧾 **Pedidos mayoristas en 3 pasos**: datos del negocio, productos y especificaciones, y entrega y pago.
  - Teléfono con lada (+52 MX o +1 EE. UU.) y validación de 10 dígitos.
  - Entrega a domicilio o recolección en sucursal.
  - Selección de sucursal obligatoria.
- ⭐ **Encuesta de satisfacción** de 5 preguntas, con opción de reportar una **queja**.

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
│   ├── lib/
│   │   ├── auth.ts       # Sesión (Supabase Auth por REST)
│   │   └── supabase.ts   # Insertar y consultar filas por REST
│   └── *.css             # Estilos por sección
└── supabase/
    └── migrations/       # Tablas, políticas RLS y roles
```

---

## 🚀 Puesta en marcha

### Requisitos
- Node.js 20 o superior
- [pnpm](https://pnpm.io/) (el proyecto incluye `pnpm-lock.yaml`)
- Un proyecto de Supabase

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

En tu proyecto de Supabase, aplica las migraciones de `supabase/migrations/` en orden (por ejemplo con `supabase db push`, o pegándolas en el SQL Editor).

### 4. Ejecutar en local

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

---

## 🗄️ Modelo de datos

| Tabla | Quién escribe | Quién lee |
|-------|---------------|-----------|
| `pedidos` | Cualquier visitante (formulario) | Administración: todos. Sucursal: solo los suyos. |
| `encuestas` | Cualquier visitante | Administración: todas. Sucursal: solo las suyas. |
| `quejas` | Cualquier visitante | Administración: todas. Sucursal: solo las suyas. |
| `admins` | Dashboard de Supabase | Función `es_admin()` |
| `sucursal_usuarios` | Dashboard de Supabase | Función `mi_sucursal()` |

Las políticas de **Row Level Security** hacen el control de acceso: aunque alguien llame la API directamente, solo ve lo que su rol permite.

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
- [ ] Sucursal visible en la tabla de pedidos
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
