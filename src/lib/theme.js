// Tema claro/oscuro persistido en localStorage y aplicado a <html data-theme>.
const KEY = 'barbr-clientes-theme'

export function initTheme() {
  const t = localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'
  document.documentElement.dataset.theme = t
  return t
}

export function getTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function setTheme(t) {
  const theme = t === 'dark' ? 'dark' : 'light'
  localStorage.setItem(KEY, theme)
  document.documentElement.dataset.theme = theme
  return theme
}
