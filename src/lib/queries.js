// ============================================================================
// Capa de datos de DEMO (sin backend).
// ----------------------------------------------------------------------------
// Mismas funciones y formas de retorno que la versión real (que hablaba con
// Supabase), pero servidas desde datos estáticos (demoData.js) y localStorage
// (demoStore.js). La UI (App.jsx) no cambia: importa exactamente lo mismo.
// ============================================================================
import { RAW_BARBERIAS } from './demoData'
import {
  getUser, demoSignIn, demoSignUp, demoUpdateUser, store, uid,
} from './demoStore'

// Simula la latencia de red para que los "cargando…" se aprecien.
const wait = (ms = 180) => new Promise((r) => setTimeout(r, ms))

// ===================== TRANSFORMACIÓN DEL CATÁLOGO =====================
const DIA_CORTO = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

function rowIntervals(r) {
  if (Array.isArray(r?.intervals) && r.intervals.length) {
    return r.intervals.map((x) => ({ open: x.open || '09:00', close: x.close || '20:00' }))
  }
  return [{ open: r?.open_time || '09:00', close: r?.close_time || '20:00' }]
}

function normalizeBusinessHours(rows) {
  const byDay = new Map((rows || []).map((r) => [r.weekday, r]))
  return Array.from({ length: 7 }, (_, wd) => {
    const r = byDay.get(wd)
    const iv = r ? rowIntervals(r) : [{ open: '09:00', close: '20:00' }]
    return { weekday: wd, closed: r ? !!r.closed : false, intervals: iv, open: iv[0].open, close: iv[iv.length - 1].close }
  })
}

const dayIntervals = (d) => (d && d.intervals && d.intervals.length ? d.intervals : (d ? [{ open: d.open || '09:00', close: d.close || '20:00' }] : []))

function businessHoursToDisplay(rows) {
  const days = normalizeBusinessHours(rows)
  const fmt = (d) => dayIntervals(d).map((iv) => `${iv.open} - ${iv.close}`).join(', ')
  const sig = (d) => (d.closed ? 'X' : fmt(d))
  const out = []
  let i = 0
  while (i < 7) {
    let j = i
    while (j + 1 < 7 && sig(days[j + 1]) === sig(days[i])) j++
    const dias = i === j ? DIA_CORTO[i] : `${DIA_CORTO[i]} - ${DIA_CORTO[j]}`
    const horas = days[i].closed ? 'Cerrado' : fmt(days[i])
    out.push({ dias, horas })
    i = j + 1
  }
  return out
}

function mapBarberia(s) {
  return {
    id: s.id,
    name: s.name,
    logo: s.logo,
    slogan: s.slogan,
    address: s.address,
    city: s.city,
    phone: s.phone,
    instagram: s.instagram,
    rating: s.rating,
    reviews: s.reviews,
    bgImage: s.bg_image,
    mensaje: s.mensaje,
    slotInterval: s.slot_interval || 30,
    businessHours: normalizeBusinessHours(s.business_hours),
    horarios: businessHoursToDisplay(s.business_hours),
    peluqueros: (s.peluqueros || [])
      .filter((p) => p.active !== false)
      .sort((a, b) => (a.sort_order ?? 1e9) - (b.sort_order ?? 1e9) || a.id - b.id)
      .map((p) => ({
        ...p,
        serviceIds: (p.peluquero_servicios || []).map((r) => r.servicio_id),
        hoursDays: (p.peluquero_hours && p.peluquero_hours.length) ? normalizeBusinessHours(p.peluquero_hours) : null,
      })),
    servicios: (s.servicios || [])
      .filter((sv) => sv.active !== false)
      .map((sv) => ({
        id: sv.id,
        name: sv.name,
        price: sv.price,
        ...(sv.price_label ? { priceLabel: sv.price_label } : {}),
        duration: sv.duration,
        desc: sv.descr,
        barberIds: (sv.peluquero_servicios || []).map((r) => r.peluquero_id),
      })),
    gallery: (s.gallery || []).map((g) => g.url),
    resenas: s.resenas || [],
  }
}

// Catálogo transformado (clon por barbería para no mutar los datos base).
export async function fetchBarberias() {
  await wait()
  return RAW_BARBERIAS.map((s) => mapBarberia(JSON.parse(JSON.stringify(s))))
}

const getBarberia = (id) => {
  const raw = RAW_BARBERIAS.find((b) => b.id === id)
  return raw ? mapBarberia(JSON.parse(JSON.stringify(raw))) : null
}

// ===================== HORAS RESERVABLES =====================
export function genTimeSlots(barberia, fecha, durationMin = 30, daysOverride = null) {
  if (!barberia || !fecha) return []
  const days = daysOverride || barberia.businessHours || normalizeBusinessHours(null)
  const wd = (new Date(fecha + 'T00:00:00').getDay() + 6) % 7
  const d = days[wd]
  if (!d || d.closed) return []
  const toM = (t) => { const [a, b] = (t || '').split(':'); return (+a) * 60 + (+b || 0) }
  const toHHMM = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  const step = barberia.slotInterval || 30
  const dur = durationMin || step
  const slots = []
  for (const iv of dayIntervals(d)) {
    const open = toM(iv.open), close = toM(iv.close)
    for (let m = open; m + dur <= close; m += step) slots.push(toHHMM(m))
  }
  return Array.from(new Set(slots)).sort()
}

const toMin = (t) => { const [a, b] = (t || '').split(':'); return (+a) * 60 + (+b || 0) }

// ¿El barbero B puede hacer el servicio S? (regla combinada: sin asignar en
// cualquiera de los dos lados = sin restricción).
function canDo(barber, servicio) {
  if (!servicio) return true
  const sB = servicio.barberIds || []
  const bS = barber.serviceIds || []
  return sB.length === 0 || bS.length === 0 || sB.includes(barber.id) || bS.includes(servicio.id)
}

// Citas que ocupan hueco (no canceladas) de una barbería en una fecha.
const citasDe = (barberiaId, fecha) =>
  store.getCitas().filter((c) => c.barberia_id === barberiaId && c.fecha === fecha && c.status !== 'cancelled')

const overlaps = (start, dur, cStart, cDur) => start < cStart + cDur && cStart < start + dur

const barberBusy = (barberiaId, fecha, barberId, startMin, dur) =>
  citasDe(barberiaId, fecha).some((c) => c.peluquero_id === barberId && overlaps(startMin, dur, toMin(c.hora), c.duration || 30))

export async function fetchAvailableHours(barberiaId, fecha, horas, peluqueroId = null, duracion = 30, servicioId = null) {
  await wait(120)
  const b = getBarberia(barberiaId)
  if (!b) return horas || []
  const dur = duracion || 30
  const servicio = (b.servicios || []).find((s) => s.id === servicioId) || null
  if (peluqueroId != null && peluqueroId !== 'any') {
    return (horas || []).filter((h) => !barberBusy(barberiaId, fecha, peluqueroId, toMin(h), dur))
  }
  // "Cualquiera": hueco libre si algún barbero elegible está libre.
  const elegibles = (b.peluqueros || []).filter((p) => canDo(p, servicio))
  return (horas || []).filter((h) => elegibles.some((p) => !barberBusy(barberiaId, fecha, p.id, toMin(h), dur)))
}

// Elige un barbero concreto para "Cualquiera": elegible, libre y con menos citas.
function pickBarbero(barberia, fecha, hora, dur, servicioId) {
  const servicio = (barberia.servicios || []).find((s) => s.id === servicioId) || null
  const start = toMin(hora)
  const libres = (barberia.peluqueros || [])
    .filter((p) => canDo(p, servicio))
    .filter((p) => !barberBusy(barberia.id, fecha, p.id, start, dur))
  if (!libres.length) return null
  const cargaHoy = (id) => citasDe(barberia.id, fecha).filter((c) => c.peluquero_id === id).length
  libres.sort((a, b) => cargaHoy(a.id) - cargaHoy(b.id) || (a.sort_order ?? 0) - (b.sort_order ?? 0))
  return libres[0]
}

// ===================== AUTH (demo) =====================
export async function signUp({ email, password, name, phone }) {
  await wait()
  const user = demoSignUp(email, { name, phone })
  return { user, session: { user } }
}
export async function signIn({ email }) {
  await wait()
  const user = demoSignIn(email)
  return { user, session: { user } }
}
export async function signOut() { await wait(80) }
export async function emailForPhone(phone) {
  // Login por teléfono: en la demo cualquier teléfono tiene "cuenta".
  const digits = String(phone || '').replace(/\D/g, '')
  return digits ? `${digits}@demo.barbr` : null
}
export async function emailExists() { return true }
export async function resetPassword() { await wait(); /* sin correo en la demo */ }
export async function updatePassword() { await wait(); /* no-op en la demo */ }

// ===================== FAVORITOS =====================
export async function fetchFavorites() {
  if (!getUser()) return []
  return store.getFavorites()
}
export async function addFavorite(barberiaId) {
  const list = store.getFavorites()
  if (!list.includes(barberiaId)) store.setFavorites([...list, barberiaId])
}
export async function removeFavorite(barberiaId) {
  store.setFavorites(store.getFavorites().filter((id) => id !== barberiaId))
}

// ===================== PERFIL =====================
export async function fetchMyProfile() {
  const user = getUser()
  if (!user) return null
  const p = store.getProfile()
  return { name: p.name || user.user_metadata?.name || '', phone: p.phone || '', photo_url: p.photo_url || '', email: user.email }
}
export async function updateMyProfile(patch) {
  store.setProfile(patch)
  if (patch?.name) demoUpdateUser({ data: { name: patch.name } })
  return store.getProfile()
}

// ===================== SOPORTE =====================
export async function insertSupportTicket({ subject, message }) {
  const user = getUser()
  if (!user) throw new Error('Debes iniciar sesión')
  const t = {
    id: uid(), subject, message, status: 'open',
    admin_response: null, responded_at: null, response_seen: true,
    created_at: new Date().toISOString(),
  }
  store.setTickets([t, ...store.getTickets()])
}
export async function fetchMySupportTickets() {
  if (!getUser()) return []
  return store.getTickets()
}
export async function countUnseenSupport() { return 0 }
export async function markSupportSeen() { store.setSupportSeen(Date.now()) }

// ===================== CITAS =====================
function mapMiCita(row) {
  return {
    id: row.id,
    barberia: row.barberia_name || '',
    barberiaId: row.barberia_id,
    servicio: row.servicio_name || '',
    precio: row.precio,
    barbero: row.barbero_name || 'Cualquiera',
    fecha: row.fecha,
    hora: row.hora,
    source: row.source || 'app',
    clientConfirmed: row.client_confirmed ?? null,
  }
}

export async function fetchMisCitas() {
  if (!getUser()) return []
  await wait(120)
  return store.getCitas()
    .filter((c) => c.status !== 'cancelled')
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
    .map(mapMiCita)
}

export async function createCita({ barberia, peluquero, servicio, fecha, hora, clienteName, clientePhone }) {
  const user = getUser()
  if (!user) throw new Error('Debes iniciar sesión para reservar')
  await wait()
  const b = getBarberia(barberia.id)
  const dur = servicio?.duration || 30
  const esCualquiera = !peluquero || peluquero.id === 'any'
  let assignedId = esCualquiera ? null : peluquero.id
  let assignedName = esCualquiera ? 'Cualquiera' : (peluquero.name || null)
  if (esCualquiera) {
    const picked = pickBarbero(b, fecha, hora, dur, servicio?.id ?? null)
    if (!picked) throw new Error('No hay barberos disponibles a esa hora')
    assignedId = picked.id
    assignedName = picked.name
  }
  const cita = {
    id: uid(),
    user_id: user.id,
    barberia_id: barberia.id,
    barberia_name: barberia.name,
    peluquero_id: assignedId,
    barbero_name: assignedName,
    servicio_id: servicio?.id ?? null,
    servicio_name: servicio?.name || null,
    precio: servicio?.price ?? null,
    duration: dur,
    fecha,
    hora,
    cliente_name: clienteName || null,
    cliente_phone: clientePhone || null,
    status: 'scheduled',
    source: 'app',
    client_confirmed: null,
  }
  store.setCitas([...store.getCitas(), cita])
  return mapMiCita(cita)
}

export async function updateCita(id, { fecha, hora }) {
  const list = store.getCitas()
  const next = list.map((c) => (c.id === id ? { ...c, fecha, hora } : c))
  store.setCitas(next)
  return mapMiCita(next.find((c) => c.id === id))
}

export async function deleteCita(id) {
  store.setCitas(store.getCitas().map((c) => (c.id === id ? { ...c, status: 'cancelled' } : c)))
}

export async function confirmCita(id) {
  store.setCitas(store.getCitas().map((c) => (c.id === id ? { ...c, client_confirmed: true } : c)))
}
export async function rejectCita(id) {
  store.setCitas(store.getCitas().map((c) => (c.id === id ? { ...c, status: 'cancelled' } : c)))
}

// ===================== RESEÑAS =====================
export async function fetchMyReviews() {
  if (!getUser()) return {}
  return store.getReviews()
}
export async function submitResena({ citaId, rating, texto }) {
  const map = store.getReviews()
  map[citaId] = { id: uid(), rating: Number(rating) || 0, texto: texto || '' }
  store.setReviews(map)
}
export async function updateResena(id, { rating, texto }) {
  const map = store.getReviews()
  for (const k of Object.keys(map)) {
    if (map[k].id === id) map[k] = { id, rating: Number(rating) || 0, texto: texto || '' }
  }
  store.setReviews(map)
}
export async function deleteResena(id) {
  const map = store.getReviews()
  for (const k of Object.keys(map)) if (map[k].id === id) delete map[k]
  store.setReviews(map)
}

// ===================== LISTA DE ESPERA =====================
export async function fetchMyWaitlist() {
  if (!getUser()) return []
  return store.getWaitlist().map((w) => ({
    id: w.id,
    barberia: w.barberia_name || '',
    barberiaId: w.barberia_id,
    servicio: w.servicio_name || '',
    fecha: w.fecha,
    franja: w.franja || 'Cualquier hora',
  }))
}
export async function joinWaitlist(barberiaId, servicioId, fecha) {
  const user = getUser()
  if (!user) throw new Error('Debes iniciar sesión')
  const list = store.getWaitlist()
  const dup = list.find((w) => w.barberia_id === barberiaId && w.fecha === fecha && w.servicio_id === (servicioId ?? null))
  if (dup) return null
  const b = getBarberia(barberiaId)
  const servicio = b?.servicios?.find((s) => s.id === servicioId)
  const row = {
    id: uid(), barberia_id: barberiaId, barberia_name: b?.name || '',
    servicio_id: servicioId ?? null, servicio_name: servicio?.name || '',
    fecha, franja: 'Cualquier hora',
  }
  store.setWaitlist([...list, row])
  return row.id
}
export async function leaveWaitlist(id) {
  store.setWaitlist(store.getWaitlist().filter((w) => w.id !== id))
}
