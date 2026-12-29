let ctx,
  out,
  muted = false,
  awaiting = -1
try {
  muted = localStorage.getItem('chessAnalysisMuted') === '1'
} catch {}
function audioReady() {
  if (muted || typeof window === 'undefined') return false
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)()
      out = ctx.createGain()
      out.gain.value = 0.56
      let limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -12
      limiter.ratio.value = 5
      out.connect(limiter)
      limiter.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    return true
  } catch {
    return false
  }
}
function soundIcon() {
  let b = by('sound')
  b.title = muted ? 'Enable sound' : 'Mute sound'
  b.setAttribute('aria-label', b.title)
  b.setAttribute('aria-pressed', String(!muted))
  b.innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="' +
    (muted ? 'M16 10l5 5m0-5-5 5' : 'M16 8q4 4 0 8m3-11q7 7 0 14') +
    '"/></svg>'
}
by('sound').onclick = () => {
  muted = !muted
  try {
    localStorage.setItem('chessAnalysisMuted', muted ? '1' : '0')
  } catch {}
  if (out) out.gain.setTargetAtTime(muted ? 0 : 0.56, ctx.currentTime, 0.006)
  soundIcon()
  if (!muted && audioReady()) knock(ctx.currentTime, 540, 0.72)
}
soundIcon()
function envelope(node, t, length, volume) {
  let gain = ctx.createGain(),
    a = gain.gain
  a.setValueAtTime(0.0001, t)
  a.linearRampToValueAtTime(volume, t + 0.002)
  a.exponentialRampToValueAtTime(0.0001, t + length)
  node.connect(gain)
  gain.connect(out)
}
function ring(t, hz, end, life, level) {
  let tone = ctx.createOscillator()
  tone.frequency.setValueAtTime(hz, t)
  tone.frequency.exponentialRampToValueAtTime(end, t + life * 0.4)
  envelope(tone, t, life, level)
  tone.start(t)
  tone.stop(t + life + 0.01)
}
// Felt compresses before the base settles. Filter short, irregular impulses
// through damped wood resonances, with a little reflected sound from the table.
const impacts = new Map()
// Mono 24 kHz PCM. Decode on first use and avoid repeating the last take.
const lastTake = {}
function contact(kind) {
  let bank = takes[kind],
    i = Math.floor(Math.random() * bank.length)
  if (i === lastTake[kind]) i = (i + 1) % bank.length
  lastTake[kind] = i
  let id = kind + i
  if (impacts.has(id)) return impacts.get(id)
  let raw = atob(bank[i]),
    data = ctx.createBuffer(1, raw.length / 2, 24000),
    a = data.getChannelData(0)
  for (let j = 0; j < a.length; j++) {
    let n = raw.charCodeAt(j * 2) + 256 * raw.charCodeAt(j * 2 + 1)
    a[j] = (n >= 32768 ? n - 65536 : n) / 32768
  }
  impacts.set(id, data)
  return data
}
function knock(t, f, v, kind = 'wood') {
  let src = ctx.createBufferSource(),
    gain = ctx.createGain()
  src.buffer = contact(kind)
  src.playbackRate.value = Math.max(0.76, Math.min(1.26, f / 530))
  gain.gain.value = 0.8 * v
  src.connect(gain)
  gain.connect(out)
  src.start(t)
}
function offeredPiece(m, reply) {
  if (!m || !'nbrq'.includes(m.piece) || value[m.piece] <= (value[m.captured] || 0)) return false
  if (reply?.captured && reply.to === m.to) {
    let recapture = new Chess(reply.after)
      .moves({ verbose: true })
      .some((r) => r.to === m.to && r.captured)
    if (!recapture || value[reply.piece] < value[m.piece] - (value[m.captured] || 0)) return true
  }
  return new Chess(m.after)
    .moves({ verbose: true })
    .some(
      (r) =>
        r.captured &&
        r.to === m.to &&
        (r.piece === 'k' || value[r.piece] < value[m.piece] - (value[m.captured] || 0)),
    )
}
function flashAward(m) {
  if (!m || m.after !== currentFen()) return
  let square = by('board').querySelector('[data-square="' + m.to + '"]')
  if (!square || square.querySelector('.wow')) return
  let [x, y] = squareXY(m.to, flip)
  let el = document.createElement('span')
  el.className = 'wow'
  el.setAttribute('role', 'status')
  el.innerHTML = '<strong>!!</strong><em>Brilliant!</em>'
  for (let i = 0; i < 8; i++) {
    const spark = document.createElement('span')
    spark.className = 'glint'
    spark.style.setProperty('--angle', i * 45 + 22.5 + 'deg')
    spark.style.setProperty('--delay', 55 + (i % 3) * 38 + 'ms')
    el.append(spark)
  }
  el.style.setProperty('--shift', x === 7 ? '-78%' : x === 0 ? '-22%' : '-50%')
  el.style.setProperty('--labelY', y === 0 ? '98%' : '-37%')
  square.classList.remove('pRight')
  square.classList.add('rewarded')
  square.append(el)
}
function brilliance(delay = 0) {
  let m = puzzleMode ? puzzleMove() : pathMoves().at(-1)
  if (m) setTimeout(() => flashAward(m), delay * 1000)

  if (!audioReady()) return
  let t = ctx.currentTime + delay + 0.025
  // A glassy transient blooms into a softer, airy pair of resonances.
  for (let [dt, start, end, life, level] of [
    [0, 1314, 1318, 0.74, 0.113],
    [0.002, 2630, 2636, 0.24, 0.033],
    [0, 475, 660, 0.145, 0.054],
    [0.014, 960, 1000, 0.34, 0.059],
    [0.06, 1342, 1352, 0.6, 0.059],
    [0.071, 2689, 2700, 0.33, 0.018],
    [0.122, 1986, 1990, 0.53, 0.034],
    [0.173, 3020, 3014, 0.42, 0.012],
    [0.085, 674, 673, 0.68, 0.056],
  ])
    ring(t + dt, start, end, life, level)
}
function moveSound(m, rank, reverse = false, land = true) {
  if (!m) return
  if (rank === 0 && !reverse) brilliance(land ? SLIDE_MS / 1000 : 0)
  if (!audioReady()) return
  let t = ctx.currentTime + (land && motion() ? (SLIDE_MS - 10) / 1000 : 0.004),
    f =
      ({ p: 559, n: 507, b: 517, r: 483, q: 467, k: 456 }[m.piece] || 510) *
      (0.985 + Math.random() * 0.03)
  if (reverse) {
    knock(t, f * 0.85, 0.53)
    return
  }
  if (m.captured) {
    let first = Math.max(ctx.currentTime + 0.004, t - 0.082)
    knock(first, 593, 0.82, 'strike')
    t = first + 0.088
  }
  knock(t, f, m.captured ? 1.02 : 0.88, m.captured ? 'heavy' : 'wood')
  if (/^O-O/.test(m.san)) knock(t + 0.102, 450, 0.81)
  if (m.san.endsWith('#')) {
    ring(t + 0.08, 316, 310, 0.76, 0.19)
    ring(t + 0.083, 630, 625, 0.62, 0.08)
    ring(t + 0.092, 949, 944, 0.43, 0.045)
  } else if (m.san.endsWith('+')) {
    ring(t + 0.066, 756, 750, 0.22, 0.047)
    ring(t + 0.067, 1547, 1531, 0.115, 0.014)
    ring(t + 0.103, 987, 980, 0.185, 0.028)
  } else if (m.promotion) ring(t + 0.062, 710, 1350, 0.32, 0.11)
}
