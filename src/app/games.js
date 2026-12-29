let wakeReview
const reviewWorkers = new Set()
function stop() {
  usage.end()
  serial++
  wakeReview?.()
  wakeReview = undefined
  for (let w of reviewWorkers) dispose(w)
  reviewWorkers.clear()
  busy = false
  by('run').textContent = 'Analyze game'
  by('depth').disabled = false
}
let clocks = null,
  viewSide = null
function readTiming(pgn, tc, moves, lichessTimes) {
  let ctrl = String(tc || '')
      .trim()
      .match(/^(\d+)(?:\+(\d+))?$/),
    base = ctrl ? Number(ctrl[1]) : null,
    inc = ctrl ? Number(ctrl[2] || 0) : null
  let times = moves.map(() => null),
    spent = moves.map(() => null),
    exact = moves.map(() => false)
  function seconds(raw) {
    if (!raw || !/^\d+(?::\d+){0,2}(?:\.\d+)?$/.test(raw)) return null
    let n = raw.split(':').reduce((s, x) => 60 * s + Number(x), 0)
    return Number.isFinite(n) ? n : null
  }
  let body = pgn.replace(/^\s*\[\w+\s+"[^"\n]*"\s*\]\s*$/gm, '')
  let level = 0,
    i = -1
  for (let [token] of body.matchAll(/\{[^}]*\}|;[^\n]*|[()]|[^\s(){};]+/g)) {
    if (token === '(') {
      level++
      continue
    }
    if (token === ')') {
      level = Math.max(0, level - 1)
      continue
    }
    if (level) continue
    if (token[0] === '{' || token[0] === ';') {
      if (i < 0 || i >= moves.length) continue
      for (let [, kind, val] of token.matchAll(/\[%([a-z]+)\s+([\d.:]+)\s*\]/gi)) {
        let n = seconds(val)
        if (n == null) continue
        if (kind.toLowerCase() === 'clk') times[i] = n
        if (kind.toLowerCase() === 'emt') {
          spent[i] = n
          exact[i] = true
        }
      }
      continue
    }
    let clean = token
      .replace(/^\d+\.+/, '')
      .replace(/\$\d+|[?!+#]/g, '')
      .replaceAll('0', 'O')
    if (!clean || clean === '...' || clean === '*' || /^(?:O-1|1-O|1\/2-1\/2)$/.test(clean))
      continue
    if (clean === moves[i + 1]?.san.replace(/[?!+#]/g, '')) i++
  }
  if (Array.isArray(lichessTimes))
    for (let j = 0; j < moves.length; j++)
      if (Number.isFinite(lichessTimes[j]) && lichessTimes[j] >= 0) times[j] = lichessTimes[j] / 100
  for (let j = 0; j < moves.length; j++) {
    let last = j < 2 ? base : times[j - 2]
    if (spent[j] != null || inc == null || last == null || times[j] == null) continue
    let delta = last + inc - times[j]
    if (delta >= -0.01) spent[j] = Math.max(0, Math.round(delta * 100) / 100)
  }
  return { base, inc, times, spent, exact, available: times.some((t) => t != null) }
}
function timeLabel(n) {
  if (n == null) return '—'
  let tenths = Math.round(n * 10),
    s = Math.floor(tenths / 10),
    pad = (v) => String(v).padStart(2, '0')
  return (
    (s >= 3600 ? Math.floor(s / 3600) + ':' + pad(Math.floor(s / 60) % 60) : Math.floor(s / 60)) +
    ':' +
    pad(s % 60) +
    (tenths < 100 ? '.' + (tenths % 10) : '')
  )
}
function clockHTML(side) {
  if (preview) return ''
  if (!clocks?.available || branch) return ''
  let idx = at - 1
  if ((idx & 1) !== side) idx--
  let n =
    finalFlag() && side === (result === '1-0' ? 1 : 0)
      ? 0
      : idx < 0
        ? clocks.base
        : clocks.times[idx]
  if (n == null) return ''
  return (
    '<span class="clock ' +
    (n < 10 ? 'urgent' : '') +
    '" title="' +
    (idx < 0 ? 'Starting time' : 'Time left after the last move') +
    '"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="6.5"/><path d="M8 4v4l3 2"/></svg>' +
    timeLabel(n) +
    '</span>'
  )
}
function spentHTML(i) {
  let n = clocks?.spent[i]
  if (n == null) return ''
  return (
    '<span class="spent" title="' +
    (clocks.exact[i] ? 'Recorded' : 'Estimated') +
    ' time used">' +
    (n < 60 ? n.toFixed(1) + 's' : timeLabel(n)) +
    '</span>'
  )
}
function load(
  pgn,
  players,
  black = false,
  sample = false,
  origin = '',
  elos = [],
  game = null,
  saved = null,
) {
  if (!Chess) throw Error('Chess library unavailable. Reconnect and reload the page.')
  let c = new Chess()
  c.loadPgn(pgn.trim().replace(/\r/g, ''))
  let h = c.getHeaders?.() || c.header(),
    a = c.history({ verbose: true })
  if (!a.length || a[0].before !== new Chess().fen())
    throw Error('Use a standard chess game from the starting position.')
  if (puzzleMode || studying) {
    let fromGame = !!training
    stopPuzzles()
    setSection(false)
    if (!fromGame) history.pushState(null, '', './')
  }
  stopPosition()
  home = false
  by('reviewSide').classList.remove('home', 'activePosition')
  document.querySelectorAll('.controls button[data-nav]').forEach((b) => (b.disabled = false))
  stopPlayback()
  stop()
  moves = a
  positions = [a[0].before, ...a.map((v) => v.after)]
  names = players || [h.White || 'White', h.Black || 'Black']
  flip = black
  result = h.Result || pgn.trim().match(/(1-0|0-1|1\/2-1\/2)$/)?.[0] || ''
  scores = []
  grades = []
  source =
    origin ||
    (/lichess\.org/i.test(h.Site) ? 'Lichess' : /chess\.com/i.test(h.Site) ? 'Chess.com' : '')
  users = sample ? [] : game ? [game.white.username, game.black.username] : [h.White, h.Black]
  if (game?.white.result === 'win') result = '1-0'
  if (game?.black.result === 'win') result = '0-1'
  drawReason = drawLabel(c, result, h.Termination, game)
  if (drawReason) result = '1/2-1/2'
  timedOut =
    ['1-0', '0-1'].includes(result) &&
    ([game?.white.result, game?.black.result, game?.status].some((x) =>
      ['timeout', 'outoftime'].includes(x),
    ) ||
      /on time\b|time forfeit|out of time|timed? ?out|flag (?:fell|fall)/i.test(
        h.Termination || '',
      ))
  let sides = game
    ? [game.white, game.black].map(({ username, rating, result }) => ({ username, rating, result }))
    : null
  currentReview = sample
    ? null
    : {
        pgn,
        resigned:
          [game?.white.result, game?.black.result, game?.status].some((cause) =>
            /^(resign|resigned|resignation)$/i.test(cause),
          ) || /\bresign(?:s|ed|ation)?\b/i.test(h.Termination || ''),
        players,
        black,
        origin: source,
        elos,
        game: game
          ? {
              white: sides[0],
              black: sides[1],
              clocks: game.clocks,
              time_control: game.time_control,
              status: game.status,
              time_class: game.time_class,
              end_time: game.end_time,
              opening: game.opening,
            }
          : null,
      }
  viewSide = game ? (black ? 'b' : 'w') : null
  by('mistakeSide').replaceChildren()
  clocks = readTiming(pgn, h.TimeControl || game?.time_control, a, game?.clocks)
  explanationKey = ''
  ratings = [Number(elos[0] || h.WhiteElo), Number(elos[1] || h.BlackElo)]
  summary = true
  awaiting = -1
  clearMarks()
  by('modal').close()
  clearTrial()
  at = 0
  avatars(game)
  people()
  notes(false)
  by('stats').scrollTop = 0
  by('advanced').open = false
  follow = false
  if (saved && saved.scores?.length === positions.length) {
    scores = saved.scores
    grades = moves.map((_, i) => grade(i))
    at = moves.length
    gameDepth = saved.depth
    by('depth').value = String(gameDepth)
    by('engine').textContent = saved.engine
    by('run').textContent = 'Reanalyze'
    by('status').textContent = ''
    render()
  } else analyze()
}
