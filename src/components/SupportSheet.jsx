import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LifeBuoy, Send, CheckCircle2, X, ChevronDown, HelpCircle } from 'lucide-react';
import { insertSupportTicket, fetchMySupportTickets } from '../lib/queries';
import './SupportSheet.css';

const FAQ = [
  {
    q: '¿Cómo reservo una cita?',
    a: 'Entra en la barbería que quieras, pulsa reservar y elige barbero, servicio y una fecha y hora libres. Confirma y listo: verás la cita en "Mis citas".',
  },
  {
    q: '¿Qué pasa si elijo "Cualquiera" como barbero?',
    a: 'Te asignamos automáticamente un barbero disponible a esa hora (el que tenga menos carga ese día). Siempre acabas con un barbero concreto asignado, no queda "sin asignar".',
  },
  {
    q: '¿Puedo cancelar o cambiar mi cita?',
    a: 'Cancelar sí, desde "Mis citas". Para reprogramarla (cambiar día u hora) lo más rápido es avisar a la barbería, o bien cancelar y volver a reservar en el hueco que prefieras.',
  },
  {
    q: '¿Cómo pago la cita?',
    a: 'Depende de la barbería: algunas cobran en persona al ir (efectivo o tarjeta) y otras pueden pedirte el pago online. Si tienes dudas sobre el método, consúltalo con la barbería.',
  },
  {
    q: 'El día que quiero está completo, ¿qué hago?',
    a: 'Cuando un día no tiene huecos libres, en la pantalla de reserva aparece el botón "Apuntarme a la lista de espera". Si alguien cancela, la barbería recibe el aviso y puede ofrecerte ese hueco.',
  },
  {
    q: '¿Cómo funciona la lista de espera?',
    a: 'Te apuntas para un día y servicio concretos. Si se libera un hueco (por una cancelación), la barbería lo ve y puede contactarte para agendarte. No pierdes tu sitio mientras sigas apuntado.',
  },
  {
    q: '¿Por qué no me deja reservar cierto día u hora?',
    a: 'Puede que esa hora ya esté ocupada, que caiga fuera del horario de la barbería, que el barbero la haya bloqueado, o que sea una fecha fuera del periodo en el que la barbería está activa. Prueba con otra hora o barbero.',
  },
  {
    q: '¿Cómo marco una barbería como favorita?',
    a: 'Pulsa el corazón en la barbería. La encontrarás luego en tu sección de Favoritos para reservar más rápido.',
  },
  {
    q: '¿Cómo dejo una reseña?',
    a: 'Después de una cita puedes valorar la barbería con estrellas y un comentario desde tu perfil. Tu opinión ayuda a otros clientes y a la propia barbería.',
  },
  {
    q: '¿Cómo cambio mi foto o mis datos?',
    a: 'En tu perfil, pulsa "Editar" en Datos personales para cambiar nombre, correo o teléfono, y toca tu foto para actualizarla. Las imágenes admitidas son JPG, PNG o WebP.',
  },
  {
    q: 'He olvidado mi contraseña',
    a: 'En la pantalla de inicio de sesión pulsa "¿Olvidaste tu contraseña?" e introduce tu correo. Te enviaremos un enlace para restablecerla.',
  },
  {
    q: '¿Los horarios y precios que veo son definitivos?',
    a: 'Los gestiona cada barbería y pueden cambiar. La disponibilidad se actualiza en tiempo real, pero ante cualquier duda sobre un precio o servicio concreto, lo mejor es confirmarlo con la barbería.',
  },
];

const STATUS = {
  open: { label: 'Abierta', cls: 'open' },
  in_progress: { label: 'En curso', cls: 'progress' },
  closed: { label: 'Resuelta', cls: 'closed' },
};

function timeAgo(iso) {
  if (!iso) return '';
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'ahora';
  const m = Math.floor(s / 60); if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60); if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24); if (d < 30) return `hace ${d} d`;
  return new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
}

export default function SupportSheet({ open, onClose }) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [faqOpen, setFaqOpen] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    fetchMySupportTickets()
      .then(setTickets)
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { if (open) { load(); setSent(false); setError(''); } }, [open, load]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!subject.trim() || !message.trim()) { setError('Rellena el asunto y el mensaje.'); return; }
    setSending(true);
    try {
      await insertSupportTicket({ subject: subject.trim(), message: message.trim() });
      setSubject(''); setMessage(''); setSent(true);
      setTimeout(() => setSent(false), 3000);
      load();
    } catch (err) {
      console.error(err);
      setError(err.message || 'No se pudo enviar. Inténtalo de nuevo.');
    } finally {
      setSending(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="support-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="support-sheet"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
          >
            <div className="support-sheet-handle" />
            <div className="support-sheet-head">
              <h2><LifeBuoy size={20} /> Soporte técnico</h2>
              <button className="support-sheet-close" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
            </div>

            <div className="support-sheet-body">
              <p className="support-lead">¿Algún problema o duda con la app? Mira las preguntas frecuentes o escríbenos y el equipo de Barbr te responderá.</p>

              <div className="support-faq">
                <h3 className="support-faq-title"><HelpCircle size={16} /> Preguntas frecuentes</h3>
                {FAQ.map((item, i) => (
                  <div key={i} className={`faq-item ${faqOpen === i ? 'open' : ''}`}>
                    <button type="button" className="faq-q" onClick={() => setFaqOpen(faqOpen === i ? null : i)}>
                      <span>{item.q}</span>
                      <ChevronDown size={18} className="faq-chevron" />
                    </button>
                    {faqOpen === i && <p className="faq-a">{item.a}</p>}
                  </div>
                ))}
              </div>

              <h3 className="support-form-title">¿No resuelve tu duda? Escríbenos</h3>
              <form className="support-form" onSubmit={submit}>
                <label className="support-label">Asunto</label>
                <input
                  className="support-input"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Resumen breve"
                  maxLength={120}
                />
                <label className="support-label">Mensaje</label>
                <textarea
                  className="support-textarea"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Cuéntanos qué ocurre…"
                />
                {error && <p className="support-error">{error}</p>}
                {sent && <p className="support-ok"><CheckCircle2 size={15} /> Enviada. Te responderemos pronto.</p>}
                <button className="support-send" type="submit" disabled={sending}>
                  <Send size={16} /> {sending ? 'Enviando…' : 'Enviar solicitud'}
                </button>
              </form>

              <div className="support-history">
                <h3 className="support-history-title">Mis solicitudes</h3>
                {loading ? (
                  <p className="support-muted">Cargando…</p>
                ) : tickets.length === 0 ? (
                  <p className="support-muted">Aún no has enviado ninguna solicitud.</p>
                ) : (
                  tickets.map((t) => {
                    const st = STATUS[t.status] || STATUS.open;
                    return (
                      <div key={t.id} className="support-ticket">
                        <div className="support-ticket-top">
                          <span className="support-ticket-subject">{t.subject}</span>
                          <span className={`support-badge ${st.cls}`}>{st.label}</span>
                        </div>
                        <p className="support-ticket-msg">{t.message}</p>
                        <span className="support-ticket-date">{timeAgo(t.created_at)}</span>
                        {t.admin_response && (
                          <div className="support-reply">
                            <span className="support-reply-label">Respuesta de Barbr</span>
                            <p>{t.admin_response}</p>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
