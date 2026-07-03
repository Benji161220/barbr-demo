// ============================================================================
// Store de DEMO — reemplaza al backend (Supabase) por localStorage + memoria.
// ----------------------------------------------------------------------------
// Autenticación SIMULADA: cualquier correo/contraseña inicia sesión. No hay
// servidor, no se envía nada a ningún sitio; todo vive en el navegador y se
// puede borrar en cualquier momento. Pensado solo para enseñar la interfaz.
// ============================================================================

const K = {
  auth: 'barbr_demo_auth',
  profile: 'barbr_demo_profile',
  citas: 'barbr_demo_citas',
  fav: 'barbr_demo_favorites',
  wait: 'barbr_demo_waitlist',
  reviews: 'barbr_demo_reviews',
  tickets: 'barbr_demo_tickets',
  supportSeen: 'barbr_demo_support_seen',
}

export const uid = () =>
  (crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(16).slice(2)}`)

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* ignore */ }
}

// --------------------------------------------------------------- Autenticación
let listeners = []
const notify = (event) => {
  const session = getSession()
  listeners.forEach((cb) => { try { cb(event, session) } catch { /* ignore */ } })
}

export function getUser() {
  return read(K.auth, null)
}
export function getSession() {
  const user = getUser()
  return user ? { user } : null
}
export function onAuthChange(cb) {
  listeners.push(cb)
  return () => { listeners = listeners.filter((x) => x !== cb) }
}

// Cualquier credencial vale (demo). Deriva nombre del email si no hay metadata.
function makeUser(email, meta = {}) {
  const clean = (email || 'invitado@demo.barbr').trim()
  const name = meta.name || clean.split('@')[0] || 'Invitado'
  return { id: uid(), email: clean, user_metadata: { name, phone: meta.phone || '' } }
}

export function demoSignIn(email) {
  const user = makeUser(email)
  write(K.auth, user)
  notify('SIGNED_IN')
  return user
}
export function demoSignUp(email, meta) {
  const user = makeUser(email, meta)
  write(K.auth, user)
  // Perfil inicial con los datos del registro.
  write(K.profile, { name: meta?.name || user.user_metadata.name, phone: meta?.phone || '', photo_url: '', notes: '' })
  notify('SIGNED_IN')
  return user
}
export function demoSignOut() {
  localStorage.removeItem(K.auth)
  notify('SIGNED_OUT')
}
export function demoUpdateUser(patch) {
  const user = getUser()
  if (!user) return
  if (patch?.data?.name) user.user_metadata.name = patch.data.name
  write(K.auth, user)
}

// ------------------------------------------------------------------- Colecciones
export const store = {
  getProfile: () => read(K.profile, { name: '', phone: '', photo_url: '', notes: '' }),
  setProfile: (p) => write(K.profile, { ...store.getProfile(), ...p }),

  getCitas: () => read(K.citas, []),
  setCitas: (list) => write(K.citas, list),

  getFavorites: () => read(K.fav, []),
  setFavorites: (list) => write(K.fav, list),

  getWaitlist: () => read(K.wait, []),
  setWaitlist: (list) => write(K.wait, list),

  getReviews: () => read(K.reviews, {}),
  setReviews: (map) => write(K.reviews, map),

  getTickets: () => read(K.tickets, []),
  setTickets: (list) => write(K.tickets, list),

  getSupportSeen: () => read(K.supportSeen, 0),
  setSupportSeen: (ts) => write(K.supportSeen, ts),
}
