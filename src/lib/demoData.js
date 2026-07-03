// ============================================================================
// Datos de DEMO (estáticos, sin backend)
// ----------------------------------------------------------------------------
// Catálogo ficticio de barberías. Mismas claves (snake_case) que devolvería la
// API real, para reutilizar la misma capa de transformación en queries.js.
// No hay datos personales reales: nombres, teléfonos y reseñas son inventados.
// ============================================================================

// Horario estándar: Lun–Sáb abierto, Domingo cerrado.
const STD = (o = '09:00', c = '20:00') =>
  [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
    weekday,
    closed: weekday === 6,
    open_time: o,
    close_time: c,
    intervals: null,
  }))

export const RAW_BARBERIAS = [
  // ----------------------------------------------------------------- Rubén Herreros
  {
    id: 'b1',
    name: 'Rubén Herreros',
    logo: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1200&auto=format&fit=crop',
    slogan: 'Cortes con carácter, estilo con precisión. Tu momento de cuidado personal en las mejores manos profesionales.',
    address: 'Calle Gran Vía, 45, 28013 Madrid',
    city: 'Madrid',
    phone: '+34 910 000 000',
    instagram: '@rubenherrerosbarberia',
    rating: '5.0',
    reviews: '4',
    bg_image: null,
    mensaje: '¡Bienvenido a Rubén Herreros Barbería! Somos un espacio dedicado al cuidado y estilo masculino con más de 10 años de experiencia. Cada cliente es único y merece un servicio personalizado. Reserva tu cita online y déjate mimar por nuestro equipo de profesionales.',
    slot_interval: 30,
    business_hours: STD(),
    peluqueros: [
      { id: 1, name: 'Rubén Herreros', specialty: 'Master Barber', avatar: 'https://i.pravatar.cc/160?img=33', rating: '5.0 (148 reseñas)', bio: 'Fundador y especialista en cortes clásicos, degradados y perfilado tradicional a navaja.', active: true, sort_order: 0, peluquero_servicios: [], peluquero_hours: [] },
      { id: 2, name: 'Álvaro Barber', specialty: 'Fades & Stylist', avatar: 'https://i.pravatar.cc/160?img=49', rating: '4.9 (112 reseñas)', bio: 'Experto en las últimas tendencias urbanas, degradados complejos, peinados modernos y color.', active: true, sort_order: 1, peluquero_servicios: [{ peluquero_id: 2 }], peluquero_hours: [] },
    ],
    // Servicios 1–6: cualquiera. 7–16: solo Álvaro (demo de "servicios por barbero").
    servicios: [
      { id: 1, name: 'Corte básico', price: 13, price_label: null, duration: 20, descr: 'Corte básico clásico con acabado profesional.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 2, name: 'Corte + Cejas + Barba', price: 19, price_label: null, duration: 60, descr: 'Servicio completo: corte de cabello premium, cejas y arreglo de barba.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 3, name: 'Corte + Barba', price: 17, price_label: null, duration: 50, descr: 'Corte de cabello más arreglo, perfilado y toalla caliente de barba.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 4, name: 'Corte niño', price: 12, price_label: null, duration: 30, descr: 'Corte de cabello adaptado para menores de 10 años.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 5, name: 'Corte degradado', price: 13, price_label: null, duration: 40, descr: 'Degradado profesional con máquina y acabado a tijera.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 6, name: 'Corte + Cejas', price: 15, price_label: null, duration: 40, descr: 'Corte de cabello más diseño y perfilado de cejas a navaja.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 7, name: 'Corte jubilado · Álvaro', price: 9, price_label: null, duration: 15, descr: 'Corte especial para jubilados, rápido y tradicional.', barber_id: 2, active: true, peluquero_servicios: [{ peluquero_id: 2 }] },
      { id: 8, name: 'Rapado con máquina · Álvaro', price: 10, price_label: null, duration: 15, descr: 'Rapado al cero completo y lavado con champú especial.', barber_id: 2, active: true, peluquero_servicios: [{ peluquero_id: 2 }] },
      { id: 9, name: 'Arreglo de Barba · Álvaro', price: 6, price_label: null, duration: 15, descr: 'Arreglo, perfilado y definición de barba con hidratación.', barber_id: 2, active: true, peluquero_servicios: [{ peluquero_id: 2 }] },
      { id: 14, name: 'Corte + Barba · Álvaro', price: 16, price_label: null, duration: 40, descr: 'Corte de cabello más arreglo y perfilado de barba.', barber_id: 2, active: true, peluquero_servicios: [{ peluquero_id: 2 }] },
      { id: 15, name: 'Corte degradado · Álvaro', price: 12, price_label: null, duration: 30, descr: 'Degradado urbano ultra preciso de última tendencia.', barber_id: 2, active: true, peluquero_servicios: [{ peluquero_id: 2 }] },
      { id: 16, name: 'Mechas con Corte · Álvaro', price: 40, price_label: null, duration: 60, descr: 'Tratamiento de mechas premium más corte de cabello incluido.', barber_id: 2, active: true, peluquero_servicios: [{ peluquero_id: 2 }] },
      { id: 13, name: 'Color y Corte · Álvaro', price: null, price_label: 'Precio variable', duration: 60, descr: 'Coloración de cabello más corte de diseño. Consultar precio en local.', barber_id: 2, active: true, peluquero_servicios: [{ peluquero_id: 2 }] },
    ],
    gallery: [
      { url: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=800&auto=format&fit=crop', sort_order: 1 },
      { url: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&auto=format&fit=crop', sort_order: 2 },
      { url: 'https://images.unsplash.com/photo-1622287162716-f311baa1a2b8?w=800&auto=format&fit=crop', sort_order: 3 },
      { url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&auto=format&fit=crop', sort_order: 4 },
      { url: 'https://images.unsplash.com/photo-1503443207922-dff7d543fd0e?w=800&auto=format&fit=crop', sort_order: 5 },
    ],
    resenas: [
      { autor: 'Carlos M.', texto: 'Excelente trato y corte perfectísimo. Rubén sabe exactamente lo que quieres sin tener que explicar mucho. Repito seguro.', rating: 5, fecha: 'hace 2 días', barbero_name: null },
      { autor: 'Javier R.', texto: 'Llevo 3 años viniendo. Los mejores degradados de Madrid sin duda. Álvaro hace unas mechas espectaculares también.', rating: 5, fecha: 'hace 1 semana', barbero_name: null },
      { autor: 'Miguel A.', texto: 'Primera vez y quedé muy satisfecho. El ambiente es tranquilo y profesional. El precio es más que justo para la calidad.', rating: 5, fecha: 'hace 2 semanas', barbero_name: null },
      { autor: 'Daniel S.', texto: 'Siempre salgo con el corte perfecto. Recomiendo pedir con Rubén para cortes clásicos y con Álvaro para algo más moderno.', rating: 5, fecha: 'hace 1 mes', barbero_name: null },
    ],
  },

  // ----------------------------------------------------------------- Gentlemen's Club
  {
    id: 'b2',
    name: "Gentlemen's Club",
    logo: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1200&auto=format&fit=crop',
    slogan: 'El santuario del caballero moderno. Un espacio de confort donde el corte de cabello se convierte en un ritual clásico de distinción.',
    address: 'Passeig de Gràcia, 78, 08008 Barcelona',
    city: 'Barcelona',
    phone: '+34 930 000 000',
    instagram: '@gentlemensclub_bcn',
    rating: '4.8',
    reviews: '4',
    bg_image: null,
    mensaje: "Bienvenido al Gentlemen's Club, el santuario del caballero moderno en el corazón de Barcelona. Nuestro equipo de artistas internacionales ofrece una experiencia que va más allá del corte de cabello. Reserva tu ritual y descubre la diferencia.",
    slot_interval: 30,
    business_hours: STD(),
    peluqueros: [
      { id: 3, name: 'Marco Russo', specialty: 'Italian Barber', avatar: 'https://i.pravatar.cc/160?img=11', rating: '4.9 (78 reseñas)', bio: 'Formado en Milán, especialista en afeitado a navaja clásico, masajes faciales y tijera clásica.', active: true, sort_order: 0, peluquero_servicios: [], peluquero_hours: [] },
      { id: 4, name: 'Sofía Vegas', specialty: 'Hair Tattoo Specialist', avatar: 'https://i.pravatar.cc/160?img=32', rating: '4.8 (18 reseñas)', bio: 'Artista de Hair Tattoo, cortes degradados urbanos extremos y diseños de peinados geométricos.', active: true, sort_order: 1, peluquero_servicios: [], peluquero_hours: [] },
    ],
    servicios: [
      { id: 21, name: 'Corte de diseño Italiano', price: 25, price_label: null, duration: 40, descr: 'Corte clásico tijera estilizado, lavado premium con aromaterapia y peinado.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 22, name: 'Afeitado Tradicional', price: 20, price_label: null, duration: 30, descr: 'Afeitado completo a navaja con toalla caliente, aceites aromáticos y bálsamo.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 23, name: 'Diseño de Barba Gentlemen', price: 15, price_label: null, duration: 25, descr: 'Perfilado milimétrico, arreglo de longitud y aplicación de aceites premium de barba.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 24, name: 'Ritual Capilar SPA', price: 30, price_label: null, duration: 45, descr: 'Tratamiento exfoliante de cuero cabelludo, masaje capilar relajante y ampolla nutritiva.', barber_id: null, active: true, peluquero_servicios: [] },
    ],
    gallery: [
      { url: 'https://images.unsplash.com/photo-1534297635766-a262cdcb8ee4?w=800&auto=format&fit=crop', sort_order: 1 },
      { url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&auto=format&fit=crop', sort_order: 2 },
      { url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800&auto=format&fit=crop', sort_order: 3 },
      { url: 'https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?w=800&auto=format&fit=crop', sort_order: 4 },
      { url: 'https://images.unsplash.com/photo-1562004760-aceed7bb0fe3?w=800&auto=format&fit=crop', sort_order: 5 },
    ],
    resenas: [
      { autor: 'Alberto P.', texto: 'El afeitado a navaja de Marco es una experiencia de lujo. Desde que descubrí este sitio no voy a otro. Un santuario de verdad.', rating: 5, fecha: 'hace 3 días', barbero_name: null },
      { autor: 'Sergio V.', texto: 'Sofía me hizo un hair tattoo increíble. Nivel de artista total. El local tiene un ambiente muy especial, te sientes en otro mundo.', rating: 5, fecha: 'hace 5 días', barbero_name: null },
      { autor: 'Pedro L.', texto: 'El ritual capilar SPA es brutal. Salí completamente relajado y con el cabello perfecto. Vale cada céntimo.', rating: 4, fecha: 'hace 3 semanas', barbero_name: null },
      { autor: 'Raúl C.', texto: 'Marco tiene manos mágicas para el afeitado clásico. Precio alto pero calidad excepcional. Para ocasiones especiales es insuperable.', rating: 5, fecha: 'hace 1 mes', barbero_name: null },
    ],
  },

  // ----------------------------------------------------------------- La Navaja (turnos partidos + intervalo 20')
  {
    id: 'barber-a-manolo',
    name: 'La Navaja Barbería',
    logo: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=1200&auto=format&fit=crop',
    slogan: 'Tradición y navaja en el corazón de Castellón.',
    address: 'Calle Cataluña, 15',
    city: 'Castellón de la Plana',
    phone: '+34 964 000 001',
    instagram: '@lanavaja.barberia',
    rating: '4.8',
    reviews: '4',
    bg_image: null,
    mensaje: 'En La Navaja llevamos el oficio como se ha hecho siempre: navaja, toalla caliente y un acabado impecable. Reserva y déjate cuidar por nuestro equipo.',
    slot_interval: 20,
    // Turnos partidos (mañana + tarde) distintos por día.
    business_hours: [
      { weekday: 0, closed: false, open_time: '09:00', close_time: '20:00', intervals: [{ open: '09:00', close: '13:00' }, { open: '15:00', close: '20:00' }] },
      { weekday: 1, closed: false, open_time: '09:00', close_time: '20:00', intervals: [{ open: '09:00', close: '13:00' }, { open: '15:00', close: '20:00' }] },
      { weekday: 2, closed: false, open_time: '10:00', close_time: '16:00', intervals: [{ open: '10:00', close: '16:00' }] },
      { weekday: 3, closed: false, open_time: '09:00', close_time: '20:00', intervals: [{ open: '09:00', close: '13:00' }, { open: '15:00', close: '20:00' }] },
      { weekday: 4, closed: false, open_time: '09:00', close_time: '18:00', intervals: [{ open: '09:00', close: '13:00' }, { open: '15:00', close: '18:00' }] },
      { weekday: 5, closed: false, open_time: '09:00', close_time: '13:00', intervals: [{ open: '09:00', close: '13:00' }] },
      { weekday: 6, closed: true, open_time: '09:00', close_time: '20:00', intervals: null },
    ],
    peluqueros: [
      { id: 8, name: 'Manuel Ortega', specialty: 'Barbero · Fundador', avatar: 'https://i.pravatar.cc/160?img=52', rating: '4.8 (52 reseñas)', bio: 'Fundador de La Navaja. Más de 15 años dando forma al clásico con navaja y tijera.', active: true, sort_order: 0, peluquero_servicios: [], peluquero_hours: [] },
      { id: 9, name: 'Álvaro Gómez', specialty: 'Degradados y corte clásico', avatar: 'https://i.pravatar.cc/160?img=53', rating: '4.7 (41 reseñas)', bio: 'Especialista en degradados limpios y cortes clásicos con buen acabado.', active: true, sort_order: 1, peluquero_servicios: [], peluquero_hours: [] },
      { id: 17, name: 'Rubén Sáez', specialty: 'Barba y navaja', avatar: 'https://i.pravatar.cc/160?img=54', rating: '4.6 (33 reseñas)', bio: 'Perfilado de barba y afeitado a navaja con toalla caliente.', active: true, sort_order: 2, peluquero_servicios: [], peluquero_hours: [] },
    ],
    servicios: [
      { id: 28, name: 'Corte de pelo', price: 13, price_label: null, duration: 30, descr: 'Corte clásico con lavado y peinado.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 30, name: 'Degradado', price: 14, price_label: null, duration: 40, descr: 'Degradado a máquina con acabado a tijera.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 36, name: 'Afeitado a navaja', price: 12, price_label: null, duration: 20, descr: 'Afeitado clásico a navaja con toalla caliente.', barber_id: null, active: true, peluquero_servicios: [] },
    ],
    gallery: [
      { url: 'https://images.unsplash.com/photo-1562004760-aceed7bb0fe3?w=800&auto=format&fit=crop', sort_order: 1 },
      { url: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=800&auto=format&fit=crop', sort_order: 2 },
      { url: 'https://images.unsplash.com/photo-1596728325488-58c87691e9af?w=800&auto=format&fit=crop', sort_order: 3 },
      { url: 'https://images.unsplash.com/photo-1503443207922-dff7d543fd0e?w=800&auto=format&fit=crop', sort_order: 4 },
      { url: 'https://images.unsplash.com/photo-1631206753348-db44968fd440?w=800&auto=format&fit=crop', sort_order: 5 },
    ],
    resenas: [
      { autor: 'Carlos M.', texto: 'Corte impecable y trato de primera. Manuel es un crack con la navaja.', rating: 5, fecha: 'hace 1 semana', barbero_name: 'Manuel Ortega' },
      { autor: 'Jorge L.', texto: 'El degradado que me hizo Álvaro quedó perfecto. Repito seguro.', rating: 5, fecha: 'hace 2 semanas', barbero_name: 'Álvaro Gómez' },
      { autor: 'Diego F.', texto: 'Muy buen arreglo de barba, con toalla caliente. Recomendado.', rating: 4, fecha: 'hace 3 semanas', barbero_name: 'Rubén Sáez' },
      { autor: 'Toni R.', texto: 'Ambiente clásico y buen precio. La mejor de Castellón.', rating: 5, fecha: 'hace 1 mes', barbero_name: 'Manuel Ortega' },
    ],
  },

  // ----------------------------------------------------------------- Bulevar Barbershop
  {
    id: 'peluqueria-loli',
    name: 'Bulevar Barbershop',
    logo: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=1200&auto=format&fit=crop',
    slogan: 'Cortes urbanos y afeitado clásico.',
    address: 'Plaza Mayor, 3',
    city: 'Castellón de la Plana',
    phone: '+34 964 000 002',
    instagram: '@bulevar.barbershop',
    rating: '4.8',
    reviews: '4',
    bg_image: null,
    mensaje: 'Bulevar Barbershop es un espacio moderno en Castellón donde el corte contemporáneo y el afeitado clásico se dan la mano. Te asesoramos para dar con tu mejor estilo.',
    slot_interval: 30,
    business_hours: STD(),
    peluqueros: [
      { id: 10, name: 'Adrián Ferrer', specialty: 'Corte y estilo', avatar: 'https://i.pravatar.cc/160?img=51', rating: '4.7 (38 reseñas)', bio: 'Corte y estilo a medida. Te ayuda a encontrar tu look.', active: true, sort_order: 0, peluquero_servicios: [], peluquero_hours: [] },
      { id: 16, name: 'María León', specialty: 'Estilismo y color', avatar: 'https://i.pravatar.cc/160?img=47', rating: '4.8 (44 reseñas)', bio: 'Estilismo y color con mirada actual y buen gusto.', active: true, sort_order: 1, peluquero_servicios: [], peluquero_hours: [] },
      { id: 15, name: 'José Manuel Díaz', specialty: 'Barba y afeitado', avatar: 'https://i.pravatar.cc/160?img=59', rating: '4.6 (26 reseñas)', bio: 'Barba y afeitado clásico con producto de primera.', active: true, sort_order: 2, peluquero_servicios: [], peluquero_hours: [] },
    ],
    servicios: [
      { id: 31, name: 'Corte de pelo', price: 14, price_label: null, duration: 30, descr: 'Corte a tijera o máquina, lavado y peinado.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 41, name: 'Corte + barba', price: 19, price_label: null, duration: 45, descr: 'Corte completo con perfilado de barba.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 42, name: 'Arreglo de barba', price: 9, price_label: null, duration: 20, descr: 'Perfilado y arreglo de barba.', barber_id: null, active: true, peluquero_servicios: [] },
    ],
    gallery: [
      { url: 'https://images.unsplash.com/photo-1517832606299-7ae9b720a186?w=800&auto=format&fit=crop', sort_order: 1 },
      { url: 'https://images.unsplash.com/photo-1605980776566-0486c3ac7617?w=800&auto=format&fit=crop', sort_order: 2 },
      { url: 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=800&auto=format&fit=crop', sort_order: 3 },
      { url: 'https://images.unsplash.com/photo-1635273051839-003bf06a8751?w=800&auto=format&fit=crop', sort_order: 4 },
      { url: 'https://images.unsplash.com/photo-1587909209111-5097ee578ec3?w=800&auto=format&fit=crop', sort_order: 5 },
    ],
    resenas: [
      { autor: 'Laura V.', texto: 'Cortes modernos y con mucho gusto. María es una artista.', rating: 5, fecha: 'hace 1 semana', barbero_name: 'María León' },
      { autor: 'Pau M.', texto: 'Buen ambiente y resultado top. Muy recomendable.', rating: 5, fecha: 'hace 2 semanas', barbero_name: 'Adrián Ferrer' },
      { autor: 'Nerea S.', texto: 'El arreglo de barba de José Manuel, perfecto.', rating: 4, fecha: 'hace 3 semanas', barbero_name: 'José Manuel Díaz' },
      { autor: 'Marc B.', texto: 'Trato cercano y estilo actual. Volveré seguro.', rating: 5, fecha: 'hace 1 mes', barbero_name: 'María León' },
    ],
  },

  // ----------------------------------------------------------------- Don Manuel
  {
    id: 'manuel',
    name: 'Don Manuel Barbería',
    logo: 'https://images.unsplash.com/photo-1534297635766-a262cdcb8ee4?w=1200&auto=format&fit=crop',
    slogan: 'Barbería clásica andaluza desde el primer corte.',
    address: 'Calle Manuel Arellano, 8',
    city: 'Sevilla',
    phone: '+34 954 000 003',
    instagram: '@donmanuel.barberia',
    rating: '4.8',
    reviews: '4',
    bg_image: null,
    mensaje: 'Don Manuel es una barbería clásica en el centro de Sevilla. Cuidamos cada detalle, del degradado a la barba, con la elegancia de siempre. Reserva tu cita online.',
    slot_interval: 30,
    business_hours: [
      { weekday: 0, closed: false, open_time: '09:30', close_time: '20:00', intervals: null },
      { weekday: 1, closed: false, open_time: '09:30', close_time: '20:00', intervals: null },
      { weekday: 2, closed: false, open_time: '09:30', close_time: '20:00', intervals: null },
      { weekday: 3, closed: false, open_time: '09:30', close_time: '20:00', intervals: null },
      { weekday: 4, closed: false, open_time: '09:30', close_time: '20:00', intervals: null },
      { weekday: 5, closed: false, open_time: '10:00', close_time: '14:00', intervals: null },
      { weekday: 6, closed: true, open_time: '10:00', close_time: '14:00', intervals: null },
    ],
    peluqueros: [
      { id: 20, name: 'Manuel Arellano', specialty: 'Barbero · Fundador', avatar: 'https://i.pravatar.cc/160?img=12', rating: '4.9 (60 reseñas)', bio: 'Fundador de Don Manuel. El clásico sevillano llevado a la perfección.', active: true, sort_order: 0, peluquero_servicios: [], peluquero_hours: [] },
      { id: 21, name: 'Javier Ruiz', specialty: 'Degradados y barba', avatar: 'https://i.pravatar.cc/160?img=60', rating: '4.7 (34 reseñas)', bio: 'Degradados modernos y arreglo de barba con acabado impecable.', active: true, sort_order: 1, peluquero_servicios: [], peluquero_hours: [] },
    ],
    servicios: [
      { id: 37, name: 'Corte de pelo', price: 14, price_label: null, duration: 30, descr: 'Corte a tijera o máquina, lavado y peinado.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 38, name: 'Corte + barba', price: 20, price_label: null, duration: 45, descr: 'Corte completo con arreglo y perfilado de barba.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 39, name: 'Arreglo de barba', price: 9, price_label: null, duration: 20, descr: 'Perfilado y arreglo de barba con toalla caliente.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 40, name: 'Afeitado a navaja', price: 13, price_label: null, duration: 30, descr: 'Afeitado clásico a navaja con ritual completo.', barber_id: null, active: true, peluquero_servicios: [] },
    ],
    gallery: [
      { url: 'https://images.unsplash.com/photo-1622287162716-f311baa1a2b8?w=800&auto=format&fit=crop', sort_order: 1 },
      { url: 'https://images.unsplash.com/photo-1562004760-aceed7bb0fe3?w=800&auto=format&fit=crop', sort_order: 2 },
      { url: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=800&auto=format&fit=crop', sort_order: 3 },
      { url: 'https://images.unsplash.com/photo-1517832606299-7ae9b720a186?w=800&auto=format&fit=crop', sort_order: 4 },
      { url: 'https://images.unsplash.com/photo-1503443207922-dff7d543fd0e?w=800&auto=format&fit=crop', sort_order: 5 },
    ],
    resenas: [
      { autor: 'Antonio G.', texto: 'Trato de diez y un corte perfecto. Repetiré seguro.', rating: 5, fecha: 'hace 1 semana', barbero_name: 'Manuel Arellano' },
      { autor: 'David R.', texto: 'Muy profesionales y puntuales. La barba me quedó genial.', rating: 5, fecha: 'hace 2 semanas', barbero_name: 'Javier Ruiz' },
      { autor: 'Andrés P.', texto: 'Ambiente agradable y buen precio. Recomendado.', rating: 4, fecha: 'hace 1 mes', barbero_name: 'Manuel Arellano' },
      { autor: 'Sergio L.', texto: 'El mejor afeitado a navaja que me han hecho en Sevilla.', rating: 5, fecha: 'hace 2 meses', barbero_name: 'Manuel Arellano' },
    ],
  },

  // ----------------------------------------------------------------- The Fade Room
  {
    id: 'pedro-el-peluquero',
    name: 'The Fade Room',
    logo: 'https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?w=1200&auto=format&fit=crop',
    slogan: 'Especialistas en fades, diseños y barba.',
    address: 'Avenida del Mar, 22',
    city: 'Castellón de la Plana',
    phone: '+34 964 000 004',
    instagram: '@thefaderoom',
    rating: '4.8',
    reviews: '4',
    bg_image: null,
    mensaje: 'En The Fade Room somos especialistas en degradados, diseños y arreglo de barba. Ambiente joven, buena técnica y mejor rollo. Reserva tu cita online.',
    slot_interval: 30,
    business_hours: STD(),
    peluqueros: [
      { id: 5, name: 'José Navarro', specialty: 'Fades y diseños', avatar: 'https://i.pravatar.cc/160?img=13', rating: '4.8 (47 reseñas)', bio: 'Maestro del fade y los diseños. Si buscas algo distinto, es tu barbero.', active: true, sort_order: 0, peluquero_servicios: [], peluquero_hours: [] },
      { id: 6, name: 'Benjamín Cortés', specialty: 'Barba y color', avatar: 'https://i.pravatar.cc/160?img=14', rating: '4.7 (29 reseñas)', bio: 'Barba, color y tendencias. Cuida cada detalle del estilo.', active: true, sort_order: 1, peluquero_servicios: [], peluquero_hours: [] },
      { id: 7, name: 'Jaime Ortiz', specialty: 'Corte clásico', avatar: 'https://i.pravatar.cc/160?img=33', rating: '4.6 (21 reseñas)', bio: 'Corte clásico y atención cercana. Rápido y con estilo.', active: true, sort_order: 2, peluquero_servicios: [], peluquero_hours: [] },
    ],
    servicios: [
      { id: 25, name: 'Corte de pelo', price: 15, price_label: null, duration: 30, descr: 'Corte a máquina o tijera con acabado a tu gusto.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 26, name: 'Arreglo de barba', price: 9, price_label: null, duration: 20, descr: 'Perfilado y arreglo de barba.', barber_id: null, active: true, peluquero_servicios: [] },
      { id: 27, name: 'Degradado + diseño', price: 16, price_label: null, duration: 40, descr: 'Degradado de precisión con diseño personalizado.', barber_id: null, active: true, peluquero_servicios: [] },
    ],
    gallery: [
      { url: 'https://images.unsplash.com/photo-1596728325488-58c87691e9af?w=800&auto=format&fit=crop', sort_order: 1 },
      { url: 'https://images.unsplash.com/photo-1605980776566-0486c3ac7617?w=800&auto=format&fit=crop', sort_order: 2 },
      { url: 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=800&auto=format&fit=crop', sort_order: 3 },
      { url: 'https://images.unsplash.com/photo-1631206753348-db44968fd440?w=800&auto=format&fit=crop', sort_order: 4 },
      { url: 'https://images.unsplash.com/photo-1635273051839-003bf06a8751?w=800&auto=format&fit=crop', sort_order: 5 },
    ],
    resenas: [
      { autor: 'Iván G.', texto: 'Fades brutales, se nota que controlan. Volveré.', rating: 5, fecha: 'hace 1 semana', barbero_name: 'José Navarro' },
      { autor: 'Marc T.', texto: 'Buen diseño de barba y trato cercano.', rating: 5, fecha: 'hace 3 semanas', barbero_name: 'Benjamín Cortés' },
      { autor: 'Rubén A.', texto: 'Rápido y con estilo. Muy recomendable.', rating: 4, fecha: 'hace 1 mes', barbero_name: 'Jaime Ortiz' },
      { autor: 'Hugo S.', texto: 'El sitio para un buen degradado en Castellón.', rating: 5, fecha: 'hace 2 meses', barbero_name: 'José Navarro' },
    ],
  },
]
