import {
  forwardRef, useImperativeHandle, useRef, useState,
  useEffect, useMemo, useCallback, useLayoutEffect,
} from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Search } from 'lucide-react'
import { COUNTRIES, DEFAULT_COUNTRY, searchCountries, parseE164, formatNational, nationalMaxLen } from '../lib/countries'
import './PhoneInput.css'

// Input de telefono con selector de pais + buscador + formato. Sin librerias.
// API controlada: `value` en E.164 ("+34600...") y `onChange(e164)`.
// El dropdown se renderiza en un PORTAL con position:fixed -> no lo recorta el
// overflow:hidden del OnbField del onboarding. Expone focus() via ref.

const EASE = [0.33, 0, 0.2, 1]

const PhoneInput = forwardRef(function PhoneInput({ value = '', onChange, placeholder = '600 00 00 00' }, ref) {
  // Estado derivado del value (E.164) la primera vez; luego lo gobierna el user.
  const parsed = useMemo(() => parseE164(value), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [country, setCountry] = useState(parsed.country || DEFAULT_COUNTRY)
  const [national, setNational] = useState(parsed.national || '')
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)

  const fieldRef = useRef(null)
  const numberRef = useRef(null)
  const searchRef = useRef(null)
  const panelRef = useRef(null)
  const [panelRect, setPanelRect] = useState(null)

  useImperativeHandle(ref, () => ({ focus: () => numberRef.current?.focus() }), [])

  // Emite E.164 hacia el padre cuando cambian pais o numero.
  const emit = useCallback((c, digits) => {
    const d = String(digits).replace(/\D/g, '')
    onChange?.(d ? `+${c.dial}${d}` : '')
  }, [onChange])

  const onNumberChange = (e) => {
    // Solo digitos y truncado al maximo del pais (p.ej. ES=9, US=10).
    const digits = e.target.value.replace(/\D/g, '').slice(0, nationalMaxLen(country.iso2))
    setNational(digits)
    emit(country, digits)
  }

  const pickCountry = (c) => {
    // Al cambiar de pais, re-truncar por si el max del nuevo pais es menor.
    const trimmed = national.slice(0, nationalMaxLen(c.iso2))
    setCountry(c)
    setNational(trimmed)
    emit(c, trimmed)
    setOpen(false)
    setQuery('')
    // Devolver el foco al numero tras elegir pais.
    requestAnimationFrame(() => numberRef.current?.focus())
  }

  const results = useMemo(() => searchCountries(query), [query])
  // Mantener el indice activo dentro de rango al filtrar.
  useEffect(() => { setActiveIdx(0) }, [query])

  // Posiciona el panel (portal, position:fixed) justo bajo el campo.
  const place = useCallback(() => {
    const el = fieldRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setPanelRect({ left: r.left, top: r.bottom + 6, width: r.width })
  }, [])

  useLayoutEffect(() => {
    if (!open) return
    place()
    // Reposicionar en scroll/resize mientras esta abierto.
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [open, place])

  // Al abrir: enfocar el buscador. Cerrar con click fuera o Escape.
  useEffect(() => {
    if (!open) return
    requestAnimationFrame(() => searchRef.current?.focus())
    const onDocDown = (e) => {
      if (fieldRef.current?.contains(e.target) || panelRef.current?.contains(e.target)) return
      setOpen(false); setQuery('')
    }
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); setQuery('') } }
    document.addEventListener('mousedown', onDocDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // Teclado en el buscador: flechas mueven, Enter elige.
  const onSearchKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx((i) => Math.min(i + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); const c = results[activeIdx]; if (c) pickCountry(c) }
  }

  return (
    <div className={`phone-field ${open ? 'is-open' : ''}`} ref={fieldRef}>
      <button
        type="button"
        className="phone-country-btn"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Prefijo: ${country.name} +${country.dial}`}
      >
        <span className="phone-flag" aria-hidden>{country.flag}</span>
        <span className="phone-dial">+{country.dial}</span>
        <ChevronDown className="phone-chevron" size={16} aria-hidden />
      </button>

      <input
        ref={numberRef}
        type="tel"
        inputMode="tel"
        className="phone-number"
        placeholder={placeholder}
        value={formatNational(national)}
        onChange={onNumberChange}
        autoComplete="tel-national"
      />

      {createPortal(
        <AnimatePresence>
          {open && panelRect && (
            <motion.div
              ref={panelRef}
              className="phone-dropdown"
              style={{ left: panelRect.left, top: panelRect.top, width: panelRect.width }}
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.18, ease: EASE } }}
              exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.12, ease: EASE } }}
              role="listbox"
            >
              <div className="phone-search">
                <Search size={16} aria-hidden />
                <input
                  ref={searchRef}
                  type="text"
                  placeholder="Buscar país o prefijo"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onSearchKey}
                  aria-label="Buscar país"
                />
              </div>
              <div className="phone-options">
                {results.length === 0 && <div className="phone-empty">Sin resultados</div>}
                {results.map((c, i) => (
                  <button
                    key={c.iso2}
                    type="button"
                    role="option"
                    aria-selected={c.iso2 === country.iso2}
                    className={`phone-option ${i === activeIdx ? 'is-active' : ''} ${c.iso2 === country.iso2 ? 'is-selected' : ''}`}
                    onMouseEnter={() => setActiveIdx(i)}
                    onClick={() => pickCountry(c)}
                  >
                    <span className="phone-flag" aria-hidden>{c.flag}</span>
                    <span className="phone-option-name">{c.name}</span>
                    <span className="phone-option-dial">+{c.dial}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  )
})

export default PhoneInput
