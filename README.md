# Barbr — Portal de reservas (demo frontend)

Demo **solo frontend** del portal de clientes de **Barbr**, un SaaS de reservas
para barberías. Los clientes buscan barberías, exploran su ficha (equipo,
servicios, galería, reseñas, horarios) y reservan cita online paso a paso.

> ⚠️ **Es una demo para portfolio.** No hay backend ni base de datos: los datos
> de las barberías son ficticios y las reservas, favoritos y el perfil se
> guardan **solo en tu navegador** (`localStorage`). La autenticación está
> simulada: **entra con cualquier correo y contraseña**. Nada se envía a ningún
> servidor.

## ✨ Qué se puede probar

- **Explorar barberías** con buscador por nombre y filtro por ciudad.
- **Ficha de barbería**: hero, equipo, servicios (con precio y duración),
  galería, reseñas, horarios y contacto.
- **Reserva en 3 pasos**: barbero → servicio → fecha y hora, con **calendario**
  y **huecos reservables reales** calculados según el horario del local, el
  intervalo de reserva y la duración del servicio.
  - Elegir **"Cualquiera"** asigna automáticamente un barbero libre.
  - Soporta **turnos partidos** (mañana/tarde) e **intervalos personalizados**
    (p. ej. La Navaja abre en dos tramos con turnos de 20 min).
  - Cada barbero puede ofrecer **solo ciertos servicios** (p. ej. Rubén Herreros).
- **Mis citas**: ver, reprogramar y cancelar; **valorar** con reseña.
- **Lista de espera** cuando un día está completo.
- **Favoritos**, **perfil** editable con foto, **soporte** con FAQ y **modo oscuro**.
- Diseño **responsive** (móvil-first) con animaciones.

## 🛠️ Stack

- **React 19** + **Vite**
- **Framer Motion** (animaciones)
- **Lucide** (iconos)
- CSS vanilla con variables (design tokens, sin frameworks de UI)

Sin dependencias de backend: la capa de datos
([`src/lib/queries.js`](src/lib/queries.js)) es un mock sobre datos estáticos
([`src/lib/demoData.js`](src/lib/demoData.js)) y `localStorage`
([`src/lib/demoStore.js`](src/lib/demoStore.js)).

## 🚀 Arranque

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de producción en dist/
```

## 📁 Estructura

```
src/
├── App.jsx            # Toda la app (portal + ficha + reserva + perfil)
├── App.css            # Estilos
├── components/        # PhoneInput, ImageCropper, SupportSheet
└── lib/
    ├── demoData.js    # Catálogo ficticio de 6 barberías
    ├── demoStore.js   # Sesión + persistencia en localStorage
    ├── queries.js     # Capa de datos (mock, misma API que la versión real)
    └── supabase.js    # Cliente simulado (auth + realtime no-op)
```

## ℹ️ Sobre el proyecto completo

Esta demo es **una parte** de un SaaS mayor que incluye, además del portal de
clientes, un **panel para barberos** (agenda, clientes, pagos, lista de espera)
y un **panel de superadmin**, con backend real en **Supabase** (PostgreSQL, RLS,
autenticación y almacenamiento). Este repositorio publica únicamente el portal
de clientes en modo demo, sin datos ni credenciales reales.
