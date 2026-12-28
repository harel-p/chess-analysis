const themeMedia = window.matchMedia('(prefers-color-scheme: dark)')
let savedTheme
try {
  savedTheme = localStorage.getItem('chess-analysis-theme')
} catch {}
function applyTheme() {
  const dark = savedTheme === 'dark' || (savedTheme !== 'light' && themeMedia.matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  const icon = document.getElementById('siteIcon')
  const iconURL = icon.href.replace(/%23(?:195840|95dbb2)/, dark ? '%2395dbb2' : '%23195840')
  if (icon.href !== iconURL) icon.href = iconURL
  const toggle = document.getElementById('themeToggle')
  if (toggle) {
    toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
    toggle.setAttribute('aria-pressed', String(dark))
  }
}
applyTheme()
themeMedia.addEventListener?.('change', applyTheme)
