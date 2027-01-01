// Course data stays on this device. The review unit is one complete variation.
let session = null,
  guided = false,
  courseStats = {}
const courseStorage = 'chess-analysis:opening-practice:1'
try {
  courseStats = JSON.parse(localStorage.getItem(courseStorage)) || {}
} catch {}
function statsForOpening() {
  return (courseStats[course.title] ??= { rating: 1000, streak: 0, lines: {}, games: 0 })
}
function persistCourse() {
  try {
    localStorage.setItem(courseStorage, JSON.stringify(courseStats))
  } catch {
    lessonMessage = 'Progress is available for this session only.'
  }
}
function stopSession() {
  if (session?.mode === 'italian') document.body.classList.remove('italianLesson')
  if (session?.worker) dispose(session.worker)
  session = null
  guided = false
}
function scheduleLearned(key) {
  const stats = statsForOpening()
  stats.lines[key] ??= { due: Date.now() + 600000, level: 0 }
  persistCourse()
}
function reviewOrder() {
  const stats = statsForOpening()
  const now = Date.now()
  return shuffled(chapters.slice(1))
    .map((part) => ({
      ...part,
      due: stats.lines[part.san]?.due ?? (mastered.has(part.san) ? 0 : null),
    }))
    .sort((a, b) => (a.due ?? now) - (b.due ?? now))
}
function scheduleReview(stats, key, clean, now) {
  const old = stats.lines[key]
  const early = old && old.due > now
  const level = clean ? Math.min(5, (old?.level || 0) + 1) : 0
  stats.streak = clean ? stats.streak + 1 : 0
  if (!clean || !early)
    stats.lines[key] = { level, due: now + [10, 1440, 4320, 10080, 20160, 43200][level] * 60000 }
  return stats.lines[key]
}
function dueLabel(ms) {
  if (ms <= 0) return 'Due now'
  if (ms < 3600000) return 'Review in ' + Math.ceil(ms / 60000) + ' min'
  if (ms < 86400000) return 'Review in ' + Math.ceil(ms / 3600000) + ' hr'
  const days = Math.ceil(ms / 86400000)
  return 'Review in ' + days + (days === 1 ? ' day' : ' days')
}
function updateModes(preview) {
  const stats = statsForOpening()
  const due = reviewOrder().filter((x) => x.due !== null && x.due <= Date.now()).length
  const info = preview.querySelector('.modeInfo')
  info.textContent =
    (due ? due + ' due' : 'Guided moves') +
    ' · ' +
    (stats.streak ? stats.streak + ' streak' : 'Memory drills') +
    ' · ' +
    stats.rating +
    ' practice rating'
}

// Only use the side selected at import. Keep different accounts separate.
let cachedReviews, cachedGames
function openingGames() {
  let records
  try {
    const raw = localStorage.getItem(savedKey)
    if (raw !== cachedReviews) {
      records = readReviews()
      cachedGames = []
      for (const r of records) {
        if (!r.game || !r.pgn || !r.scores) continue
        try {
          const c = new Chess()
          c.loadPgn(r.pgn)
          const line = c.history({ verbose: true }).slice(0, 22)
          const side = r.black ? 'b' : 'w'
          const user = r.game[r.black ? 'black' : 'white'].username
          if (line[0]?.before === initialFen && user)
            cachedGames.push({
              line,
              side,
              user,
              scores: r.scores,
              site: r.origin,
              result: r.result,
            })
        } catch {}
      }
      cachedReviews = raw
    }
  } catch {
    return []
  }
  return cachedGames.filter(
    (g) => g.side === lessonSide && g.line[course.base.split(' ').length - 1]?.after === course.fen,
  )
}
function mistakesForOpening(games) {
  const cards = [],
    seen = new Set()
  const sign = lessonSide === 'w' ? 1 : -1
  for (const g of games) {
    for (let i = course.base.split(' ').length; i < Math.min(g.line.length, 16); i++) {
      const m = g.line[i],
        a = g.scores[i],
        b = g.scores[i + 1]
      if (
        m.color !== lessonSide ||
        !a?.best ||
        !Number.isFinite(b?.cp) ||
        !Number.isFinite(a.cp) ||
        (a.cp - b.cp) * sign < 100 ||
        m.lan === a.best
      )
        continue
      try {
        const best = new Chess(m.before).move(a.best)
        const key = g.site + ' ' + g.user + ' ' + m.before
        if (seen.has(key)) continue
        seen.add(key)
        cards.push({
          name: g.user + ' · ' + g.site,
          player: g.user,
          site: g.site,
          prefix: g.line.slice(0, i),
          best,
        })
      } catch {}
    }
  }
  return cards
}
function startDrill() {
  stopSession()
  resetStudy()
  const games = openingGames()
  const mistakes = mistakesForOpening(games)
  session = { mode: 'train', queue: reviewOrder(), personal: false, mistakes, index: 0, games }
  startCard()
}
function personalDrills(s, button) {
  const accounts = new Set()
  let html = ''
  for (const { player, site } of s.mistakes) {
    const id = site + ' ' + player
    if (accounts.has(id)) continue
    accounts.add(id)
    const games = s.games.filter((g) => g.user === player && g.site === site)
    const losses = games.filter((g) => g.result === (lessonSide === 'w' ? '0-1' : '1-0')).length
    const queue = s.mistakes.filter((c) => c.player === player && c.site === site)
    html +=
      '<div class="reviewSuggestion"><strong>' +
      esc(player) +
      ' · ' +
      esc(site) +
      '</strong><small>' +
      games.length +
      ' saved ' +
      (games.length === 1 ? 'game' : 'games') +
      ' with this opening · ' +
      losses +
      ' lost</small>' +
      button(
        'Practice mistakes (' + queue.length + ')',
        () => {
          session = { mode: 'train', personal: true, queue, index: 0 }
          startCard()
        },
        'studyLink',
      ) +
      '</div>'
  }
  return html
}
function startCard() {
  const s = session,
    card = s.queue[s.index]
  s.clean = true
  s.card = card
  s.note = ''
  stageName = 'drill'
  if (s.personal) {
    resetStudy()
    moves = [...card.prefix, card.best]
    positions = [initialFen, ...moves.map((m) => m.after)]
    at = moves.length - 1
    board(true)
  } else setLessonBoard(card.san, 0)
  drillTurn()
}
function drillTurn() {
  const s = session
  if (at === moves.length) {
    stageName = 'drillDone'
    if (!s.personal) {
      const stats = statsForOpening()
      const record = scheduleReview(stats, s.card.san, s.clean, Date.now())
      if (s.clean) {
        mastered.add(s.card.san)
        saveMastery()
      }
      persistCourse()
      s.note = dueLabel(record.due - Date.now()) + ' · ' + stats.streak + ' clean lines in a row'
    } else s.note = moveIdea(s.card.best, s.card.prefix.at(-1))
    lessonPanel()
    return
  }
  lessonPanel()
  if (!lessonExpected()) lessonTimer = setTimeout(() => advanceDrill(false), 550)
}
function advanceDrill(dropped) {
  const m = moves[at]
  resetStudy()
  at++
  board(true)
  animateStudy(m, dropped)
  drillTurn()
}
function breakStreak() {
  session.clean = false
  if (!session.personal) {
    statsForOpening().streak = 0
    persistCourse()
  }
}
function answerDrill(m, dropped) {
  if (m.lan === moves[at]?.lan) return advanceDrill(dropped)
  breakStreak()
  resetStudy()
  wrongStudy = m
  stageName = 'drillRetry'
  session.note = session.personal
    ? 'Try the move Stockfish found in the saved review.'
    : bookChoices.get(m.before)?.has(m.lan)
      ? 'That works in a different line. Try this variation again.'
      : 'Try again. Think about what the last move changed.'
  board(true)
  animateStudy(m, dropped)
  lessonPanel()
  lessonTimer = setTimeout(() => {
    resetStudy()
    stageName = 'drill'
    board(true)
    animateStudy(m, false, true)
    lessonPanel()
  }, 1850)
}

// Play starts at the preview position and allows every legal continuation.
function startArena() {
  stopSession()
  stageName = 'thinking'
  setLessonBoard(course.base)
  const s = (session = {
    mode: 'play',
    count: 0,
    games: openingGames(),
    note: 'Setting up the opponent…',
    loss: 0,
  })
  lessonPanel()
  prepareOpponent(s)
}
async function prepareOpponent(s) {
  try {
    const { w } = await startEngine()
    if (s !== session) return dispose(w)
    s.worker = w
    await arenaReply(s)
  } catch {
    if (session === s) arenaError(s)
  }
}
function arenaError(s) {
  dispose(s.worker)
  s.worker = null
  stageName = 'arenaError'
  s.note = 'Stockfish could not finish this round. Your rating is unchanged.'
  lessonPanel()
}
function addArenaMove(m, dropped = false) {
  resetStudy()
  moves.push(m)
  positions.push(m.after)
  at++
  board(true)
  animateStudy(m, dropped)
}
async function arenaReply(s) {
  const fen = currentFen()
  const records = s.games.flatMap((g) => (g.line[at]?.before === fen ? [g.line[at].lan] : []))
  const bookMoves = [...(bookChoices.get(fen) || [])]
  const pool = records.length ? records : bookMoves
  const opponent = await evaluate(s.worker, moves, 9)
  if (session !== s) return
  const code = pool.length ? pool[Math.floor(Math.random() * pool.length)] : opponent.best
  const m = new Chess(fen).move(code)
  addArenaMove(m)
  if (new Chess(m.after).isGameOver()) return endArena(s)
  s.before = await evaluate(s.worker, moves, 10)
  if (session !== s) return
  s.note = records.length
    ? 'Reply from a saved game'
    : pool.length
      ? 'Opening reply'
      : 'Stockfish reply'
  stageName = 'arena'
  lessonPanel()
}
async function arenaMove(m, dropped) {
  const s = session
  stageName = 'thinking'
  addArenaMove(m, dropped)
  s.count++
  s.note = 'Checking the position…'
  lessonPanel()
  try {
    const after = await evaluate(s.worker, moves, 10)
    if (session !== s) return
    const sign = lessonSide === 'w' ? 1 : -1
    const loss = m.lan === s.before.best ? 0 : Math.max(0, sign * (s.before.cp - after.cp))
    s.loss += Math.min(500, loss)
    if (loss > 60 && (!s.worst || loss > s.worst.loss)) {
      s.worst = {
        loss,
        prefix: moves.slice(0, -1),
        best: new Chess(m.before).move(s.before.best),
        name: 'From your last round',
      }
    }
    if (s.count >= 5 || new Chess(m.after).isGameOver()) return endArena(s)
    await arenaReply(s)
  } catch {
    if (session === s) arenaError(s)
  }
}
function endArena(s) {
  dispose(s.worker)
  s.worker = null
  const stats = statsForOpening()
  const c = new Chess(currentFen())
  const result = c.isCheckmate()
    ? c.turn() === lessonSide
      ? 0
      : 1
    : c.isDraw()
      ? 0.5
      : Math.exp(-s.loss / (110 * Math.max(1, s.count)))
  const expected = 1 / (1 + 10 ** ((stats.rating - 1200) / 400))
  const delta = Math.round(40 * (result - expected))
  stats.rating += delta
  stats.games++
  persistCourse()
  s.note = stats.rating + ' practice rating (' + (delta >= 0 ? '+' : '') + delta + ')'
  stageName = 'arenaDone'
  lessonPanel()
}
function sessionPanel(button) {
  const s = session
  if (s.mode === 'play') {
    const done = stageName === 'arenaDone',
      error = stageName === 'arenaError'
    const title = done
      ? 'Round complete'
      : error
        ? 'Round interrupted'
        : stageName === 'arena'
          ? 'Your move'
          : 'Opponent thinking'
    let html =
      '<div class="studyKicker">Play · ' + s.count + ' / 5 moves</div>' + studyCoach(title, s.note)
    if (done && s.worst)
      html += button(
        'Retry the toughest move',
        () => {
          session = { mode: 'train', personal: true, queue: [s.worst], index: 0, mistakes: [] }
          startCard()
        },
        'go',
      )
    if (done || error) html += button('Play again', startArena, 'outline')
    return (
      html +
      '<p>Play any legal move. Stockfish scores five of your moves. This practice rating belongs only to this opening on this device.</p>'
    )
  }
  const done = stageName === 'drillDone',
    next = lessonExpected()
  let html =
    '<div class="studyKicker">' +
    (s.personal ? 'Mistake practice' : 'Train') +
    ' · ' +
    (s.index + 1) +
    ' / ' +
    s.queue.length +
    '</div><h3>' +
    esc(s.card.name) +
    '</h3>'
  if (done) {
    html += studyCoach(s.clean ? 'Nicely played' : 'Good recovery', s.note)
    html +=
      s.index + 1 < s.queue.length
        ? button(
            'Next →',
            () => {
              s.index++
              startCard()
            },
            'go',
          )
        : button('Back to openings', () => beginOpening(course), 'go')
  } else if (stageName === 'drillRetry') html += studyCoach('Try again', s.note)
  else if (next) {
    html += studyCoach(
      reveal ? 'Follow the arrow' : 'Your move',
      reveal
        ? s.personal
          ? moveIdea(next, moves[at - 1])
          : openingIdea(next).text
        : s.personal
          ? 'Find the improvement from the saved position.'
          : 'Play this line from memory.',
    )
    if (!reveal)
      html += button(
        'Hint',
        () => {
          breakStreak()
          reveal = true
          paintArrows()
          lessonPanel()
        },
        'outline',
      )
  } else html += studyCoach('Opponent to move', 'Watch the reply.')
  if (!s.personal) {
    html +=
      '<p class="modeInfo">' +
      statsForOpening().streak +
      ' clean lines in a row · Missed lines return sooner.</p>'
    if (s.mistakes.length) html += personalDrills(s, button)
  }
  return html
}
