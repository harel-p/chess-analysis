const initialFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
let exploring = false,
  positionTimer,
  positionJob = 0,
  positionMove = null
function homePanel() {
  if (puzzleMode) return
  by('beginPosition').textContent = savedLine ? 'Resume analysis →' : 'Analyze position →'
  by('clearLine').hidden = !savedLine
  storeLine()
  let custom = positions[0] !== initialFen
  by('intro').hidden = exploring
  by('livePosition').hidden = !exploring
  by('notes').hidden = !exploring || custom
  by('count').textContent = exploring ? at + ' / ' + moves.length : ''
  by('reviewSide').classList.toggle('activePosition', exploring)
  document
    .querySelectorAll('.controls button[data-nav]')
    .forEach((b, i) => (b.disabled = i < 2 ? !at : at >= moves.length))
  by('turnLabel').textContent =
    (currentFen().split(' ')[1] === 'w' ? 'White' : 'Black') + ' to move'
  let list = by('playedLine'),
    first = positions[0].split(' '),
    offset = (+first[5] - 1) * 2 + (first[1] === 'b' ? 1 : 0)
  list.innerHTML = moves
    .map(
      (m, i) =>
        '<button class="' +
        (at === i + 1 ? 'on' : '') +
        '" data-ply="' +
        (i + 1) +
        '">' +
        ((i + offset) % 2
          ? i
            ? ''
            : Math.floor(offset / 2 + 1) + '… '
          : Math.floor((i + offset) / 2 + 1) + '. ') +
        m.san +
        '</button>',
    )
    .join('')
  let active = list.querySelector('.on')
  if (active) list.scrollTop = active.offsetTop - list.clientHeight / 2
  if (!custom) opening()
}
let candidates = [],
  candidateHover = -1,
  liveAward = '',
  queuedBest = false
function playCandidate(i = 0) {
  let m = candidates[i]?.move
  if (!m || !home || !exploring || puzzleMode || drag || drawing || m.before !== currentFen())
    return
  selectSquare(m.from)
  playSquare(m.to, m.promotion)
}
function updateCandidates(fen, lines, final) {
  if (currentFen() !== fen || !lines.length) return
  let ranked = []
  for (let row of lines) {
    if (!row?.pv?.length) continue
    let prior = candidates.find((item) => item.move.before === fen && item.pv === row.pv)
    if (prior) {
      if (!ranked.some((r) => r.move.lan === prior.move.lan)) ranked.push(prior)
      continue
    }
    let c = new Chess(fen),
      line = []
    for (let code of row.pv.slice(0, 4)) {
      try {
        line.push(c.move(code))
      } catch {
        break
      }
    }
    if (line.length && !ranked.some((r) => r.move.lan === line[0].lan))
      ranked.push({ ...row, move: line[0], line })
  }
  if (!ranked.length) return
  candidates = ranked
  let top = ranked[0]
  positionMove = top.move
  meter(top)
  by('suggest').textContent = 'Play best move →'
  by('suggest').setAttribute('aria-label', 'Play best move, ' + positionMove.san)
  by('suggest').disabled = false
  by('searchInfo').textContent =
    (final ? 'Analyzed' : 'Searching') +
    ' · Depth ' +
    (top.depth || '–') +
    (top.nodes
      ? ' · ' +
        Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(
          top.nodes,
        ) +
        ' nodes'
      : '')
  let box = by('choices')
  for (let i = 0; i < 3; i++) {
    let row = ranked[i],
      btn = box.children[i]
    btn.hidden = !row
    if (!row) continue
    btn.children[0].textContent = format(row)
    btn.children[1].textContent = row.move.san
    btn.children[2].textContent = row.line
      .slice(1)
      .map((m) => m.san)
      .join('  ')
    btn.title = 'Play ' + row.move.san
  }
  paintArrows()
  if (queuedBest && (final || top.depth >= 5)) {
    queuedBest = false
    playCandidate()
  }
}
for (let i = 0; i < 3; i++) {
  let btn = document.createElement('button')
  btn.hidden = true
  btn.innerHTML = '<b></b><strong></strong><span></span>'
  btn.onclick = () => playCandidate(i)
  btn.onmouseenter = btn.onfocus = () => {
    candidateHover = i
    paintArrows()
  }
  btn.onmouseleave = btn.onblur = () => {
    candidateHover = -1
    paintArrows()
  }
  by('choices').append(btn)
}
function stopPosition() {
  candidates = []
  candidateHover = -1
  queuedBest = false
  for (let b of by('choices').children) b.hidden = true
  by('searchInfo').textContent = ''

  clearTimeout(positionTimer)
  positionJob++
  positionMove = null
  trialId++
  dispose(trialWorker)
  trialWorker = null
}
function positionAnalysis() {
  stopPosition()
  exploring = true
  let job = positionJob,
    fen = currentFen(),
    c = new Chess(fen),
    d = by('depth').value
  by('searchInfo').textContent = 'Looking for moves…'
  let key = (f) => f.split(' ').slice(0, 4).join(' ')
  drawReason =
    drawLabel(c, '', '', null) ||
    (positions.slice(0, at + 1).filter((f) => key(f) === key(fen)).length >= 3 ? 'Repetition' : '')
  by('suggest').disabled = true
  by('suggest').removeAttribute('aria-label')
  by('suggest').textContent = 'Thinking…'
  by('pvLine').textContent = ''
  render()
  if (c.isCheckmate() || drawReason) {
    by('searchInfo').textContent = ''
    by('suggest').textContent = drawReason || 'Checkmate'
    by('turnLabel').textContent = drawReason ? 'Draw' : 'Checkmate'
    meter(drawReason ? { cp: 0 } : { cp: c.turn() === 'w' ? -10000 : 10000, mate: 0 })
    return
  }
  meter(null)
  positionTimer = setTimeout(async () => {
    try {
      let cached = idleEngine
      idleEngine = null
      let engine = cached || (await startEngine()),
        w = engine.w
      if (job !== positionJob) {
        dispose(w)
        return
      }
      trialWorker = w
      by('engine').textContent = engine.name
      let seq = pathMoves(),
        root =
          'position fen ' +
          positions[0] +
          (seq.length ? ' moves ' + seq.map((m) => m.lan).join(' ') : '')
      let result = await ask(
        w,
        ['setoption name MultiPV value 3', root, 'go depth ' + (+d + 6) + ' movetime 12000'],
        'bestmove',
        c.turn() === 'b' ? -1 : 1,
        null,
        (rows) => {
          if (job === positionJob) updateCandidates(fen, rows, false)
        },
      )
      if (job !== positionJob) return
      w.postMessage('setoption name MultiPV value 2')
      let rows = result.choices || []
      if (!rows.length) throw Error()
      if (result.best && result.best !== rows[0].pv[0]) {
        let match = rows.find((r) => r.pv[0] === result.best)
        rows = [
          match || { ...rows[0], pv: [result.best] },
          ...rows.filter((r) => r !== match),
        ].slice(0, 3)
      }
      if (!idleEngine) {
        idleEngine = engine
        trialWorker = null
      }
      updateCandidates(fen, rows, true)
    } catch {
      if (job === positionJob) {
        by('searchInfo').textContent = ''
        if (positionMove) return
        by('suggest').textContent = 'Retry analysis'
        by('suggest').disabled = false
        by('pvLine').textContent = 'Stockfish could not evaluate this position.'
      }
    } finally {
      if (job === positionJob) {
        dispose(trialWorker)
        trialWorker = null
      }
    }
  }, 160)
}
function setPosition(fen) {
  if (!Chess) return
  try {
    let c = new Chess(fen.trim())
    if (!fen.trim()) throw Error()
    let opposite = new Chess(
      c
        .fen()
        .replace(/ ([wb]) /, (_, side) => (side === 'w' ? ' b ' : ' w '))
        .replace(/ [a-h][36] /, ' - '),
    )
    if (opposite.inCheck()) throw Error()
    positions = [c.fen()]
  } catch {
    by('fenError').textContent = 'Check the FEN and side to move.'
    return
  }
  notes(false)
  clearMarks()
  moves = []
  at = 0
  selected = ''
  targets = []
  by('fenError').textContent = ''
  by('fen').value = ''
  by('fenBox').open = false
  positionAnalysis()
}
by('findPlayer').onclick = () => {
  searchInput.focus()
  searchInput.select()
}
by('beginPosition').onclick = resumeLine
by('resetPosition').onclick = () => {
  if (!temporaryLine) eraseLine()
  flip = false
  setPosition(initialFen)
}
by('loadFen').onclick = () => setPosition(by('fen').value)
by('fen').onkeydown = (e) => {
  if (e.key === 'Enter') by('loadFen').click()
}
by('playedLine').onclick = (e) => {
  if (e.target.dataset.ply) jump(+e.target.dataset.ply)
}
by('suggest').onclick = () => {
  if (!positionMove) return positionAnalysis()
  playCandidate()
}
