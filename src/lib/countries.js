// Lista de paises con prefijo telefonico (calling code). ISO2 -> usamos el
// codigo para derivar la bandera emoji (no hace falta hardcodear 240 emojis).
// `flag(iso2)` convierte "ES" en 🇪🇸 con los Regional Indicator Symbols.
// Orden: alfabetico por nombre (es-ES). Algunos prefijos los comparten varios
// paises (+1, +7, +44...): cada entrada es independiente para el buscador.

export function flag(iso2) {
  // Cada letra A-Z -> su Regional Indicator (U+1F1E6 + offset). Dos juntas
  // forman la bandera. Si el navegador/SO no las pinta, cae a las 2 letras.
  return iso2
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65))
}

// [nombre, ISO2, prefijo]
const RAW = [
  ['Afganistán', 'AF', '93'],
  ['Albania', 'AL', '355'],
  ['Alemania', 'DE', '49'],
  ['Andorra', 'AD', '376'],
  ['Angola', 'AO', '244'],
  ['Anguila', 'AI', '1264'],
  ['Antigua y Barbuda', 'AG', '1268'],
  ['Arabia Saudí', 'SA', '966'],
  ['Argelia', 'DZ', '213'],
  ['Argentina', 'AR', '54'],
  ['Armenia', 'AM', '374'],
  ['Aruba', 'AW', '297'],
  ['Australia', 'AU', '61'],
  ['Austria', 'AT', '43'],
  ['Azerbaiyán', 'AZ', '994'],
  ['Bahamas', 'BS', '1242'],
  ['Bangladés', 'BD', '880'],
  ['Barbados', 'BB', '1246'],
  ['Baréin', 'BH', '973'],
  ['Bélgica', 'BE', '32'],
  ['Belice', 'BZ', '501'],
  ['Benín', 'BJ', '229'],
  ['Bermudas', 'BM', '1441'],
  ['Bielorrusia', 'BY', '375'],
  ['Bolivia', 'BO', '591'],
  ['Bosnia y Herzegovina', 'BA', '387'],
  ['Botsuana', 'BW', '267'],
  ['Brasil', 'BR', '55'],
  ['Brunéi', 'BN', '673'],
  ['Bulgaria', 'BG', '359'],
  ['Burkina Faso', 'BF', '226'],
  ['Burundi', 'BI', '257'],
  ['Bután', 'BT', '975'],
  ['Cabo Verde', 'CV', '238'],
  ['Camboya', 'KH', '855'],
  ['Camerún', 'CM', '237'],
  ['Canadá', 'CA', '1'],
  ['Catar', 'QA', '974'],
  ['Chad', 'TD', '235'],
  ['Chile', 'CL', '56'],
  ['China', 'CN', '86'],
  ['Chipre', 'CY', '357'],
  ['Ciudad del Vaticano', 'VA', '379'],
  ['Colombia', 'CO', '57'],
  ['Comoras', 'KM', '269'],
  ['Congo', 'CG', '242'],
  ['Congo (RD)', 'CD', '243'],
  ['Corea del Norte', 'KP', '850'],
  ['Corea del Sur', 'KR', '82'],
  ['Costa de Marfil', 'CI', '225'],
  ['Costa Rica', 'CR', '506'],
  ['Croacia', 'HR', '385'],
  ['Cuba', 'CU', '53'],
  ['Curazao', 'CW', '599'],
  ['Dinamarca', 'DK', '45'],
  ['Dominica', 'DM', '1767'],
  ['Ecuador', 'EC', '593'],
  ['Egipto', 'EG', '20'],
  ['El Salvador', 'SV', '503'],
  ['Emiratos Árabes Unidos', 'AE', '971'],
  ['Eritrea', 'ER', '291'],
  ['Eslovaquia', 'SK', '421'],
  ['Eslovenia', 'SI', '386'],
  ['España', 'ES', '34'],
  ['Estados Unidos', 'US', '1'],
  ['Estonia', 'EE', '372'],
  ['Esuatini', 'SZ', '268'],
  ['Etiopía', 'ET', '251'],
  ['Filipinas', 'PH', '63'],
  ['Finlandia', 'FI', '358'],
  ['Fiyi', 'FJ', '679'],
  ['Francia', 'FR', '33'],
  ['Gabón', 'GA', '241'],
  ['Gambia', 'GM', '220'],
  ['Georgia', 'GE', '995'],
  ['Ghana', 'GH', '233'],
  ['Gibraltar', 'GI', '350'],
  ['Granada', 'GD', '1473'],
  ['Grecia', 'GR', '30'],
  ['Groenlandia', 'GL', '299'],
  ['Guadalupe', 'GP', '590'],
  ['Guam', 'GU', '1671'],
  ['Guatemala', 'GT', '502'],
  ['Guayana Francesa', 'GF', '594'],
  ['Guinea', 'GN', '224'],
  ['Guinea Ecuatorial', 'GQ', '240'],
  ['Guinea-Bisáu', 'GW', '245'],
  ['Guyana', 'GY', '592'],
  ['Haití', 'HT', '509'],
  ['Honduras', 'HN', '504'],
  ['Hong Kong', 'HK', '852'],
  ['Hungría', 'HU', '36'],
  ['India', 'IN', '91'],
  ['Indonesia', 'ID', '62'],
  ['Irak', 'IQ', '964'],
  ['Irán', 'IR', '98'],
  ['Irlanda', 'IE', '353'],
  ['Isla de Man', 'IM', '44'],
  ['Islandia', 'IS', '354'],
  ['Islas Caimán', 'KY', '1345'],
  ['Islas Cook', 'CK', '682'],
  ['Islas Feroe', 'FO', '298'],
  ['Islas Malvinas', 'FK', '500'],
  ['Islas Marshall', 'MH', '692'],
  ['Islas Salomón', 'SB', '677'],
  ['Islas Vírgenes Británicas', 'VG', '1284'],
  ['Islas Vírgenes de EE. UU.', 'VI', '1340'],
  ['Israel', 'IL', '972'],
  ['Italia', 'IT', '39'],
  ['Jamaica', 'JM', '1876'],
  ['Japón', 'JP', '81'],
  ['Jordania', 'JO', '962'],
  ['Kazajistán', 'KZ', '7'],
  ['Kenia', 'KE', '254'],
  ['Kirguistán', 'KG', '996'],
  ['Kiribati', 'KI', '686'],
  ['Kosovo', 'XK', '383'],
  ['Kuwait', 'KW', '965'],
  ['Laos', 'LA', '856'],
  ['Lesoto', 'LS', '266'],
  ['Letonia', 'LV', '371'],
  ['Líbano', 'LB', '961'],
  ['Liberia', 'LR', '231'],
  ['Libia', 'LY', '218'],
  ['Liechtenstein', 'LI', '423'],
  ['Lituania', 'LT', '370'],
  ['Luxemburgo', 'LU', '352'],
  ['Macao', 'MO', '853'],
  ['Macedonia del Norte', 'MK', '389'],
  ['Madagascar', 'MG', '261'],
  ['Malasia', 'MY', '60'],
  ['Malaui', 'MW', '265'],
  ['Maldivas', 'MV', '960'],
  ['Malí', 'ML', '223'],
  ['Malta', 'MT', '356'],
  ['Marruecos', 'MA', '212'],
  ['Martinica', 'MQ', '596'],
  ['Mauricio', 'MU', '230'],
  ['Mauritania', 'MR', '222'],
  ['México', 'MX', '52'],
  ['Micronesia', 'FM', '691'],
  ['Moldavia', 'MD', '373'],
  ['Mónaco', 'MC', '377'],
  ['Mongolia', 'MN', '976'],
  ['Montenegro', 'ME', '382'],
  ['Montserrat', 'MS', '1664'],
  ['Mozambique', 'MZ', '258'],
  ['Myanmar', 'MM', '95'],
  ['Namibia', 'NA', '264'],
  ['Nauru', 'NR', '674'],
  ['Nepal', 'NP', '977'],
  ['Nicaragua', 'NI', '505'],
  ['Níger', 'NE', '227'],
  ['Nigeria', 'NG', '234'],
  ['Noruega', 'NO', '47'],
  ['Nueva Caledonia', 'NC', '687'],
  ['Nueva Zelanda', 'NZ', '64'],
  ['Omán', 'OM', '968'],
  ['Países Bajos', 'NL', '31'],
  ['Pakistán', 'PK', '92'],
  ['Palaos', 'PW', '680'],
  ['Palestina', 'PS', '970'],
  ['Panamá', 'PA', '507'],
  ['Papúa Nueva Guinea', 'PG', '675'],
  ['Paraguay', 'PY', '595'],
  ['Perú', 'PE', '51'],
  ['Polinesia Francesa', 'PF', '689'],
  ['Polonia', 'PL', '48'],
  ['Portugal', 'PT', '351'],
  ['Puerto Rico', 'PR', '1787'],
  ['Reino Unido', 'GB', '44'],
  ['República Centroafricana', 'CF', '236'],
  ['República Checa', 'CZ', '420'],
  ['República Dominicana', 'DO', '1809'],
  ['Reunión', 'RE', '262'],
  ['Ruanda', 'RW', '250'],
  ['Rumanía', 'RO', '40'],
  ['Rusia', 'RU', '7'],
  ['Sáhara Occidental', 'EH', '212'],
  ['Samoa', 'WS', '685'],
  ['Samoa Americana', 'AS', '1684'],
  ['San Cristóbal y Nieves', 'KN', '1869'],
  ['San Marino', 'SM', '378'],
  ['San Vicente y las Granadinas', 'VC', '1784'],
  ['Santa Lucía', 'LC', '1758'],
  ['Santo Tomé y Príncipe', 'ST', '239'],
  ['Senegal', 'SN', '221'],
  ['Serbia', 'RS', '381'],
  ['Seychelles', 'SC', '248'],
  ['Sierra Leona', 'SL', '232'],
  ['Singapur', 'SG', '65'],
  ['Siria', 'SY', '963'],
  ['Somalia', 'SO', '252'],
  ['Sri Lanka', 'LK', '94'],
  ['Sudáfrica', 'ZA', '27'],
  ['Sudán', 'SD', '249'],
  ['Sudán del Sur', 'SS', '211'],
  ['Suecia', 'SE', '46'],
  ['Suiza', 'CH', '41'],
  ['Surinam', 'SR', '597'],
  ['Tailandia', 'TH', '66'],
  ['Taiwán', 'TW', '886'],
  ['Tanzania', 'TZ', '255'],
  ['Tayikistán', 'TJ', '992'],
  ['Timor Oriental', 'TL', '670'],
  ['Togo', 'TG', '228'],
  ['Tonga', 'TO', '676'],
  ['Trinidad y Tobago', 'TT', '1868'],
  ['Túnez', 'TN', '216'],
  ['Turkmenistán', 'TM', '993'],
  ['Turquía', 'TR', '90'],
  ['Tuvalu', 'TV', '688'],
  ['Ucrania', 'UA', '380'],
  ['Uganda', 'UG', '256'],
  ['Uruguay', 'UY', '598'],
  ['Uzbekistán', 'UZ', '998'],
  ['Vanuatu', 'VU', '678'],
  ['Venezuela', 'VE', '58'],
  ['Vietnam', 'VN', '84'],
  ['Yemen', 'YE', '967'],
  ['Yibuti', 'DJ', '253'],
  ['Zambia', 'ZM', '260'],
  ['Zimbabue', 'ZW', '263'],
]

export const COUNTRIES = RAW.map(([name, iso2, dial]) => ({
  name,
  iso2,
  dial, // sin el "+"
  flag: flag(iso2),
}))

export const DEFAULT_COUNTRY = COUNTRIES.find((c) => c.iso2 === 'ES')

// Normaliza para buscar sin acentos ni mayusculas (rango Unicode de combining
// marks escapado -> robusto, no depende de caracteres literales en el fuente).
const norm = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// Busca por nombre (palabra) o por prefijo (con o sin "+").
export function searchCountries(query) {
  const q = norm(query.trim())
  if (!q) return COUNTRIES
  const qDial = q.replace(/^\+/, '')
  return COUNTRIES.filter(
    (c) => norm(c.name).includes(q) || c.dial.startsWith(qDial) || c.iso2.toLowerCase() === q,
  )
}

// Longitud (en digitos) del numero NACIONAL para los paises mas frecuentes.
// Sin libreria -> solo cubrimos los comunes; el resto usa un rango generico.
// Valor: numero exacto de digitos, o [min,max] si el pais admite varias.
const NATIONAL_LEN = {
  ES: 9, FR: 9, PT: 9, IT: [9, 10], DE: [10, 11], GB: 10, IE: 9,
  NL: 9, BE: 9, CH: 9, AT: [10, 11], LU: 9,
  US: 10, CA: 10, MX: 10, BR: 11, AR: 10, CO: 10, CL: 9, PE: 9,
  VE: 10, EC: 9, UY: 8, BO: 8, PY: 9,
  MA: 9, DZ: 9, TN: 8,
  RU: 10, UA: 9, PL: 9, RO: 9, CZ: 9, SE: [7, 9], NO: 8, DK: 8, FI: [9, 10],
  GR: 10, TR: 10, IL: 9,
  CN: 11, JP: [10, 11], KR: [9, 10], IN: 10, ID: [9, 12], PK: 10, PH: 10,
  TH: 9, VN: 9, MY: [9, 10], SG: 8, AU: 9, NZ: [8, 9], ZA: 9,
  AE: 9, SA: 9, QA: 8, EG: 10,
}
// Rango generico para paises sin entrada: numeros telefonicos nacionales
// tipicos van de 6 a 12 digitos.
const GENERIC_LEN = [6, 12]

// Devuelve [min, max] de digitos nacionales para un ISO2.
export function nationalLenRange(iso2) {
  const v = NATIONAL_LEN[iso2]
  if (v == null) return GENERIC_LEN
  return Array.isArray(v) ? v : [v, v]
}

// maxLength util para el input (el max del rango).
export function nationalMaxLen(iso2) {
  return nationalLenRange(iso2)[1]
}

// ¿Los digitos nacionales tienen una longitud valida para el pais?
export function isValidNational(iso2, digits) {
  const d = String(digits || '').replace(/\D/g, '')
  const [min, max] = nationalLenRange(iso2)
  return d.length >= min && d.length <= max
}

// Dado un E.164 guardado ("+34600..."), separa el pais (longest-match sobre el
// prefijo) y el resto como numero nacional. Si no hay match, asume el pais por
// defecto y todo el digito como nacional. Devuelve { country, national }.
export function parseE164(value) {
  const digits = String(value || '').replace(/[^\d+]/g, '')
  if (digits.startsWith('+')) {
    const rest = digits.slice(1)
    // Probar prefijos mas largos primero (+1 vs +1264, +7 vs ...).
    const byLen = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length)
    const hit = byLen.find((c) => rest.startsWith(c.dial))
    if (hit) return { country: hit, national: rest.slice(hit.dial.length) }
  }
  return { country: DEFAULT_COUNTRY, national: digits.replace(/^\+/, '') }
}

// Formatea los digitos nacionales en bloques legibles. Genérico (sin reglas por
// pais): grupos de 3-2-2-2... que es comodo de leer para la mayoria de moviles.
export function formatNational(digits) {
  const d = String(digits || '').replace(/\D/g, '')
  if (!d) return ''
  const parts = [d.slice(0, 3)]
  let i = 3
  while (i < d.length) {
    parts.push(d.slice(i, i + 2))
    i += 2
  }
  return parts.join(' ')
}
