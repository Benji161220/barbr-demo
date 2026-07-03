// ============================================================================
// Cliente Supabase SIMULADO (demo sin backend).
// ----------------------------------------------------------------------------
// Reemplaza a `@supabase/supabase-js`. Solo implementa la superficie que usa la
// app: auth (sesión demo en localStorage) y canales realtime (no-op). Así la UI
// funciona idéntica sin conexión a ningún servidor ni claves.
// ============================================================================
import { getSession, onAuthChange, demoSignOut } from './demoStore'

const noopChannel = {
  on() { return this },
  subscribe() { return this },
}

export const supabase = {
  auth: {
    async getSession() {
      return { data: { session: getSession() }, error: null }
    },
    onAuthStateChange(cb) {
      const unsubscribe = onAuthChange(cb)
      return { data: { subscription: { unsubscribe } } }
    },
    async signOut() {
      demoSignOut()
      return { error: null }
    },
  },
  channel() { return noopChannel },
  removeChannel() { /* no-op: sin realtime en la demo */ },
}
