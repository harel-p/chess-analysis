export function createUsage(siteCode, env = globalThis) {
  const { location, document, navigator, performance } = env
  const code = siteCode.trim().toLowerCase()
  const active =
    /^[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/.test(code) &&
    location.origin === 'https://harel-p.github.io' &&
    location.pathname.startsWith('/chess-analysis/')
  const events = new Set([
    'visit',
    'search-chesscom',
    'search-lichess',
    'search-error',
    'analysis-start',
    'analysis-complete',
    'analysis-error',
    'analysis-stopped',
    'review-open',
    'puzzle-start',
    'puzzle-solved',
    'puzzle-solution',
    'puzzle-hint',
    'puzzle-fallback',
    'feedback-open',
    'duration-under-10s',
    'duration-10-29s',
    'duration-30-59s',
    'duration-60s-plus',
  ])
  const key = 'chess-analysis:metrics-off',
    toggle = document.getElementById('usageToggle')
  const privacy = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1'
  let off = privacy,
    start = null
  try {
    off = off || env.localStorage.getItem(key) === '1'
  } catch {
    off = true
  }
  function send(name) {
    if (!active || off || !events.has(name)) return
    try {
      const q = new URLSearchParams({
        p: name === 'visit' ? '/chess-analysis/' : name,
        e: name === 'visit' ? '0' : '1',
      })
      env
        .fetch('https://' + code + '.goatcounter.com/count?' + q, {
          mode: 'no-cors',
          referrerPolicy: 'no-referrer',
          credentials: 'omit',
          cache: 'no-store',
          keepalive: true,
        })
        .catch(() => {})
    } catch {}
  }
  if (active) {
    document.getElementById('usageInfo').hidden = false
    toggle.checked = !off
    toggle.disabled = privacy
    if (privacy)
      document.getElementById('usageStatus').textContent = 'Disabled by browser privacy settings.'
    toggle.onchange = () => {
      off = !toggle.checked
      try {
        env.localStorage.setItem(key, off ? '1' : '0')
      } catch {
        document.getElementById('usageStatus').textContent = 'Preference applies to this page only.'
      }
      if (!off) send('visit')
    }
    document.getElementById('sendFeedback').addEventListener('click', () => send('feedback-open'))
    send('visit')
  }
  function begin() {
    start = performance.now()
    send('analysis-start')
  }
  function end(outcome = 'analysis-stopped') {
    if (start === null) return
    const seconds = (performance.now() - start) / 1000
    start = null
    send(outcome)
    if (outcome === 'analysis-complete')
      send(
        seconds < 10
          ? 'duration-under-10s'
          : seconds < 30
            ? 'duration-10-29s'
            : seconds < 60
              ? 'duration-30-59s'
              : 'duration-60s-plus',
      )
  }
  return { send, begin, end }
}
