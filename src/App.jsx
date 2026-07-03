import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, User, Scissors, Check, ChevronRight, ChevronLeft, MapPin, Phone, X, Search, ShieldAlert, LogIn, UserPlus, LogOut, ArrowLeft, Heart, Bell, Camera, Shield, Info, Pencil, Mail, Star, LifeBuoy, Moon } from 'lucide-react';
import '@fontsource-variable/google-sans-flex';
import { fetchBarberias, signUp, signIn, signOut, fetchMyProfile, updateMyProfile, fetchMisCitas, createCita, updateCita, deleteCita, fetchAvailableHours, genTimeSlots, joinWaitlist, fetchMyWaitlist, leaveWaitlist, emailExists, emailForPhone, resetPassword, updatePassword, fetchFavorites, addFavorite, removeFavorite, confirmCita, rejectCita, fetchMyReviews, submitResena, updateResena, deleteResena, countUnseenSupport, markSupportSeen } from './lib/queries';
import { supabase } from './lib/supabase';
import PhoneInput from './components/PhoneInput';
import ImageCropper from './components/ImageCropper';
import SupportSheet from './components/SupportSheet';
import { getTheme, setTheme } from './lib/theme';
import { parseE164, isValidNational } from './lib/countries';
import './App.css';

// Traduce mensajes de error de Supabase Auth (vienen en inglés del servidor).
function translateAuthError(msg) {
  if (!msg) return 'No se pudo completar la operación';
  const m = String(msg).toLowerCase();
  if (m.includes('different from the old password')) return 'La nueva contraseña debe ser distinta de la anterior';
  if (m.includes('invalid login credentials')) return 'Correo o contraseña incorrectos';
  if (m.includes('email not confirmed')) return 'Debes confirmar tu correo antes de iniciar sesión';
  if (m.includes('user already registered') || m.includes('already been registered')) return 'Este correo ya está registrado';
  if (m.includes('password should be at least')) return 'La contraseña debe tener al menos 6 caracteres';
  if (m.includes('unable to validate email') || m.includes('invalid email')) return 'El correo no tiene un formato válido';
  if (m.includes('email rate limit') || m.includes('rate limit')) return 'Demasiados intentos. Espera un momento e inténtalo de nuevo';
  if (m.includes('for security purposes') && m.includes('seconds')) {
    const s = (msg.match(/(\d+)\s*seconds?/) || [])[1];
    return s ? `Por seguridad, espera ${s} segundos antes de intentarlo de nuevo` : 'Por seguridad, espera unos segundos antes de intentarlo de nuevo';
  }
  if (m.includes('token has expired') || m.includes('expired or is invalid') || m.includes('invalid token')) return 'El enlace ha caducado o no es válido. Solicita uno nuevo';
  if (m.includes('user not found')) return 'No existe ninguna cuenta con ese correo';
  if (m.includes('signups not allowed')) return 'El registro no está disponible ahora mismo';
  if (m.includes('password is too weak') || m.includes('weak password')) return 'La contraseña es demasiado débil';
  if (m.includes('network') || m.includes('failed to fetch')) return 'Error de conexión. Revisa tu internet e inténtalo de nuevo';
  if (m.includes('same as the old')) return 'La nueva contraseña debe ser distinta de la anterior';
  return msg;
}

function App() {
  // Configuración de Vistas del SaaS: 'portal' | 'barberia'
  const [view, setView] = useState('portal');
  const [selectedBarberia, setSelectedBarberia] = useState(null);

  // Catálogo de barberías cargado desde Supabase
  const [barberias, setBarberias] = useState([]);
  const [loadingBarberias, setLoadingBarberias] = useState(true);
  useEffect(() => {
    let cancelled = false;
    fetchBarberias()
      .then(data => {
        if (!cancelled) {
          setBarberias(data);
          // Deep-link: ?barberia=<id> navega directo a esa barbería (usado por el admin para vista previa)
          const previewId = new URLSearchParams(window.location.search).get('barberia');
          if (previewId) {
            const b = data.find(x => x.id === previewId);
            if (b) { setSelectedBarberia(b); setView('barberia'); }
          }
        }
      })
      .catch(err => console.error('Error cargando barberías:', err))
      .finally(() => { if (!cancelled) setLoadingBarberias(false); });
    return () => { cancelled = true; };
  }, []);

  // Reseñas en tiempo real: al insertarse/editarse/borrarse una reseña, recarga
  // el catálogo (media + lista de la ficha) y sincroniza la barbería abierta.
  useEffect(() => {
    const channel = supabase
      .channel('resenas-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'resenas' }, async () => {
        try {
          const data = await fetchBarberias();
          setBarberias(data);
          setSelectedBarberia((prev) => (prev ? data.find((b) => b.id === prev.id) || prev : prev));
        } catch (e) {
          console.error('realtime resenas', e);
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  // Filtros de búsqueda del Portal
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCity, setSearchCity] = useState('Todas');

  // Estado de Autenticación de Clientes en el SaaS
  const [userSession, setUserSession] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  
  // Inputs del Auth Form
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authPassword2, setAuthPassword2] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  // Mobile navigation
  const [mobileTab, setMobileTab] = useState('explore');
  const [favorites, setFavorites] = useState([]);
  const [misCitas, setMisCitas] = useState([]);
  const [misEsperas, setMisEsperas] = useState([]);
  // Reseñas: mis reseñas por cita_id + estado del modal de reseña
  const [myReviews, setMyReviews] = useState({}); // { [citaId]: { id, rating, texto } }
  const [reviewCita, setReviewCita] = useState(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewEditId, setReviewEditId] = useState(null); // id de reseña si se edita
  const [showAllReviews, setShowAllReviews] = useState(false); // ver todas las reseñas de la ficha

  // Perfil
  const [editingCita, setEditingCita] = useState(null);
  const [editCitaDraft, setEditCitaDraft] = useState({});
  const [deletingCitaId, setDeletingCitaId] = useState(null);

  const openEditCita = (cita) => {
    setEditCitaDraft({ fecha: cita.fecha, hora: cita.hora });
    setEditingCita(cita);
  };

  const handleSaveCita = async () => {
    const id = editingCita.id;
    const draft = editCitaDraft;
    setMisCitas(prev => prev.map(c => c.id === id ? { ...c, ...draft } : c));
    setEditingCita(null);
    try {
      await updateCita(id, { fecha: draft.fecha, hora: draft.hora });
    } catch (err) {
      console.error('Error actualizando cita:', err);
    }
  };

  const handleDeleteCita = async (id) => {
    setMisCitas(prev => prev.filter(c => c.id !== id));
    setDeletingCitaId(null);
    try {
      await deleteCita(id);
    } catch (err) {
      console.error('Error eliminando cita:', err);
    }
  };

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [cropFile, setCropFile] = useState(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportUnseen, setSupportUnseen] = useState(0);
  const [darkMode, setDarkMode] = useState(() => getTheme() === 'dark');
  const [notifs, setNotifs] = useState({ citas: true, ofertas: true, novedades: false });
  const [prefCity, setPrefCity] = useState('Todas');
  const [profileData, setProfileData] = useState({ name: '', email: '', phone: '', notes: '' });
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editDraft, setEditDraft] = useState({});
  const photoInputRef = useRef(null);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    // Solo imágenes estáticas y seguras (sin GIF ni SVG).
    if (!['image/jpeg', 'image/png', 'image/webp'].includes((file.type || '').toLowerCase())) {
      alert('Formato no permitido. Sube una imagen JPG, PNG o WebP.');
      return;
    }
    setCropFile(file); // abre el editor de encuadre
  };

  // Foto ya recortada en el editor: la usamos como preview del avatar.
  const handleCroppedPhoto = (f) => {
    setCropFile(null);
    const reader = new FileReader();
    reader.onload = (ev) => setProfilePhoto(ev.target.result);
    reader.readAsDataURL(f);
  };

  const openEditProfile = () => {
    setEditDraft({ ...profileData, name: profileData.name || userSession?.name || '', email: profileData.email || userSession?.email || '' });
    setIsEditProfileOpen(true);
  };

  // Abre soporte y marca las respuestas como vistas (quita el badge).
  const openSupport = () => {
    setSupportOpen(true);
    if (supportUnseen > 0) {
      setSupportUnseen(0);
      markSupportSeen().catch((e) => console.error('markSupportSeen', e));
    }
  };

  const handleSaveProfile = async () => {
    if (editDraft.phone) {
      const { country, national } = parseE164(editDraft.phone);
      if (!isValidNational(country.iso2, national)) {
        alert('El número de teléfono no es válido');
        return;
      }
    }
    setProfileData(editDraft);
    setUserSession(prev => ({ ...prev, name: editDraft.name || prev.name, email: editDraft.email || prev.email }));
    setIsEditProfileOpen(false);
    try {
      await updateMyProfile({ name: editDraft.name || null, phone: editDraft.phone || null });
    } catch (err) {
      console.error('Error guardando perfil:', err);
    }
  };

  // Sesión real de Supabase: carga inicial + suscripción a cambios de auth
  useEffect(() => {
    let active = true;
    // Id del usuario ya cargado. Sirve para ignorar eventos de auth que NO
    // cambian el usuario (TOKEN_REFRESHED / SIGNED_IN al volver a la pestaña) y
    // así evitar el refetch completo que parecía una recarga de la página.
    let lastUserId;
    async function loadSession(sessionUser) {
      if (!sessionUser) {
        if (!active) return;
        setUserSession(null);
        setMisCitas([]);
        setMisEsperas([]);
        setMyReviews({});
        setFavorites([]);
        setProfileData({ name: '', email: '', phone: '', notes: '' });
        return;
      }
      try {
        const profile = await fetchMyProfile();
        if (!active) return;
        const name = profile?.name || sessionUser.user_metadata?.name || sessionUser.email?.split('@')[0] || '';
        setUserSession({ id: sessionUser.id, name, email: sessionUser.email });
        setProfileData({ name, email: sessionUser.email || '', phone: profile?.phone || '', notes: '' });
        if (profile?.photo_url) setProfilePhoto(profile.photo_url);
        const citas = await fetchMisCitas();
        if (active) setMisCitas(citas);
        const esperas = await fetchMyWaitlist();
        if (active) setMisEsperas(esperas);
        const favs = await fetchFavorites();
        if (active) setFavorites(favs);
        const reviews = await fetchMyReviews();
        if (active) setMyReviews(reviews);
        const unseen = await countUnseenSupport();
        if (active) setSupportUnseen(unseen);
      } catch (err) {
        console.error('Error cargando sesión:', err);
      }
    }
    supabase.auth.getSession().then(({ data: { session } }) => {
      lastUserId = session?.user?.id || null;
      loadSession(session?.user || null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') return;
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('reset');
        setAuthError('');
        setAuthNotice('Escribe tu nueva contraseña.');
        setIsAuthOpen(true);
      }
      const newId = session?.user?.id || null;
      // Mismo usuario (refresco de token / volver a la pestaña): no recargar datos.
      if (newId === lastUserId) return;
      lastUserId = newId;
      loadSession(session?.user || null);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  // Galería
  const galleryRef = useRef(null);
  const scrollGallery = (dir) => {
    if (galleryRef.current) {
      galleryRef.current.scrollBy({ left: dir * 260, behavior: 'smooth' });
    }
  };

  // Asistente de Reserva
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedPeluquero, setSelectedPeluquero] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [availableHours, setAvailableHours] = useState(null); // null = no cargado aún
  const [hoursLoading, setHoursLoading] = useState(false);
  const [waitlistJoining, setWaitlistJoining] = useState(false);
  const [waitlistJoined, setWaitlistJoined] = useState(false);

  // Calendario
  const [calendarView, setCalendarView] = useState(() => { const d = new Date(); d.setDate(1); return d; });

  // Dirección del cambio de mes (1 sig, -1 ant) para animar el slide lateral.
  const [calDir, setCalDir] = useState(0);
  const changeMonth = (delta) => { setCalDir(delta); setCalendarView(d => new Date(d.getFullYear(), d.getMonth() + delta, 1)); };
  const prevMonth = () => changeMonth(-1);
  const nextMonth = () => changeMonth(1);

  // Swipe lateral sobre el calendario para cambiar de mes (móvil y ratón).
  const calSwipe = useRef({ x: 0, y: 0, active: false, swiped: false });
  const onCalDown = (e) => { calSwipe.current = { x: e.clientX, y: e.clientY, active: true, swiped: false }; };
  const onCalUp = (e) => {
    const s = calSwipe.current;
    if (!s.active) return;
    s.active = false;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) { s.swiped = true; changeMonth(dx < 0 ? 1 : -1); }
  };
  const onCalClickCapture = (e) => {
    if (calSwipe.current.swiped) { e.stopPropagation(); e.preventDefault(); calSwipe.current.swiped = false; }
  };

  const calYear = calendarView.getFullYear();
  const calMonth = calendarView.getMonth();
  const calOffset = (new Date(calYear, calMonth, 1).getDay() + 6) % 7;
  const calDaysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const calToday = new Date(); calToday.setHours(0, 0, 0, 0);

  // Huecos posibles del día según horario + intervalo de la barbería.
  const candidateHours = useMemo(
    () => {
      // Barbero concreto con horario propio -> sus horas; "Cualquiera" -> envolvente de la barbería.
      const barber = selectedPeluquero && selectedPeluquero.id !== 'any' ? selectedPeluquero : null;
      return genTimeSlots(selectedBarberia, selectedDate, selectedService?.duration || 30, barber?.hoursDays || null);
    },
    [selectedBarberia, selectedDate, selectedService, selectedPeluquero]
  );

  // Barberos que pueden hacer el servicio elegido (vacío = todos).
  const eligibleBarbers = useMemo(() => {
    const all = selectedBarberia?.peluqueros || [];
    const ids = selectedService?.barberIds;
    if (!ids || ids.length === 0) return all;
    // servicio abierto a todos, o barbero sin servicios (hace todos), o vínculo directo
    return all.filter((p) => (p.serviceIds || []).length === 0 || ids.includes(p.id));
  }, [selectedBarberia, selectedService]);

  // ¿El día está cerrado (no reservable) para la selección actual?
  // Barbero concreto -> su horario (o el de la barbería); "Cualquiera" -> cerrado
  // solo si TODOS los barberos elegibles cierran ese día.
  const isDayUnavailable = useCallback((date) => {
    if (!selectedBarberia) return false;
    const w = (date.getDay() + 6) % 7; // 0=Lunes
    const closedFor = (days) => { const d = days?.[w]; return !d || d.closed; };
    const barber = selectedPeluquero && selectedPeluquero.id !== 'any' ? selectedPeluquero : null;
    if (barber) return closedFor(barber.hoursDays || selectedBarberia.businessHours);
    const list = (eligibleBarbers && eligibleBarbers.length) ? eligibleBarbers : (selectedBarberia.peluqueros || []);
    if (!list.length) return closedFor(selectedBarberia.businessHours);
    return list.every((p) => closedFor(p.hoursDays || selectedBarberia.businessHours));
  }, [selectedBarberia, selectedPeluquero, eligibleBarbers]);

  // Huecos para el modal de editar cita (según la barbería de esa cita).
  const editCandidateHours = useMemo(() => {
    const b = barberias.find((x) => x.id === editingCita?.barberiaId);
    return genTimeSlots(b, editCitaDraft.fecha);
  }, [barberias, editingCita, editCitaDraft.fecha]);

  // Horas libres según barbería/fecha/barbero. "Cualquiera" -> libre si algún barbero libre.
  useEffect(() => {
    if (!selectedBarberia || !selectedDate || !selectedPeluquero) { setAvailableHours(null); return; }
    if (candidateHours.length === 0) { setAvailableHours([]); return; }
    let active = true;
    setHoursLoading(true);
    const pid = selectedPeluquero.id === 'any' ? null : selectedPeluquero.id;
    fetchAvailableHours(selectedBarberia.id, selectedDate, candidateHours, pid, selectedService?.duration || 30, selectedService?.id ?? null)
      .then((hrs) => { if (active) { setAvailableHours(hrs); setSelectedTime((t) => (t && !hrs.includes(t) ? '' : t)); } })
      .catch((e) => { console.error('fetchAvailableHours', e); if (active) setAvailableHours(candidateHours); })
      .finally(() => { if (active) setHoursLoading(false); });
    return () => { active = false; };
  }, [selectedBarberia, selectedDate, selectedPeluquero, selectedService, candidateHours]);

  // Resetea el estado de "apuntado" al cambiar fecha/servicio/barbero
  useEffect(() => { setWaitlistJoined(false); }, [selectedDate, selectedService, selectedPeluquero]);

  const handleJoinWaitlist = async () => {
    if (!selectedBarberia || !selectedDate) return;
    if (!userSession) {
      setAuthMode('login');
      setAuthError('');
      setAuthNotice('Inicia sesión o regístrate para apuntarte a la lista de espera');
      setIsAuthOpen(true);
      return;
    }
    setWaitlistJoining(true);
    try {
      await joinWaitlist(selectedBarberia.id, selectedService?.id ?? null, selectedDate);
      setWaitlistJoined(true);
      try { setMisEsperas(await fetchMyWaitlist()); } catch { /* noop */ }
    } catch (e) {
      console.error('joinWaitlist', e);
      alert(e.message || 'No se pudo apuntar a la lista de espera');
    } finally {
      setWaitlistJoining(false);
    }
  };

  const handleLeaveWaitlist = async (id) => {
    try {
      await leaveWaitlist(id);
      setMisEsperas((prev) => prev.filter((w) => w.id !== id));
    } catch (e) {
      console.error('leaveWaitlist', e);
    }
  };

  // Separar citas en próximas vs pasadas (por fecha+hora).
  const citaDateTime = (c) => new Date(`${c.fecha}T${(c.hora || '00:00')}:00`);
  // Citas que creó una barbería y aún no he confirmado (aviso "¿es correcta?").
  const isPendiente = (c) => c.source === 'barber' && c.clientConfirmed == null;
  const citasPorConfirmar = useMemo(
    () => misCitas.filter(isPendiente).sort((a, b) => citaDateTime(a) - citaDateTime(b)),
    [misCitas],
  );
  const citasFuturas = useMemo(() => {
    const now = new Date();
    return misCitas.filter((c) => !isPendiente(c) && citaDateTime(c) >= now).sort((a, b) => citaDateTime(a) - citaDateTime(b));
  }, [misCitas]);
  const citasPasadas = useMemo(() => {
    const now = new Date();
    return misCitas.filter((c) => !isPendiente(c) && citaDateTime(c) < now).sort((a, b) => citaDateTime(b) - citaDateTime(a));
  }, [misCitas]);

  const handleConfirmCita = async (id) => {
    try {
      await confirmCita(id);
      setMisCitas((prev) => prev.map((c) => (c.id === id ? { ...c, clientConfirmed: true } : c)));
    } catch (e) {
      console.error('confirmCita', e);
      alert(e.message || 'No se pudo confirmar la cita');
    }
  };
  const handleRejectCita = async (id) => {
    try {
      await rejectCita(id);
      setMisCitas((prev) => prev.filter((c) => c.id !== id));
    } catch (e) {
      console.error('rejectCita', e);
      alert(e.message || 'No se pudo rechazar la cita');
    }
  };

  const openReview = (cita) => {
    const existing = myReviews[cita.id];
    setReviewCita(cita);
    setReviewEditId(existing?.id || null);
    setReviewRating(existing?.rating || 0);
    setReviewText(existing?.texto || '');
  };
  const handleSubmitReview = async () => {
    if (!reviewCita || reviewRating < 1 || reviewSaving) return;
    setReviewSaving(true);
    try {
      if (reviewEditId) {
        await updateResena(reviewEditId, { rating: reviewRating, texto: reviewText.trim() });
        setMyReviews((prev) => ({ ...prev, [reviewCita.id]: { id: reviewEditId, rating: reviewRating, texto: reviewText.trim() } }));
      } else {
        await submitResena({
          barberiaId: reviewCita.barberiaId,
          citaId: reviewCita.id,
          barberoName: reviewCita.barbero,
          rating: reviewRating,
          texto: reviewText.trim(),
          autor: profileData.name || userSession?.name || 'Cliente',
        });
        // Recarga para obtener el id real de la reseña recién creada.
        try { setMyReviews(await fetchMyReviews()); } catch { /* noop */ }
      }
      setReviewCita(null);
      setReviewEditId(null);
    } catch (e) {
      console.error('submitResena', e);
      alert(e.message || 'No se pudo enviar la reseña');
    } finally {
      setReviewSaving(false);
    }
  };
  const handleDeleteReview = async (citaId) => {
    const rev = myReviews[citaId];
    if (!rev) return;
    try {
      await deleteResena(rev.id);
      setMyReviews((prev) => {
        const next = { ...prev };
        delete next[citaId];
        return next;
      });
    } catch (e) {
      console.error('deleteResena', e);
      alert(e.message || 'No se pudo borrar la reseña');
    }
  };

  // Badge de fecha destacado para "Mis Citas": día grande + mes + día de la
  // semana + hora, para que el cliente lea de un vistazo cuándo es su corte.
  const CITA_MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const CITA_DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const renderCitaDateBadge = (cita, pill = null, tone = '') => {
    const d = cita.fecha ? new Date(cita.fecha + 'T00:00:00') : null;
    const valid = d && !isNaN(d);
    const hora = (cita.hora || '').slice(0, 5);
    return (
      <div className={`cita-datebadge ${tone}`}>
        <div className="cita-datebadge-day">
          <span className="cdb-num">{valid ? d.getDate() : '—'}</span>
          <span className="cdb-mon">{valid ? CITA_MESES[d.getMonth()] : ''}</span>
        </div>
        <div className="cita-datebadge-info">
          <span className="cdb-weekday">{valid ? CITA_DIAS[d.getDay()] : cita.fecha}</span>
          <span className="cdb-time"><Clock size={14} />{hora}</span>
        </div>
        {pill}
      </div>
    );
  };

  const renderCitaCard = (cita, past) => (
    <div key={cita.id} className={`mobile-cita-card${past ? ' mobile-cita-card-past' : ''}`}>
      <div className="mobile-cita-header">
        <h3>{cita.barberia}</h3>
        {!past && (
          <div className="mobile-cita-header-actions">
            <button className="mobile-cita-icon-btn edit" onClick={() => openEditCita(cita)} aria-label="Editar cita">
              <Pencil size={15} />
            </button>
            <button className="mobile-cita-icon-btn delete" onClick={() => setDeletingCitaId(cita.id)} aria-label="Cancelar cita">
              <X size={17} />
            </button>
          </div>
        )}
      </div>
      {renderCitaDateBadge(
        cita,
        past ? (
          <span className="mobile-cita-status-pill past-pill">Finalizada</span>
        ) : (
          <span className="mobile-cita-status-pill">
            <Check size={13} strokeWidth={3} /> Confirmada
          </span>
        ),
        past ? 'is-past' : ''
      )}
      <div className="mobile-cita-details">
        <div className="mobile-cita-row"><Scissors size={13} />{cita.servicio}</div>
        <div className="mobile-cita-row"><User size={13} />{cita.barbero}</div>
      </div>
      {!past && deletingCitaId === cita.id && (
        <div className="mobile-cita-confirm-delete">
          <span>¿Cancelar esta cita?</span>
          <div className="mobile-cita-confirm-actions">
            <button className="mobile-cita-confirm-yes" onClick={() => handleDeleteCita(cita.id)}>Sí, cancelar</button>
            <button className="mobile-cita-confirm-no" onClick={() => setDeletingCitaId(null)}>No</button>
          </div>
        </div>
      )}
      {past && (
        myReviews[cita.id] ? (
          <div className="mobile-cita-myreview">
            <div className="mobile-cita-myreview-stars">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} size={14} fill={n <= myReviews[cita.id].rating ? 'currentColor' : 'none'} />
              ))}
            </div>
            {myReviews[cita.id].texto && <p className="mobile-cita-myreview-text">{myReviews[cita.id].texto}</p>}
            <div className="mobile-cita-myreview-actions">
              <button onClick={() => openReview(cita)}>Editar</button>
              <button className="del" onClick={() => handleDeleteReview(cita.id)}>Borrar</button>
            </div>
          </div>
        ) : (
          <button className="mobile-cita-review-btn" onClick={() => openReview(cita)}>
            <Star size={14} /> Dejar reseña
          </button>
        )
      )}
    </div>
  );

  // Tarjeta de cita creada por la barbería, pendiente de que el cliente la confirme.
  const renderPendingCita = (cita) => (
    <div key={cita.id} className="mobile-cita-card mobile-cita-card-pending">
      <div className="mobile-cita-header">
        <h3>{cita.barberia}</h3>
        <span className="mobile-cita-status-pill pending-pill">Por confirmar</span>
      </div>
      {renderCitaDateBadge(cita, null, 'is-pending')}
      <div className="mobile-cita-details">
        <div className="mobile-cita-row"><Scissors size={13} />{cita.servicio}</div>
        <div className="mobile-cita-row"><User size={13} />{cita.barbero}</div>
      </div>
      <p className="mobile-cita-pending-note">Esta cita la ha creado la barbería. ¿Es correcta?</p>
      <div className="mobile-cita-confirm-actions">
        <button className="mobile-cita-confirm-yes" onClick={() => handleConfirmCita(cita.id)}>Sí, es mía</button>
        <button className="mobile-cita-confirm-no" onClick={() => handleRejectCita(cita.id)}>No es mía</button>
      </div>
    </div>
  );

  const handleNextStep = () => {
    if (step < 3) setStep(step + 1);
  };

  const handlePrevStep = () => {
    if (step > 1) {
      if (step === 2) setSelectedPeluquero(null);
      if (step === 3) {
        setSelectedDate('');
        setSelectedTime('');
      }
      setStep(step - 1);
    }
  };

  const handleSelectService = (servicio) => {
    setSelectedService(servicio);
    setSelectedPeluquero(null);
    setStep(2);
  };

  const handleSelectBarber = (barber) => {
    setSelectedPeluquero(barber);
    setStep(3);
  };

  const [bookingError, setBookingError] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  const handleConfirmBooking = async () => {
    if (!userSession) {
      setAuthMode('login');
      setAuthError('');
      setAuthNotice('Inicia sesión o regístrate para confirmar tu reserva');
      setIsAuthOpen(true);
      return;
    }
    setBookingError('');
    setBookingLoading(true);
    try {
      const nueva = await createCita({
        barberia: selectedBarberia,
        peluquero: selectedPeluquero,
        servicio: selectedService,
        fecha: selectedDate,
        hora: selectedTime,
        clienteName: profileData.name || userSession.name,
        clientePhone: profileData.phone || '',
      });
      setMisCitas(prev => [...prev, nueva]);
      setBookingConfirmed(true);
    } catch (err) {
      console.error('Error creando cita:', err);
      setBookingError(err.message || 'No se pudo crear la reserva');
    } finally {
      setBookingLoading(false);
    }
  };

  const toggleFavorite = async (e, barberiaId) => {
    e.stopPropagation();
    if (!userSession) {
      setAuthMode('login');
      setAuthNotice('Inicia sesión para guardar tus favoritos.');
      setIsAuthOpen(true);
      return;
    }
    const isFav = favorites.includes(barberiaId);
    // Optimista: actualiza UI y persiste; revierte si falla.
    setFavorites(prev => isFav ? prev.filter(id => id !== barberiaId) : [...prev, barberiaId]);
    try {
      if (isFav) await removeFavorite(barberiaId);
      else await addFavorite(barberiaId);
    } catch (err) {
      console.error('toggleFavorite', err);
      setFavorites(prev => isFav ? [...prev, barberiaId] : prev.filter(id => id !== barberiaId));
    }
  };

  const resetBooking = () => {
    setSelectedPeluquero(null);
    setSelectedService(null);
    setSelectedDate('');
    setSelectedTime('');
    setStep(1);
    setBookingConfirmed(false);
    setBookingError('');
    setIsBookingOpen(false);
    const d = new Date(); d.setDate(1);
    setCalendarView(d);
  };

  // Navegar al perfil de una barbería del SaaS
  const handleEnterBarberia = (barberia) => {
    setSelectedBarberia(barberia);
    setView('barberia');
    setShowAllReviews(false);
    window.scrollTo(0, 0);
  };

  const handleBackToPortal = () => {
    setView('portal');
    setSelectedBarberia(null);
    setIsBookingOpen(false);
    resetBooking();
  };

  // Login/Registro real con Supabase Auth
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthLoading(true);
    try {
      if (authMode === 'forgot') {
        const exists = await emailExists(authEmail);
        if (!exists) {
          setAuthError('No existe ninguna cuenta con ese correo');
          return;
        }
        await resetPassword(authEmail);
        setAuthNotice('Te hemos enviado un correo para restablecer tu contraseña.');
        setAuthMode('login');
        return;
      }
      if (authMode === 'reset') {
        if (authPassword.length < 6) {
          setAuthError('La contraseña debe tener al menos 6 caracteres');
          return;
        }
        if (authPassword !== authPassword2) {
          setAuthError('Las contraseñas no coinciden');
          return;
        }
        await updatePassword(authPassword);
        setAuthNotice('Contraseña actualizada. Ya puedes usarla.');
        setAuthMode('login');
        setAuthPassword('');
        setAuthPassword2('');
        setIsAuthOpen(false);
        return;
      }
      if (authMode === 'register') {
        if (!authPhone.trim()) {
          setAuthError('El teléfono es obligatorio');
          return;
        }
        const { country, national } = parseE164(authPhone);
        if (!isValidNational(country.iso2, national)) {
          setAuthError('El número de teléfono no es válido');
          return;
        }
        if (authPassword !== authPassword2) {
          setAuthError('Las contraseñas no coinciden');
          return;
        }
        const { session } = await signUp({
          email: authEmail,
          password: authPassword,
          name: authName || authEmail.split('@')[0],
          phone: authPhone.trim(),
        });
        if (!session) {
          // El proyecto exige confirmación de email
          setAuthNotice('Te hemos enviado un correo para confirmar tu cuenta. Confírmalo y luego inicia sesión.');
          setAuthMode('login');
          setAuthPassword('');
          setAuthPassword2('');
          return;
        }
      } else {
        // Permite iniciar sesión con correo o con teléfono.
        const id = authEmail.trim();
        let loginEmail = id;
        if (!id.includes('@')) {
          loginEmail = await emailForPhone(id);
          if (!loginEmail) {
            setAuthError('No existe ninguna cuenta con ese correo o teléfono');
            return;
          }
        }
        await signIn({ email: loginEmail, password: authPassword });
      }
      // onAuthStateChange carga sesión, perfil y citas
      setIsAuthOpen(false);
      setAuthEmail('');
      setAuthPassword('');
      setAuthPassword2('');
      setAuthName('');
      setAuthPhone('');
    } catch (err) {
      setAuthError(translateAuthError(err.message));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (err) {
      console.error('Error cerrando sesión:', err);
    }
    // onAuthStateChange limpia userSession, citas y perfil
  };

  // Filtrar barberías en tiempo real
  // Ciudades reales: las que las barberías han puesto en su perfil (únicas, ordenadas).
  const ciudades = useMemo(() => {
    const set = new Set(
      barberias.map(b => (b.city || '').trim()).filter(Boolean)
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [barberias]);

  const barberiasFiltradas = barberias.filter(b => {
    const matchQuery = b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                       b.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCity = searchCity === 'Todas' || b.city === searchCity;
    return matchQuery && matchCity;
  });

  // Filtrar servicios de la barbería seleccionada
  const serviciosFiltrados = selectedBarberia && selectedPeluquero
    ? selectedBarberia.servicios.filter(s => !s.barberIds?.length || !(selectedPeluquero.serviceIds?.length) || s.barberIds.includes(selectedPeluquero.id))
    : selectedBarberia ? selectedBarberia.servicios : [];

  const isEmbedded = window.self !== window.top;

  return (
    <div className={`yeasy-saas-container${isEmbedded ? ' embedded' : ''}`}>
      
      {/* ================= HEADER GENERAL DEL SAAS ================= */}
      <header className="saas-header">
        <div className="header-left" onClick={isEmbedded ? undefined : handleBackToPortal} style={{ cursor: isEmbedded ? 'default' : 'pointer' }}>
          <div className="saas-logo">
            <span>Barbr</span>
          </div>
        </div>
        
        {userSession && (
          <nav className="header-nav">
            <button className={`header-nav-item ${mobileTab === 'explore' ? 'active' : ''}`} onClick={() => setMobileTab('explore')}>
              <Search size={16} /> <span>Explorar</span>
            </button>
            <button className={`header-nav-item ${mobileTab === 'favorites' ? 'active' : ''}`} onClick={() => setMobileTab('favorites')}>
              <Heart size={16} /> <span>Favoritos</span>
              {favorites.length > 0 && <span className="header-nav-badge">{favorites.length}</span>}
            </button>
            <button className={`header-nav-item ${mobileTab === 'citas' ? 'active' : ''}`} onClick={() => setMobileTab('citas')}>
              <Calendar size={16} /> <span>Mis citas</span>
              {citasFuturas.length > 0 && <span className="header-nav-badge">{citasFuturas.length}</span>}
            </button>
            <button className={`header-nav-item ${mobileTab === 'perfil' ? 'active' : ''}`} onClick={() => setMobileTab('perfil')}>
              <User size={16} /> <span>Perfil</span>
            </button>
          </nav>
        )}

        <div className="header-right">
          {userSession ? (
            <div className="user-session-info">
              <span className="user-welcome">Hola, <strong>{userSession.name}</strong></span>
              <button className="header-logout-btn" onClick={handleLogout} title="Cerrar sesión">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="auth-buttons-wrapper">
              <button className="header-login-btn" onClick={() => { setAuthMode('login'); setIsAuthOpen(true); }}>
                <LogIn size={14} /> <span>Iniciar Sesión</span>
              </button>
              <button className="header-register-btn" onClick={() => { setAuthMode('register'); setIsAuthOpen(true); }}>
                <UserPlus size={14} /> <span>Registrarse</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <div className={mobileTab !== 'explore' ? 'mobile-tab-hidden' : ''}>
      {/* ================= VISTA 1: PORTAL PRINCIPAL (YEASY) ================= */}
      {view === 'portal' && (
        <div className="saas-portal-view animate-fade-in">
          {/* Hero Section */}
          <section className="portal-hero">
            <div className="portal-hero-overlay"></div>
            <div className="portal-hero-content">
              <span className="portal-mini-badge">RESERVAS AL INSTANTE</span>
              <h1>Encuentra las mejores barberías de tu zona</h1>
              <p>Reserva cita online en segundos de forma fácil, rápida y totalmente gratuita.</p>
              
              {/* Buscador Integrado Estilo Yeasy */}
              <div className="portal-search-bar">
                <div className="search-input-group">
                  <Search size={18} className="search-icon" />
                  <input 
                    type="text" 
                    placeholder="Buscar por nombre de barbería o calle..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="search-divider"></div>
                <div className="search-select-group">
                  <MapPin size={18} className="search-icon" />
                  <select 
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                  >
                    <option value="Todas">Todas las ciudades</option>
                    {ciudades.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* Directorio de Barberías */}
          <section className="portal-directory-section">
            <div className="directory-header">
              <h2>Barberías recomendadas{loadingBarberias ? '' : ` (${barberiasFiltradas.length})`}</h2>
              <p>Salones premium verificados por Barbr con sistema de reserva en línea activo.</p>
            </div>

            {loadingBarberias ? (
              <div className="barberias-directory-grid">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={`sk-${i}`} className="barberia-directory-card barberia-skeleton-card" aria-hidden="true">
                    <div className="card-cover-wrapper">
                      <div className="skeleton-block skeleton-cover" />
                    </div>
                    <div className="skeleton-body">
                      <div className="skeleton-block skeleton-title" />
                      <div className="skeleton-block skeleton-line w-90" />
                      <div className="skeleton-block skeleton-line w-70" />
                      <div className="skeleton-divider" />
                      <div className="skeleton-block skeleton-line w-40" />
                    </div>
                  </div>
                ))}
              </div>
            ) : barberiasFiltradas.length > 0 ? (
              <div className="barberias-directory-grid">
                <AnimatePresence mode="popLayout" initial={false}>
                {barberiasFiltradas.map((barberia) => (
                  <motion.div
                    key={barberia.id}
                    className="barberia-directory-card"
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    whileHover={{ y: -6, scale: 1.01 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 38, mass: 0.9 }}
                    onClick={() => handleEnterBarberia(barberia)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="card-cover-wrapper">
                      {barberia.logo ? (
                        <img src={barberia.logo} alt={barberia.name} className="card-cover-img" />
                      ) : (
                        <div className="card-cover-fallback">
                          <span>{barberia.name}</span>
                        </div>
                      )}
                      <div className="card-rating-badge">
                        <span>★ {barberia.rating}</span>
                        <span className="card-reviews">({barberia.reviews})</span>
                      </div>
                      <span className="card-city-badge">{barberia.city}</span>
                      <button
                        className={`card-favorite-btn${favorites.includes(barberia.id) ? ' active' : ''}`}
                        onClick={(e) => toggleFavorite(e, barberia.id)}
                        aria-label="Añadir a favoritos"
                      >
                        <Heart size={15} fill={favorites.includes(barberia.id) ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <div className="card-body">
                      <h3>{barberia.name}</h3>
                      <p className="card-slogan">{barberia.slogan}</p>

                      <div className="card-details">
                        <div className="detail-item">
                          <MapPin size={13} />
                          <span>{barberia.address}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="no-results-card">
                <ShieldAlert size={48} className="no-results-icon" />
                <h3>No hemos encontrado barberías</h3>
                <p>Prueba a cambiar tu término de búsqueda o selecciona otra ciudad en el filtro.</p>
                <button className="reset-search-btn" onClick={() => { setSearchQuery(''); setSearchCity('Todas'); }}>
                  Limpiar filtros
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================= VISTA 2: PERFIL DE BARBERÍA DINÁMICA ================= */}
      {view === 'barberia' && selectedBarberia && (
        <div className="barberia-perfil-view animate-fade-in" style={selectedBarberia.logo ? { backgroundImage: `url(${selectedBarberia.logo})` } : undefined}>
          <div className="barberia-overlay"></div>
          
          <div className="barberia-content-container">
            {/* Barra superior de retorno */}
            {!isEmbedded && (
              <div className="barberia-back-header">
                <button className="back-btn" onClick={handleBackToPortal}>
                  <ArrowLeft size={16} />
                  <span>Volver al Buscador Barbr</span>
                </button>
              </div>
            )}

            {/* Hero de la Barbería */}
            <main className="barberia-hero">
              <motion.div 
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="hero-text-block"
              >
                <h1>{selectedBarberia.name}</h1>
                {selectedBarberia.slogan && <h2>{selectedBarberia.slogan}</h2>}
                <div className="hero-divider"></div>
                
                {/* Gran Botón de Cita */}
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  className="landing-cta-button"
                  onClick={isEmbedded ? undefined : () => setIsBookingOpen(true)}
                  disabled={isEmbedded}
                >
                  <span>RESERVAR CITA ONLINE</span>
                  <ChevronRight size={18} />
                </motion.button>
              </motion.div>
            </main>

            {/* Información Comercial */}
            <section className="landing-info-section">
              <div className="info-grid">
                {/* Horarios */}
                <div className="info-card schedule-card">
                  <h3><Clock size={16} className="info-card-icon" /> Horario comercial</h3>
                  <ul className="horarios-list">
                    {selectedBarberia.horarios.map((h, i) => (
                      <li key={i} className="horario-item">
                        <span className="horario-dias">{h.dias}</span>
                        <span className="horario-horas">{h.horas}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Dirección y Mapa */}
                <div className="info-card map-card">
                  <h3><MapPin size={16} className="info-card-icon" /> Ubicación</h3>
                  <p className="address-text">{selectedBarberia.address}</p>
                  <div className="map-iframe-wrapper">
                    <iframe
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(selectedBarberia.address)}&output=embed`}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title={`Mapa de ${selectedBarberia.name}`}
                    />
                  </div>
                </div>

              </div>
            </section>

            {/* Galería de imágenes */}
            {selectedBarberia.gallery && selectedBarberia.gallery.length > 0 && (
              <section className="gallery-section">
                <div className="gallery-section-header">
                  <h3>Galería</h3>
                  <span className="gallery-count">{selectedBarberia.gallery.length} fotos</span>
                </div>
                <div className="gallery-track">
                  <button className="gallery-arrow gallery-arrow-left" onClick={() => scrollGallery(-1)} aria-label="Anterior">
                    <ChevronLeft size={20} />
                  </button>
                  <div className="gallery-scroll" ref={galleryRef}>
                    {selectedBarberia.gallery.map((img, i) => (
                      <div key={i} className="gallery-item">
                        <img src={img} alt={`${selectedBarberia.name} foto ${i + 1}`} />
                      </div>
                    ))}
                  </div>
                  <button className="gallery-arrow gallery-arrow-right" onClick={() => scrollGallery(1)} aria-label="Siguiente">
                    <ChevronRight size={20} />
                  </button>
                </div>
              </section>
            )}

            {/* Reseñas */}
            {selectedBarberia.resenas && selectedBarberia.resenas.length > 0 && (
              <section className="reviews-section">
                <div className="reviews-section-header">
                  <div className="reviews-title-block">
                    <h3>Reseñas</h3>
                    <div className="reviews-rating-badge">
                      <span>★ {selectedBarberia.rating}</span>
                      <span className="reviews-count">({selectedBarberia.reviews} reseñas)</span>
                    </div>
                  </div>
                </div>
                <div className="reviews-grid">
                  {(showAllReviews ? selectedBarberia.resenas : selectedBarberia.resenas.slice(0, 5)).map((resena, i) => (
                    <motion.div
                      key={i}
                      className="review-card"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i, 5) * 0.06 }}
                    >
                      <div className="review-stars">
                        {'★'.repeat(resena.rating)}{'☆'.repeat(5 - resena.rating)}
                      </div>
                      <p className="review-text">{resena.texto}</p>
                      <div className="review-footer">
                        <div className="review-author-avatar">{resena.autor[0]}</div>
                        <div className="review-author-info">
                          <span className="review-author">{resena.autor}</span>
                          <span className="review-date">{resena.fecha}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                {selectedBarberia.resenas.length > 5 && (
                  <button className="reviews-more-btn" onClick={() => setShowAllReviews((v) => !v)}>
                    {showAllReviews ? 'Ver menos' : `Ver más reseñas (${selectedBarberia.resenas.length - 5})`}
                  </button>
                )}
              </section>
            )}

            {/* Contacto Oficial */}
            <section className="landing-info-section contact-section">
              <div className="info-grid contact-grid">
                <div className="info-card contact-card">
                  <h3>Contacto Oficial</h3>
                  {selectedBarberia.mensaje && (
                    <p className="contact-mensaje">{selectedBarberia.mensaje}</p>
                  )}
                  <div className="contact-team-section">
                    <span className="contact-team-header">Nuestro Equipo</span>
                    <div className="contact-team-list">
                      {selectedBarberia.peluqueros.map((p) => (
                        <div key={p.id} className="contact-team-member">
                          {p.avatar ? (
                            <img src={p.avatar} alt={p.name} className="contact-team-avatar" />
                          ) : (
                            <span className="contact-team-avatar avatar-empty"><User /></span>
                          )}
                          <div className="contact-team-info">
                            <div className="contact-team-name-row">
                              <span className="contact-team-name">{p.name}</span>
                              <span className="contact-team-specialty">{p.specialty}</span>
                            </div>
                            <p className="contact-team-bio">{p.bio}</p>
                            <span className="contact-team-rating">★ {p.rating}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="contact-links-separator"></div>
                  <div className="contact-links-stack">
                    <a href={`tel:${selectedBarberia.phone.replace(/ /g, '')}`} className="instagram-btn" style={{ marginBottom: '8px' }}>
                      <Phone size={14} style={{ marginRight: '6px' }} />
                      <span>{selectedBarberia.phone}</span>
                    </a>
                    <a href="https://instagram.com" target="_blank" rel="noreferrer" className="instagram-btn">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '6px' }}>
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                      </svg>
                      <span>{selectedBarberia.instagram}</span>
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ================= MODAL FLOTANTE DE RESERVAS DEL SAAS ================= */}
          <AnimatePresence>
            {isBookingOpen && (
              <motion.div 
                className="booking-modal-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div 
                  className="booking-modal-content"
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                >
                  <div className="app-container">
                    {/* Header del Modal */}
                    <header className="modal-header">
                      <div className="modal-header-brand">
                        <h2>RESERVA ONLINE</h2>
                        <p>{selectedBarberia.name}</p>
                      </div>
                      <button className="modal-close-btn" onClick={() => setIsBookingOpen(false)} aria-label="Cerrar">
                        <X size={20} />
                      </button>
                    </header>

                    <div className="view-wrapper client-content">
                      <AnimatePresence mode="wait">
                        {bookingConfirmed ? (
                          <motion.div
                            key="confirmed"
                            className="confirmation-screen"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                          >
                            <div className="success-badge">
                              <Check size={40} className="check-icon" />
                            </div>
                            <h2>¡Cita Reservada con éxito!</h2>
                            <p className="confirmation-text">Hemos procesado tu cita en {selectedBarberia.name}. ¡Te esperan!</p>

                            <div className="ticket-summary">
                              <div className="ticket-row">
                                <span className="ticket-label">Servicio</span>
                                <span className="ticket-value">{selectedService?.name}</span>
                              </div>
                              <div className="ticket-row">
                                <span className="ticket-label">Barbero</span>
                                <span className="ticket-value">{selectedPeluquero?.id === 'any' ? 'Cualquiera' : selectedPeluquero?.name}</span>
                              </div>
                              <div className="ticket-row">
                                <span className="ticket-label">Fecha</span>
                                <span className="ticket-value">{selectedDate}</span>
                              </div>
                              <div className="ticket-row">
                                <span className="ticket-label">Hora</span>
                                <span className="ticket-value">{selectedTime} hs</span>
                              </div>
                              <div className="ticket-divider"></div>
                              <div className="ticket-row total">
                                <span className="ticket-label">Total</span>
                                <span className="ticket-value">
                                  {selectedService?.price !== null ? `${selectedService?.price}€` : 'Precio variable'}
                                </span>
                              </div>
                            </div>

                            <motion.button
                              whileTap={{ scale: 0.97 }}
                              className="btn-primary"
                              onClick={resetBooking}
                            >
                              Aceptar
                            </motion.button>
                          </motion.div>
                        ) : (
                          <motion.div
                            key={`step-${step}`}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.2 }}
                            className="step-container"
                          >
                            {/* Progress Indicator */}
                            <div className="progress-bar">
                              <div className={`progress-dot ${step >= 1 ? 'active' : ''}`}>1</div>
                              <div className={`progress-line ${step >= 2 ? 'active' : ''}`}></div>
                              <div className={`progress-dot ${step >= 2 ? 'active' : ''}`}>2</div>
                              <div className={`progress-line ${step >= 3 ? 'active' : ''}`}></div>
                              <div className={`progress-dot ${step >= 3 ? 'active' : ''}`}>3</div>
                            </div>

                            {step === 1 && (
                              <div className="step-content">
                                <div className="section-title-wrapper">
                                  <Scissors size={20} className="section-icon" />
                                  <h2>Elige un servicio</h2>
                                </div>
                                <div className="services-list">
                                  {selectedBarberia.servicios.map((servicio) => (
                                    <motion.div
                                      whileTap={{ scale: 0.98 }}
                                      key={servicio.id}
                                      className={`service-card ${selectedService?.id === servicio.id ? 'selected' : ''}`}
                                      onClick={() => handleSelectService(servicio)}
                                    >
                                      <div className="service-info">
                                        <h3>{servicio.name}</h3>
                                        <p>{servicio.desc}</p>
                                        <span className="service-duration">{servicio.duration} min</span>
                                      </div>
                                      <div className="service-price">
                                        <span>
                                          {servicio.price !== null ? `${servicio.price}€` : servicio.priceLabel || 'Var.'}
                                        </span>
                                        {selectedService?.id === servicio.id && (
                                          <div className="check-indicator">
                                            <Check size={14} />
                                          </div>
                                        )}
                                      </div>
                                    </motion.div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {step === 2 && (
                              <div className="step-content">
                                <div className="section-title-wrapper">
                                  <User size={20} className="section-icon" />
                                  <h2>Elige tu barbero</h2>
                                </div>
                                <div className="barbers-list">
                                  <motion.div
                                    whileTap={{ scale: 0.98 }}
                                    className={`barber-card barber-card-any ${selectedPeluquero?.id === 'any' ? 'selected' : ''}`}
                                    onClick={() => handleSelectBarber({ id: 'any', name: 'Cualquiera' })}
                                  >
                                    <div className="barber-avatar barber-avatar-any">
                                      <User size={22} />
                                    </div>
                                    <div className="barber-info">
                                      <div className="barber-card-header">
                                        <h3>Cualquiera</h3>
                                      </div>
                                      <p className="barber-bio">El primer barbero disponible atenderá tu cita</p>
                                    </div>
                                    {selectedPeluquero?.id === 'any' && (
                                      <div className="check-indicator"><Check size={14} /></div>
                                    )}
                                  </motion.div>
                                  {eligibleBarbers.map((barber) => (
                                    <motion.div
                                      whileTap={{ scale: 0.98 }}
                                      key={barber.id}
                                      className={`barber-card ${selectedPeluquero?.id === barber.id ? 'selected' : ''}`}
                                      onClick={() => handleSelectBarber(barber)}
                                    >
                                      {barber.avatar ? (
                                        <img src={barber.avatar} alt={barber.name} className="barber-avatar" />
                                      ) : (
                                        <span className="barber-avatar avatar-empty"><User /></span>
                                      )}
                                      <div className="barber-info">
                                        <div className="barber-card-header">
                                          <h3>{barber.name}</h3>
                                          <span className="barber-badge-tag">{barber.specialty}</span>
                                        </div>
                                        <p className="barber-bio">{barber.bio}</p>
                                        <p className="barber-rating">★ {barber.rating}</p>
                                      </div>
                                      {selectedPeluquero?.id === barber.id && (
                                        <div className="check-indicator"><Check size={14} /></div>
                                      )}
                                    </motion.div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {step === 3 && (
                              <div className="step-content">
                                <div className="section-title-wrapper">
                                  <Calendar size={20} className="section-icon" />
                                  <h2>Elige fecha y hora</h2>
                                </div>

                                {/* Calendario */}
                                <div className="cal-wrapper">
                                  <div className="cal-header">
                                    <button className="cal-nav" onClick={prevMonth} aria-label="Mes anterior">
                                      <ChevronLeft size={16} />
                                    </button>
                                    <span className="cal-title">
                                      {calendarView.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
                                    </span>
                                    <button className="cal-nav" onClick={nextMonth} aria-label="Mes siguiente">
                                      <ChevronRight size={16} />
                                    </button>
                                  </div>
                                  <div className="cal-day-names">
                                    {['L','M','X','J','V','S','D'].map(d => (
                                      <div key={d} className="cal-day-name">{d}</div>
                                    ))}
                                  </div>
                                  {/* Desliza lateralmente para cambiar de mes (además de las flechas). */}
                                  <div
                                    className="cal-viewport"
                                    onPointerDown={onCalDown}
                                    onPointerUp={onCalUp}
                                    onClickCapture={onCalClickCapture}
                                  >
                                    <AnimatePresence initial={false} custom={calDir} mode="popLayout">
                                      <motion.div
                                        key={`${calYear}-${calMonth}`}
                                        className="cal-grid"
                                        custom={calDir}
                                        initial={(dir) => ({ x: dir > 0 ? '55%' : dir < 0 ? '-55%' : 0, opacity: 0 })}
                                        animate={{ x: 0, opacity: 1 }}
                                        exit={(dir) => ({ x: dir > 0 ? '-55%' : '55%', opacity: 0 })}
                                        transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
                                      >
                                        {Array.from({ length: calOffset }).map((_, i) => (
                                          <div key={`e-${i}`} className="cal-day-cell empty" />
                                        ))}
                                        {Array.from({ length: calDaysInMonth }, (_, i) => i + 1).map(day => {
                                          const date = new Date(calYear, calMonth, day);
                                          const dateStr = `${calYear}-${String(calMonth + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
                                          const isPast = date < calToday;
                                          const isClosed = !isPast && isDayUnavailable(date);
                                          const isToday = date.getTime() === calToday.getTime();
                                          const isSelected = selectedDate === dateStr;
                                          const disabled = isPast || isClosed;
                                          return (
                                            <button
                                              key={day}
                                              className={`cal-day-cell${isPast ? ' disabled' : ''}${isClosed ? ' closed' : ''}${isToday ? ' today' : ''}${isSelected ? ' selected' : ''}`}
                                              disabled={disabled}
                                              title={isClosed ? 'Cerrado' : undefined}
                                              onClick={() => { setSelectedDate(dateStr); setSelectedTime(''); }}
                                            >
                                              {day}
                                            </button>
                                          );
                                        })}
                                      </motion.div>
                                    </AnimatePresence>
                                  </div>
                                </div>

                                {selectedDate && (
                                  <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="hours-section"
                                  >
                                    <p className="sub-label">
                                      <Clock size={16} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} /> Selecciona la hora
                                    </p>
                                    <div className="hours-grid">
                                      {candidateHours.map((hora) => {
                                        const taken = availableHours !== null && !availableHours.includes(hora);
                                        return (
                                          <motion.button
                                            whileTap={taken ? undefined : { scale: 0.95 }}
                                            key={hora}
                                            disabled={taken || hoursLoading}
                                            className={`hour-pill ${selectedTime === hora ? 'selected' : ''}${taken ? ' taken' : ''}`}
                                            onClick={() => !taken && setSelectedTime(hora)}
                                          >
                                            {hora}
                                          </motion.button>
                                        );
                                      })}
                                    </div>
                                    {candidateHours.length === 0 ? (
                                      <p className="no-hours-msg">Cerrado este día.</p>
                                    ) : availableHours !== null && availableHours.length === 0 && !hoursLoading && (
                                      <div className="waitlist-cta">
                                        <p className="no-hours-msg">No quedan horas libres este día.</p>
                                        {waitlistJoined ? (
                                          <p className="waitlist-joined">✓ Estás en la lista de espera. Te avisaremos si se libera un hueco.</p>
                                        ) : (
                                          <button
                                            type="button"
                                            className="waitlist-btn"
                                            disabled={waitlistJoining}
                                            onClick={handleJoinWaitlist}
                                          >
                                            {waitlistJoining ? 'Apuntando…' : 'Apuntarme a la lista de espera'}
                                          </button>
                                        )}
                                      </div>
                                    )}
                                  </motion.div>
                                )}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Footer Navigation (Solo se muestra cuando no está confirmado) */}
                    {!bookingConfirmed && (
                      <footer className="client-footer-nav">
                        {step > 1 ? (
                          <button className="btn-secondary" onClick={handlePrevStep}>
                            <ChevronLeft size={18} /> Atrás
                          </button>
                        ) : (
                          <div style={{ flex: 1 }}></div>
                        )}

                        {step === 1 && (
                          <button
                            className="btn-primary"
                            disabled={!selectedService}
                            onClick={handleNextStep}
                          >
                            Continuar <ChevronRight size={18} />
                          </button>
                        )}

                        {step === 2 && (
                          <button
                            className="btn-primary"
                            disabled={!selectedPeluquero}
                            onClick={handleNextStep}
                          >
                            Continuar <ChevronRight size={18} />
                          </button>
                        )}

                        {step === 3 && (
                          <button
                            className="btn-primary confirm-btn"
                            disabled={!selectedDate || !selectedTime || bookingLoading}
                            onClick={handleConfirmBooking}
                          >
                            {bookingLoading ? 'Reservando...' : !userSession ? 'Inicia sesión para reservar' : 'Confirmar Reserva'}
                          </button>
                        )}
                      </footer>
                    )}
                    {bookingError && (
                      <p className="auth-message auth-message-error" style={{ margin: '0 20px 16px' }}>{bookingError}</p>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      </div>{/* end main views wrapper */}

      {/* ================= MOBILE TAB: FAVORITOS ================= */}
      {mobileTab === 'favorites' && (
        <div className="mobile-tab-view">
          <div className="mobile-tab-header">
            <h2>Favoritos</h2>
          </div>
          {favorites.length === 0 ? (
            <div className="mobile-empty-state">
              <Heart size={44} />
              <p>Aún no tienes favoritos</p>
              <span>Toca el corazón en una barbería para guardarla aquí</span>
            </div>
          ) : (
            <div className="mobile-favs-list">
              <AnimatePresence mode="popLayout" initial={false}>
              {barberias.filter(b => favorites.includes(b.id)).map(barberia => (
                <motion.div
                  key={barberia.id}
                  className="mobile-fav-card"
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 38, mass: 0.9 }}
                  onClick={() => { handleEnterBarberia(barberia); setMobileTab('explore'); }}
                >
                  {barberia.logo ? (
                    <img src={barberia.logo} alt={barberia.name} className="mobile-fav-img" />
                  ) : (
                    <div className="mobile-fav-img mobile-fav-img-fallback">
                      <span>{barberia.name}</span>
                    </div>
                  )}
                  <div className="mobile-fav-info">
                    <h3>{barberia.name}</h3>
                    <p>{barberia.city} · ★ {barberia.rating}</p>
                  </div>
                  <button className="mobile-fav-heart" onClick={(e) => toggleFavorite(e, barberia.id)} aria-label="Quitar de favoritos">
                    <Heart size={18} fill="currentColor" />
                  </button>
                </motion.div>
              ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}

      {/* ================= MOBILE TAB: MIS CITAS ================= */}
      {mobileTab === 'citas' && (
        <div className="mobile-tab-view">
          <div className="mobile-tab-header">
            <h2>Mis Citas</h2>
          </div>
          {misCitas.length === 0 && misEsperas.length === 0 ? (
            <div className="mobile-empty-state">
              <Calendar size={44} />
              <p>No tienes citas reservadas</p>
              <span>Reserva en una barbería y aparecerá aquí</span>
            </div>
          ) : (
            <>
            {misEsperas.length > 0 && (
              <div className="waitlist-section">
                <h3 className="waitlist-section-title">En lista de espera</h3>
                <div className="mobile-citas-list">
                  {misEsperas.map(w => (
                    <div key={w.id} className="mobile-cita-card">
                      <div className="mobile-cita-header">
                        <h3>{w.barberia}</h3>
                        <button className="mobile-cita-icon-btn delete" onClick={() => handleLeaveWaitlist(w.id)} aria-label="Salir de la lista">
                          <X size={17} />
                        </button>
                      </div>
                      <div className="mobile-cita-details">
                        {w.servicio && <div className="mobile-cita-row"><Scissors size={13} />{w.servicio}</div>}
                        {w.fecha && <div className="mobile-cita-row"><Calendar size={13} />{w.fecha}</div>}
                        <div className="mobile-cita-row mobile-cita-row-hora">
                          <span className="mobile-cita-row-content"><Clock size={13} />{w.franja}</span>
                          <span className="mobile-cita-status-pill waitlist-pill">En espera</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {citasPorConfirmar.length > 0 && (
              <div className="citas-group">
                <h3 className="citas-group-title">Por confirmar</h3>
                <div className="mobile-citas-list">
                  {citasPorConfirmar.map((cita) => renderPendingCita(cita))}
                </div>
              </div>
            )}
            {citasFuturas.length > 0 && (
              <div className="citas-group">
                <h3 className="citas-group-title">Próximas</h3>
                <div className="mobile-citas-list">
                  {citasFuturas.map((cita) => renderCitaCard(cita, false))}
                </div>
              </div>
            )}
            {citasPasadas.length > 0 && (
              <div className="citas-group">
                <h3 className="citas-group-title">Pasadas</h3>
                <div className="mobile-citas-list">
                  {citasPasadas.map((cita) => renderCitaCard(cita, true))}
                </div>
              </div>
            )}
            </>
          )}
        </div>
      )}

      {/* ================= MOBILE TAB: PERFIL ================= */}
      {mobileTab === 'perfil' && (
        <div className="mobile-tab-view profile-tab-view">
          {userSession ? (
            <>
              {/* Hero avatar */}
              <div className="profile-hero-section">
                <div className="profile-avatar-wrap" onClick={() => photoInputRef.current.click()}>
                  {profilePhoto
                    ? <img src={profilePhoto} alt="avatar" className="profile-avatar-img" />
                    : <div className="profile-avatar-placeholder"><User size={38} /></div>
                  }
                  <div className="profile-avatar-camera-btn"><Camera size={13} /></div>
                </div>
                <input ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={handlePhotoChange} />
                <ImageCropper file={cropFile} aspect={1} title="Ajusta tu foto" onCancel={() => setCropFile(null)} onCropped={handleCroppedPhoto} />
                <h2 className="profile-name">{userSession.name}</h2>
                <p className="profile-email">{userSession.email}</p>
              </div>

              {/* Datos personales */}
              <div className="profile-section">
                <div className="profile-section-header">
                  <p className="profile-section-label">Datos personales</p>
                  <button className="profile-edit-btn" onClick={openEditProfile}>
                    <Pencil size={13} /> Editar
                  </button>
                </div>
                <div className="profile-rows-card">
                  <div className="profile-row">
                    <div className="profile-row-left">
                      <User size={17} className="profile-row-icon" />
                      <span>Nombre</span>
                    </div>
                    <span className="profile-row-value">{profileData.name || userSession.name}</span>
                  </div>
                  <div className="profile-row">
                    <div className="profile-row-left">
                      <Mail size={17} className="profile-row-icon" />
                      <span>Correo</span>
                    </div>
                    <span className="profile-row-value">{profileData.email || userSession.email}</span>
                  </div>
                  <div className="profile-row profile-row-last">
                    <div className="profile-row-left">
                      <Phone size={17} className="profile-row-icon" />
                      <span>Teléfono</span>
                    </div>
                    <span className={`profile-row-value ${profileData.phone ? '' : 'profile-row-empty'}`}>{profileData.phone || 'Sin añadir'}</span>
                  </div>
                </div>
              </div>

              {/* Notificaciones */}
              <div className="profile-section">
                <p className="profile-section-label">Notificaciones</p>
                <div className="profile-rows-card">
                  <div className="profile-row">
                    <div className="profile-row-left">
                      <Bell size={17} className="profile-row-icon" />
                      <span>Recordatorios de cita</span>
                    </div>
                    <button
                      className={`profile-toggle${notifs.citas ? ' on' : ''}`}
                      onClick={() => setNotifs(p => ({ ...p, citas: !p.citas }))}
                      aria-label="toggle recordatorios"
                    />
                  </div>
                  <div className="profile-row">
                    <div className="profile-row-left">
                      <Heart size={17} className="profile-row-icon" />
                      <span>Ofertas y promociones</span>
                    </div>
                    <button
                      className={`profile-toggle${notifs.ofertas ? ' on' : ''}`}
                      onClick={() => setNotifs(p => ({ ...p, ofertas: !p.ofertas }))}
                      aria-label="toggle ofertas"
                    />
                  </div>
                  <div className="profile-row profile-row-last">
                    <div className="profile-row-left">
                      <Scissors size={17} className="profile-row-icon" />
                      <span>Novedades de Barbr</span>
                    </div>
                    <button
                      className={`profile-toggle${notifs.novedades ? ' on' : ''}`}
                      onClick={() => setNotifs(p => ({ ...p, novedades: !p.novedades }))}
                      aria-label="toggle novedades"
                    />
                  </div>
                </div>
              </div>

              {/* Preferencias */}
              <div className="profile-section">
                <p className="profile-section-label">Preferencias</p>
                <div className="profile-rows-card">
                  <div className="profile-row">
                    <div className="profile-row-left">
                      <Moon size={17} className="profile-row-icon" />
                      <span>Modo oscuro</span>
                    </div>
                    <button
                      className={`profile-toggle${darkMode ? ' on' : ''}`}
                      onClick={() => { const t = setTheme(darkMode ? 'light' : 'dark'); setDarkMode(t === 'dark'); }}
                      aria-label="toggle modo oscuro"
                    />
                  </div>
                  <div className="profile-row profile-row-last">
                    <div className="profile-row-left">
                      <MapPin size={17} className="profile-row-icon" />
                      <span>Ciudad preferida</span>
                    </div>
                    <select
                      className="profile-select"
                      value={prefCity}
                      onChange={e => setPrefCity(e.target.value)}
                    >
                      <option value="Todas">Todas</option>
                      <option value="Madrid">Madrid</option>
                      <option value="Barcelona">Barcelona</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Ayuda */}
              <div className="profile-section">
                <p className="profile-section-label">Ayuda</p>
                <div className="profile-rows-card">
                  <div className="profile-row profile-row-link profile-row-last" onClick={openSupport}>
                    <div className="profile-row-left">
                      <LifeBuoy size={17} className="profile-row-icon" />
                      <span>Soporte técnico</span>
                      {supportUnseen > 0 && <span className="profile-row-badge">{supportUnseen}</span>}
                    </div>
                    <ChevronRight size={16} className="profile-row-chevron" />
                  </div>
                </div>
              </div>

              {/* Información */}
              <div className="profile-section">
                <p className="profile-section-label">Información</p>
                <div className="profile-rows-card">
                  <div className="profile-row profile-row-link">
                    <div className="profile-row-left">
                      <Shield size={17} className="profile-row-icon" />
                      <span>Privacidad y términos</span>
                    </div>
                    <ChevronRight size={16} className="profile-row-chevron" />
                  </div>
                  <div className="profile-row profile-row-last">
                    <div className="profile-row-left">
                      <Info size={17} className="profile-row-icon" />
                      <span>Versión</span>
                    </div>
                    <span className="profile-row-value">1.0.0</span>
                  </div>
                </div>
              </div>

              {/* Logout */}
              <div className="profile-logout-section">
                <button className="mobile-logout-btn" onClick={handleLogout}>
                  <LogOut size={16} /> Cerrar sesión
                </button>
              </div>
            </>
          ) : (
            <div className="mobile-auth-prompt">
              <User size={48} />
              <h3>Inicia sesión en Barbr</h3>
              <p>Gestiona tus citas y favoritos desde tu cuenta</p>
              <button className="mobile-auth-btn-primary" onClick={() => { setAuthMode('login'); setIsAuthOpen(true); }}>
                <LogIn size={16} /> Iniciar Sesión
              </button>
              <button className="mobile-auth-btn-secondary" onClick={() => { setAuthMode('register'); setIsAuthOpen(true); }}>
                <UserPlus size={16} /> Crear cuenta
              </button>
            </div>
          )}
        </div>
      )}

      <SupportSheet open={supportOpen} onClose={() => setSupportOpen(false)} />

      {/* ================= SHEET: EDITAR CITA ================= */}
      <AnimatePresence>
        {editingCita && (
          <motion.div
            className="edit-profile-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingCita(null)}
          >
            <motion.div
              className="edit-profile-sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="edit-profile-handle" />
              <div className="edit-profile-header">
                <h3>Editar cita</h3>
                <button className="edit-profile-close" onClick={() => setEditingCita(null)}>
                  <X size={20} />
                </button>
              </div>
              <div className="edit-profile-form">
                <div className="edit-cita-info-row">
                  <span className="edit-cita-barberia">{editingCita.barberia}</span>
                  <span className="edit-cita-servicio">{editingCita.servicio} · {editingCita.barbero}</span>
                </div>
                <div className="edit-field-group">
                  <label>Nueva fecha</label>
                  <input
                    type="date"
                    value={editCitaDraft.fecha || ''}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e => setEditCitaDraft(p => ({ ...p, fecha: e.target.value }))}
                  />
                </div>
                <div className="edit-field-group">
                  <label>Nueva hora</label>
                  <select
                    value={editCitaDraft.hora || ''}
                    onChange={e => setEditCitaDraft(p => ({ ...p, hora: e.target.value }))}
                  >
                    <option value="">Selecciona hora</option>
                    {editCandidateHours.map(h => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
                <button
                  className="edit-profile-save-btn"
                  onClick={handleSaveCita}
                  disabled={!editCitaDraft.fecha || !editCitaDraft.hora}
                >
                  <Check size={16} /> Guardar cambios
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= SHEET: EDITAR PERFIL ================= */}
      <AnimatePresence>
        {isEditProfileOpen && (
          <motion.div
            className="edit-profile-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsEditProfileOpen(false)}
          >
            <motion.div
              className="edit-profile-sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="edit-profile-handle" />
              <div className="edit-profile-header">
                <h3>Editar perfil</h3>
                <button className="edit-profile-close" onClick={() => setIsEditProfileOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="edit-profile-form">
                <div className="edit-field-group">
                  <label>Nombre completo</label>
                  <input
                    type="text"
                    placeholder="Tu nombre"
                    value={editDraft.name || ''}
                    onChange={e => setEditDraft(p => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="edit-field-group">
                  <label>Correo electrónico</label>
                  <input
                    type="email"
                    placeholder="tu@email.com"
                    value={editDraft.email || ''}
                    onChange={e => setEditDraft(p => ({ ...p, email: e.target.value }))}
                  />
                </div>
                <div className="edit-field-group">
                  <label>Teléfono</label>
                  <PhoneInput
                    value={editDraft.phone || ''}
                    onChange={(v) => setEditDraft(p => ({ ...p, phone: v }))}
                    placeholder="600 00 00 00"
                  />
                </div>
<div className="edit-field-group">
                  <label>Notas para el barbero</label>
                  <textarea
                    placeholder="Ej: prefiero corte clásico, tengo el pelo muy rizado…"
                    value={editDraft.notes || ''}
                    rows={3}
                    onChange={e => setEditDraft(p => ({ ...p, notes: e.target.value }))}
                  />
                </div>

                <button className="edit-profile-save-btn" onClick={handleSaveProfile}>
                  <Check size={16} /> Guardar cambios
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= MOBILE BOTTOM BAR ================= */}
      <nav className="mobile-bottom-bar">
        <button className={`mobile-nav-item ${mobileTab === 'explore' ? 'active' : ''}`} onClick={() => setMobileTab('explore')}>
          <Search size={22} />
          <span>Explorar</span>
        </button>
        <button className={`mobile-nav-item ${mobileTab === 'favorites' ? 'active' : ''}`} onClick={() => setMobileTab('favorites')}>
          <div className="mobile-nav-icon-wrap">
            <Heart size={22} />
            {favorites.length > 0 && <span className="mobile-nav-badge">{favorites.length}</span>}
          </div>
          <span>Favoritos</span>
        </button>
        <button className={`mobile-nav-item ${mobileTab === 'citas' ? 'active' : ''}`} onClick={() => setMobileTab('citas')}>
          <div className="mobile-nav-icon-wrap">
            <Calendar size={22} />
            {citasFuturas.length > 0 && <span className="mobile-nav-badge">{citasFuturas.length}</span>}
          </div>
          <span>Mis citas</span>
        </button>
        <button className={`mobile-nav-item ${mobileTab === 'perfil' ? 'active' : ''}`} onClick={() => setMobileTab('perfil')}>
          <User size={22} />
          <span>Perfil</span>
        </button>
      </nav>

      {/* ================= MODAL DE RESEÑA ================= */}
      <AnimatePresence>
        {reviewCita && (
          <motion.div
            className="auth-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => { if (!reviewSaving) { setReviewCita(null); setReviewEditId(null); } }}
          >
            <motion.div
              className="review-modal"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="review-close" onClick={() => { setReviewCita(null); setReviewEditId(null); }} aria-label="Cerrar"><X size={20} /></button>
              <h2 className="review-title">{reviewEditId ? 'Editar reseña' : '¿Qué tal tu cita?'}</h2>
              <p className="review-sub">{reviewCita.barberia} · {reviewCita.servicio} · {reviewCita.barbero}</p>
              <div className="review-stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`review-star ${n <= reviewRating ? 'on' : ''}`}
                    onClick={() => setReviewRating(n)}
                    aria-label={`${n} estrellas`}
                  >
                    <Star size={32} fill={n <= reviewRating ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
              <textarea
                className="review-textarea"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={4}
                maxLength={400}
                placeholder="Cuenta qué tal el servicio y el barbero que te atendió…"
              />
              <button
                className="review-submit"
                disabled={reviewRating < 1 || reviewSaving}
                onClick={handleSubmitReview}
              >
                {reviewSaving ? 'Guardando…' : reviewEditId ? 'Guardar cambios' : 'Enviar reseña'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= MODAL DE AUTENTICACIÓN (LOGIN & REGISTRO DE CLIENTES) ================= */}
      <AnimatePresence>
        {isAuthOpen && (
          <motion.div 
            className="auth-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="auth-modal-card"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 280 }}
            >
              <div className="auth-modal-header">
                <h2>{
                  authMode === 'login' ? 'INICIAR SESIÓN'
                  : authMode === 'register' ? 'REGISTRARSE'
                  : authMode === 'forgot' ? 'RECUPERAR CONTRASEÑA'
                  : 'NUEVA CONTRASEÑA'
                }</h2>
                <button className="auth-close-btn" onClick={() => setIsAuthOpen(false)}>
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="auth-form-content">
                {(authMode === 'login' || authMode === 'register') && (
                  <p style={{
                    display: 'flex', alignItems: 'center', gap: 6, margin: '0 0 4px',
                    padding: '9px 12px', borderRadius: 10, fontSize: 13,
                    background: 'var(--surface-hover, #F3F4F6)', color: 'var(--text-muted, #6B7280)',
                  }}>
                    <Info size={14} /> <span>Demo: entra con <strong>cualquier</strong> correo y contraseña.</span>
                  </p>
                )}
                {authMode === 'register' && (
                  <>
                    <div className="form-group">
                      <label>Nombre Completo</label>
                      <input
                        type="text"
                        placeholder="Ingresa tu nombre..."
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Teléfono</label>
                      <PhoneInput
                        value={authPhone}
                        onChange={setAuthPhone}
                        placeholder="600 00 00 00"
                      />
                    </div>
                  </>
                )}

                {authMode !== 'reset' && (
                  <div className="form-group">
                    <label>{authMode === 'login' ? 'Correo o teléfono' : 'Correo Electrónico'}</label>
                    <input
                      type={authMode === 'login' ? 'text' : 'email'}
                      placeholder={authMode === 'login' ? 'Correo o teléfono' : 'ejemplo@correo.com'}
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      required
                    />
                  </div>
                )}

                {authMode !== 'forgot' && (
                  <div className="form-group">
                    <label>{authMode === 'reset' ? 'Nueva contraseña' : 'Contraseña'}</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      required
                    />
                  </div>
                )}

                {(authMode === 'register' || authMode === 'reset') && (
                  <div className="form-group">
                    <label>Repetir contraseña</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={authPassword2}
                      onChange={(e) => setAuthPassword2(e.target.value)}
                      required
                    />
                  </div>
                )}

                {authMode === 'login' && (
                  <button
                    type="button"
                    className="auth-forgot-link"
                    onClick={() => { setAuthMode('forgot'); setAuthError(''); setAuthNotice(''); }}
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                )}

                {authError && <p className="auth-message auth-message-error">{authError}</p>}
                {authNotice && <p className="auth-message auth-message-notice">{authNotice}</p>}

                <button type="submit" className="auth-submit-btn" disabled={authLoading}>
                  {authLoading
                    ? 'Cargando...'
                    : authMode === 'login' ? 'Entrar a Barbr'
                    : authMode === 'register' ? 'Crear Cuenta'
                    : authMode === 'forgot' ? 'Enviar correo'
                    : 'Guardar contraseña'}
                </button>
              </form>

              <div className="auth-toggle-mode">
                {authMode === 'login' ? (
                  <p>¿No tienes cuenta? <span onClick={() => { setAuthMode('register'); setAuthError(''); setAuthNotice(''); }}>Regístrate aquí</span></p>
                ) : authMode === 'register' ? (
                  <p>¿Ya tienes cuenta? <span onClick={() => { setAuthMode('login'); setAuthError(''); setAuthNotice(''); }}>Inicia sesión aquí</span></p>
                ) : (
                  <p><span onClick={() => { setAuthMode('login'); setAuthError(''); setAuthNotice(''); }}>Volver a iniciar sesión</span></p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default App;
