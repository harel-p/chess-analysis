function feedback(title, message, tone = '') {
  by('pTurn').textContent = title
  by('pTurn').dataset.tone = tone
  by('pMessage').textContent = message
}
function showHeat(el, n) {
  el.hidden = !n
  if (!n) {
    el.textContent = ''
    return
  }
  let color =
    n >= 20 ? '#b48aff' : n >= 10 ? '#48bfff' : n >= 6 ? '#ff4943' : n >= 3 ? '#ff8627' : '#efa437'
  let size = Math.min(32, 17 + Math.sqrt(n) * 3.4)
  el.innerHTML =
    '<span class="heat" style="--fire:' +
    color +
    ';--size:' +
    size +
    'px;--glowSize:' +
    Math.min(6, n * 0.4) +
    'px" title="Streak" aria-label="' +
    n +
    ' in a row"><svg aria-hidden="true" viewBox="0 0 24 30"><path fill="currentColor" d="M10 1C18 5 19 11 17 14Q21 13 21 9C28 22 18 29 12 29C3 29-3 20 4 11Q4 16 7 16C6 9 13 8 10 1Z"/><path fill="#ffe39a" d="M12 11Q21 21 14 27Q6 29 6 19L9 21Q13 17 12 11Z"/><path fill="#fffbe3" d="M13 19Q18 27 12 28Q7 26 13 19Z"/></svg>' +
    n +
    '</span>'
}
function runStatus() {
  by('pRun').hidden = !!training
  by('pRunLevel').textContent = practiceMode ? 'Practice' : 'Level ' + pStats.level
  by('pRunTrack').hidden = practiceMode
  let fill = by('pRunFill'),
    target = 'scaleX(' + Math.min(1, pStats.points / goal(pStats.level)) + ')'
  if (
    !practiceMode &&
    puzzle?.done &&
    +fill.dataset.level === pStats.level - 1 &&
    fill.animate &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    fill.animate(
      [
        { transform: fill.style.transform },
        { transform: 'scaleX(1)', offset: 0.5 },
        { transform: 'scaleX(1)', opacity: 0, offset: 0.65 },
        { transform: 'scaleX(0)', opacity: 0, offset: 0.66 },
        { transform: target, opacity: 1 },
      ],
      { duration: 820, easing: 'ease-in-out' },
    )
  }
  fill.dataset.level = pStats.level
  fill.style.transform = target
  showHeat(by('pHeat'), sessionStats().streak)
}
function replayControls() {
  let here = puzzle?.cursor ?? at,
    first = puzzle?.intro ? -1 : 0
  by('pReplay').hidden = !puzzle || pBusy || at === first
  by('pPrev').disabled = here <= first
  by('pForward').disabled = here >= at
  by('pFrame').textContent =
    here < at ? 'Replay · ' + (here - first) + ' / ' + (at - first) : 'Review moves'
  by('pAnalyze').hidden = !puzzle?.done
  by('pFeedback').hidden = here < at
}
function browsePuzzle(delta) {
  if (!puzzle || pBusy || puzzle.introducing) return
  let old = puzzle.cursor ?? at,
    first = puzzle.intro ? -1 : 0
  let i = Math.max(first, Math.min(at, old + delta))
  if (i === old) return
  let edge = Math.max(old, i),
    m = edge === 0 ? puzzle.intro : moves[edge - 1]
  selected = ''
  targets = []
  drag = null
  clearMarks()
  puzzle.cursor = i === at ? null : i
  board(true)
  puzzleButtons()
  if (Math.abs(old - i) === 1) {
    slide(m, i < old)
    moveSound(m, null, i < old, true)
  }
}
by('pPrev').onclick = () => browsePuzzle(-1)
by('pForward').onclick = () => browsePuzzle(1)
function puzzleGame(p, played, cursor) {
  let start = p.intro?.before || p.fen,
    prefix = []
  if (p.history?.length) {
    try {
      let game = new Chess(),
        history = p.history.map((san) => game.move(san))
      if (game.fen() === p.fen) {
        prefix = history
        start = initialFen
      }
    } catch {}
  }
  if (!prefix.length && p.intro) prefix = [p.intro]
  let line = prefix.concat(played)
  return { line, positions: [start, ...line.map((m) => m.after)], index: prefix.length + cursor }
}
by('pAnalyze').onclick = () => {
  if (!puzzle?.done) return
  if (training) return backToGame(true)
  let game = puzzleGame(puzzle, moves, puzzle.cursor ?? at),
    wasFlipped = flip
  switchSection(false)
  temporaryLine = true
  flip = wasFlipped
  moves = game.line
  positions = game.positions
  at = game.index
  positionAnalysis()
}
function puzzleButtons() {
  runStatus()
  replayControls()
  let done = !!puzzle?.done
  by('pSource').hidden = !done || !!training
  by('pHint').hidden = !puzzle || done || pBusy || puzzle.cursor != null
  by('pHint').disabled = pBusy || puzzle?.hint >= 2
  by('pNext').hidden = !done
  by('pNext').textContent = training
    ? training.index + 1 === training.items.length
      ? 'Back to game'
      : 'Next mistake →'
    : practiceMode && by('pTheme').value === 'daily'
      ? 'Back to practice'
      : 'Next puzzle →'
  by('pRetry').hidden = !puzzle?.wrong || puzzle.errors >= 3
  by('pCoach').hidden = !puzzle?.wrong
  by('pMoves').textContent =
    done && puzzle.revealing ? puzzle.line.map((m) => m.san).join('  ') : ''
}
function pendingKey() {
  return practiceMode ? 'practice:' + by('pTheme').value : 'world'
}
function saveAttempt() {
  if (training || !puzzle || puzzle.done) return
  pStats.pending ??= {}
  pStats.pending[pendingKey()] = {
    data: puzzle.source,
    errors: puzzle.errors,
    hints: puzzle.hints,
    step: puzzle.step,
  }
  savePuzzleStats()
}
function setupPuzzle(data, resume = {}) {
  let c = new Chess(data.fen),
    line = data.solution.map((u) => c.move(u))
  if (!line.length || line.length % 2 !== 1) throw Error('Invalid puzzle')
  if (!training && !resume.data) usage.send('puzzle-start')
  let errors = resume.errors || 0,
    hints = resume.hints || 0,
    step = resume.step || 0
  let repeat =
    !training &&
    (sessionStats().recent.includes(data.id) ||
      (!practiceMode && pStats.skill.seen.includes(data.id)))
  puzzle = {
    ...data,
    source: data,
    line,
    step,
    errors,
    hints,
    done: false,
    previouslyRated: repeat,
    assisted: !!(errors || hints || repeat),
    hint: 0,
  }
  saveAttempt()
  clearTimeout(pTimer)
  clearMarks()
  endFlight()
  selected = ''
  targets = []
  drag = null
  flip = data.fen.split(' ')[1] === 'b'
  by('pSource').href = 'https://lichess.org/training/' + encodeURIComponent(data.id)
  by('pSource').hidden = !!training
  by('pMeta').textContent = training
    ? data.label
    : data.label.startsWith('Practice')
      ? data.label
      : ''
  moves = line.slice(0, step)
  positions = [data.fen, ...moves.map((m) => m.after)]
  at = step
  let intro = step ? line[step - 1] : data.intro
  if (errors >= 3) return showAnswer()
  if (!intro) return readyToSolve()
  pBusy = true
  puzzle.introducing = true
  positions[at] = intro.before
  feedback((intro.color === 'w' ? 'White' : 'Black') + ' to move', '')
  board(true)
  puzzleButtons()
  pTimer = setTimeout(() => {
    puzzle.introducing = false
    positions[at] = intro.after
    board(true)
    slide(intro)
    moveSound(intro, null, false, true)
    pTimer = setTimeout(readyToSolve, SLIDE_MS + 30)
  }, 380)
}
function readyToSolve() {
  pBusy = false
  feedback(
    (puzzle.fen.split(' ')[1] === 'b' ? 'Black' : 'White') + ' to move',
    'Find the best move.',
  )
  board(true)
  puzzleButtons()
}
function usePractice(fallback) {
  if (fallback) usage.send('puzzle-fallback')
  let pool = practiceSet
  if (!practiceMode) {
    let fresh = pool.filter(([key]) => !pStats.skill.seen.includes(key))
    let target = worldPlan().target
    if (fresh.length)
      pool = fresh.sort((a, b) => Math.abs(a[3] - target) - Math.abs(b[3] - target)).slice(0, 1)
  }
  let [id, fen, seq, rating, theme] = pool[practiceIndex++ % pool.length]
  let c = new Chess(fen),
    solution = seq.split(' ')
  let intro = c.move(solution.shift())
  setupPuzzle({
    id,
    intro,
    fen: c.fen(),
    solution,
    rating,
    theme,
    themes: [
      theme
        .toLowerCase()
        .replace('discovered attack', 'discoveredAttack')
        .replace('mate in two', 'mateIn2'),
    ],
    label: fallback ? 'Practice · Lichess unavailable' : 'Practice set',
  })
}
async function nextPuzzle() {
  stopTravel()
  let id = ++pRequest
  clearTimeout(pTimer)
  pAbort?.abort()
  clearMarks()
  endFlight()
  pBusy = true
  puzzle = null
  drag = null
  selected = ''
  targets = []
  moves = []
  positions = [initialFen]
  at = 0
  board(true)
  puzzleButtons()
  by('pSource').hidden = true
  by('pMeta').textContent = ''
  feedback('Loading puzzle…', '')
  let theme = practiceMode ? by('pTheme').value : 'mix',
    daily = theme === 'daily',
    practice = theme === 'practice'
  by('pDifficulty').disabled = daily || practice
  let resume = pStats.pending?.[pendingKey()]
  if (resume) return setupPuzzle(resume.data, resume)
  if (practice || Date.now() < rateLimit) return usePractice(!practice)
  let ctrl = (pAbort = new AbortController()),
    timeout = setTimeout(() => ctrl.abort(), 8500)
  try {
    let plan = practiceMode ? { theme, difficulty: by('pDifficulty').value } : worldPlan()
    let game, p
    // Allow one replacement for a repeat or unavailable theme. Respect API cooldowns.
    for (let attempt = 0; attempt < 2; attempt++) {
      let endpoint = daily
        ? 'daily'
        : 'next?' +
          new URLSearchParams({ angle: attempt ? 'mix' : plan.theme, difficulty: plan.difficulty })
      let r = await fetch('https://lichess.org/api/puzzle/' + endpoint, {
        signal: ctrl.signal,
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      })
      if (id !== pRequest) return
      if (r.status === 429) {
        rateLimit = Date.now() + 61000
        throw Error()
      }
      if (!r.ok) {
        if (!attempt && !practiceMode && plan.theme !== 'mix' && [400, 404, 422].includes(r.status))
          continue
        throw Error()
      }
      ;({ game, puzzle: p } = await r.json())
      if (id !== pRequest) return
      if (practiceMode || !pStats.skill.seen.includes(p.id)) break
    }
    let c = new Chess(),
      intro
    let history = Array.isArray(game.pgn) ? game.pgn : game.pgn.trim().split(/\s+/)
    for (let san of history) intro = c.move(san)
    if (!intro) throw Error('Missing preceding move')
    let themeText = (p.themes || [])
      .filter(
        (t) =>
          ![
            'short',
            'long',
            'veryLong',
            'oneMove',
            'crushing',
            'advantage',
            'equality',
            'master',
            'masterVsMaster',
          ].includes(t),
      )
      .map((t) => t.replace(/([A-Z0-9])/g, ' $1').toLowerCase())
      .slice(0, 3)
      .join(' · ')
    setupPuzzle({
      id: p.id,
      intro,
      history,
      fen: c.fen(),
      solution: p.solution,
      rating: p.rating,
      themes: p.themes,
      theme: themeText,
      label: daily ? 'Daily puzzle' : 'Puzzle #' + p.id,
    })
  } catch {
    if (id === pRequest) usePractice(true)
  } finally {
    clearTimeout(timeout)
  }
}
function puzzlePly(m, dropped = false) {
  clearMarks()
  selected = ''
  targets = []
  drag = null
  puzzle.hint = 0
  moves.push(m)
  positions.push(m.after)
  at++
  board(true)
  if (!dropped) slide(m)
  moveSound(m, null, false, !dropped)
}
function finishPuzzle() {
  if (puzzle.done) return
  pBusy = false
  puzzle.done = true
  let shown = puzzle.revealing
  if (training) return finishMistake()
  usage.send(shown ? 'puzzle-solution' : 'puzzle-solved')
  let stats = sessionStats(),
    repeat = puzzle.previouslyRated || stats.recent.includes(puzzle.id)
  if (pStats.pending) delete pStats.pending[pendingKey()]
  if (!repeat) {
    rateWorld(!shown && !puzzle.errors)
    if (!shown) {
      stats.recent = [puzzle.id, ...stats.recent].slice(0, 1000)
      stats.solved++
      if (!puzzle.assisted) stats.streak++
      stats.best = Math.max(stats.best, stats.streak)
      if (!practiceMode) earnPoints()
    }
  }
  savePuzzleStats()
  feedback(shown ? 'Solution' : 'Correct!', shown ? 'Watch for this pattern next time.' : '', 'ok')
  puzzleButtons()
}
function markAnswer(m, right) {
  let square = by('board').querySelector('[data-square="' + m.to + '"]')
  square?.classList.add(right ? 'pRight' : 'pWrong')
}
function explainReply(m, reply, verified = false) {
  if (verified || reply.san.endsWith('#')) {
    puzzle.replyArrow = reply
    paintArrows()
  }
  let prefix = ''
  if (reply.san.endsWith('#'))
    return 'The move shown in blue is checkmate. Your king has no escape.'
  if (reply.to === m.to && reply.captured && !reply.flags?.includes('e'))
    prefix +=
      'Your ' +
      word[m.piece] +
      ' on ' +
      m.to +
      ' can be taken' +
      (reply.san.endsWith('+') ? ' with check.' : '.')
  else prefix += moveIdea(reply, m)

  return prefix
}
async function explainMiss(m) {
  let box = by('pAdvice'),
    active = () => puzzle?.wrong === m
  let c = new Chess(m.after)
  if (c.isDraw()) {
    box.textContent =
      m.san +
      (c.isStalemate()
        ? ' leaves the king with no legal move and no check. That’s stalemate.'
        : ' ends the game in a draw.')
    return
  }
  let score = (r) =>
    r.san.endsWith('#')
      ? 100
      : (value[r.captured] || 0) + (r.san.endsWith('+') ? 2 : 0) + (r.promotion ? 8 : 0)
  let reply = c.moves({ verbose: true }).sort((a, b) => score(b) - score(a))[0]
  box.textContent = reply ? explainReply(m, reply) : 'Look for another move.'
  if (!reply || reply.san.endsWith('#')) return
  let engine
  try {
    engine = idleEngine
    idleEngine = null
    engine ??= await startEngine()
    if (!active()) return
    let result = await ask(engine.w, ['position fen ' + m.after, 'go depth 11'], 'bestmove')
    if (!active()) return
    box.textContent = explainReply(m, c.move(result.best || result.pv[0]), true)
  } catch {
    dispose(engine?.w)
    engine = null
  } finally {
    if (engine) {
      if (!idleEngine && puzzleMode) idleEngine = engine
      else dispose(engine.w)
    }
  }
}
function puzzleAttempt(m, dropped) {
  if (pBusy || !puzzle || puzzle.done || puzzle.cursor != null) return
  clearTimeout(pTimer)
  let expected = puzzle.line[at]
  pBusy = true
  if (m.lan !== expected.lan && !m.san.endsWith('#')) {
    puzzle.errors++
    puzzle.replyArrow = null
    puzzle.wrong = m
    puzzle.assisted = true
    if (!training && !puzzle.previouslyRated) sessionStats().streak = 0
    saveAttempt()
    puzzlePly(m, dropped)
    markAnswer(m, false)
    feedback('Not quite', puzzle.errors >= 3 ? 'Let’s see the solution in a moment.' : '', 'bad')
    puzzleButtons()
    explainMiss(m)
    if (puzzle.errors >= 3) pTimer = setTimeout(showAnswer, 5200)
    return
  }
  let special = m.lan === expected.lan && offeredPiece(m, puzzle.line[at + 1])
  if (special) (puzzle.awards ??= []).push(m.after)
  puzzlePly(m, dropped)
  if (special) brilliance(dropped ? 0 : SLIDE_MS / 1000)
  else markAnswer(m, true)
  if (at === puzzle.line.length || m.san.endsWith('#')) return finishPuzzle()
  feedback('Correct!', '', 'ok')
  puzzleButtons()
  pTimer = setTimeout(
    () => {
      puzzlePly(puzzle.line[at])
      puzzle.step = at
      saveAttempt()
      pTimer = setTimeout(readyToSolve, SLIDE_MS + 20)
    },
    special ? 1670 : 850,
  )
}
by('pRetry').onclick = () => {
  if (!puzzle?.wrong || puzzle.errors >= 3) return
  let m = puzzle.wrong
  puzzle.wrong = null
  puzzle.replyArrow = null
  moves.pop()
  positions.pop()
  at--
  clearMarks()
  readyToSolve()
  slide(m, true)
}
function paintHint() {
  let m = puzzle.line[at]
  if (!m) return
  for (let square of puzzle.hint > 1 ? [m.from, m.to] : [m.from])
    by('board')
      .querySelector('[data-square="' + square + '"]')
      ?.classList.add('pHint')
}
by('pHint').onclick = () => {
  if (pBusy || !puzzle || puzzle.done || puzzle.cursor != null || puzzle.hint >= 2) return
  if (!training) usage.send('puzzle-hint')
  puzzle.assisted = true
  puzzle.hints++
  puzzle.hint++
  if (!training && !puzzle.previouslyRated) sessionStats().streak = 0
  saveAttempt()
  selected = ''
  targets = []
  board(true)
  feedback(
    'Hint',
    puzzle.hint === 1 ? 'Move the piece on the blue square.' : 'Move to the other blue square.',
  )
  puzzleButtons()
}
function showAnswer() {
  clearTimeout(pTimer)
  clearMarks()
  endFlight()
  puzzle.wrong = null
  puzzle.revealing = true
  pBusy = true
  moves = []
  at = 0
  positions = [puzzle.fen]
  feedback('Solution', 'Watch the continuation.')
  board(true)
  puzzleButtons()
  function play() {
    puzzlePly(puzzle.line[at])
    if (at === puzzle.line.length) return finishPuzzle()
    pTimer = setTimeout(play, 900)
  }
  pTimer = setTimeout(play, 620)
}
by('pNext').onclick = () => {
  if (!puzzle?.done) return
  if (training) {
    if (training.index + 1 === training.items.length) return backToGame()
    training.index++
    return openMistake()
  }
  if (practiceMode && by('pTheme').value === 'daily') {
    by('mapBack').click()
    return
  }
  nextPuzzle()
}
