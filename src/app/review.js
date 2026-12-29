function explain() {
  let seq = pathMoves(),
    m = seq.at(-1),
    g = branch ? response?.rating : grades[at - 1],
    before = branch ? response?.before : scores[at - 1],
    after = branch ? response?.after : scores[at]
  let key = [
    m?.before,
    m?.san,
    seq.at(-2)?.san,
    g?.rank,
    before?.best,
    after?.best,
    after?.mate,
  ].join('|')
  if (explanationKey === key) return
  explanationKey = key
  let box = by('idea')
  by('coach').setAttribute('data-feel', g?.rank >= 7 ? 'notice' : g?.rank <= 1 ? 'great' : 'normal')
  box.textContent = m
    ? lesson(m, seq.at(-2), g, before, after)
    : 'Use Next key moment for the highlights, or press ← and → to review one move at a time.'
  by('focus').scrollTop = 0
}
function endPreview() {
  clearTimeout(previewTimer)
  previewTimer = null
  previewTick++
  dispose(previewWorker)
  previewWorker = null
  preview = null
  explanationKey = ''
}
function backToPlayed() {
  if (!preview) return
  endFlight()
  endPreview()
  render(true)
  by('focus').scrollTop = 0
}
function moveHeading(m, g, waiting) {
  let el = by('detail')
  if (!m) {
    el.textContent = 'Starting position'
    return
  }
  let rank = g?.rank
  let phrase =
    rank == null
      ? waiting || 'Awaiting analysis'
      : [
          'is brilliant',
          'is great',
          'is best',
          'is excellent',
          'is good',
          'is a book move',
          'is forced',
          'is an inaccuracy',
          'is a mistake',
          'is a miss',
          'is a blunder',
        ][rank]
  let h = '<strong>' + esc(m.san) + '</strong> ' + esc(phrase) + ' ' + badge(rank)
  if (el.innerHTML !== h) el.innerHTML = h
}
function reviewPanel() {
  let btn = by('best'),
    demo = by('demoLine')
  demo.hidden = !preview
  btn.hidden = !!preview
  if (!preview) {
    let seq = pathMoves(),
      m = seq.at(-1),
      g = branch ? response?.rating : grades[at - 1],
      root = branch ? response?.before : scores[at - 1]
    btn.hidden = !m
    btn.disabled = !root?.best
    btn.title = btn.disabled ? 'Waiting for Stockfish' : 'Play and explain the best move'
    moveHeading(
      m,
      g,
      branch ? trialError || 'is being analyzed' : busy ? 'is being analyzed' : '· No analysis',
    )
    trialPanel()
    explain()
    return
  }
  by('variation').hidden = by('lineNav').hidden = true
  let p = preview,
    j = p.index,
    m = p.line[j - 1]
  if (j === 0) by('detail').textContent = 'Before ' + p.played.san
  else if (j === 1) moveHeading(m, { rank: 2 })
  else
    by('detail').innerHTML =
      '<strong>' +
      esc(m.san) +
      '</strong> ' +
      (m.san.endsWith('#') ? 'is checkmate' : j % 2 ? 'is the follow-up' : 'is the reply')
  by('playLine').textContent = p.running ? 'Pause' : j === p.line.length ? 'Replay' : 'Play'
  let row = by('sequence'),
    h = p.line
      .map((v, i) => {
        let n = p.prefix.length + i
        return (
          '<button class="' +
          (j === i + 1 ? 'active' : '') +
          '" data-preview-ply="' +
          (i + 1) +
          '">' +
          (n % 2 ? (i ? '' : Math.ceil(n / 2) + '… ') : 1 + n / 2 + '. ') +
          v.san +
          '</button>'
        )
      })
      .join('')
  if (row._last !== h) {
    row.innerHTML = h
    row._last = h
  }
  by('coach').setAttribute('data-feel', 'great')
  by('idea').textContent = p.ideas[j]
}
function bestIdeas(line, prefix, played) {
  let ideas = [
    'Here’s the position before ' + played.san + '. Watch what changes when the first move lands.',
  ]
  for (let j = 0; j < line.length; j++) {
    let m = line[j],
      reply = line[j + 1],
      next = line[j + 2],
      prev = j ? line[j - 1] : prefix.at(-1)
    let idea = lesson(m, prev, { rank: 2 }, null, null, true)
    if (j === 0 && m.lan === played.lan)
      idea =
        (viewSide === played.color ? 'You found it! ' : 'This was also the engine’s choice. ') +
        idea
    if (next?.san.endsWith('#') && reply)
      idea =
        (reply.captured && reply.to === m.to
          ? 'The ' + word[m.piece] + ' is bait. After ' + reply.san + ', '
          : 'Even against ' + reply.san + ', ') +
        next.san +
        ' delivers checkmate.'
    else if (reply?.captured && reply.to === m.to && next?.captured && next.to === reply.to)
      idea =
        'Look one move beyond the trade. If ' +
        reply.san +
        ' takes the ' +
        word[m.piece] +
        ', ' +
        next.san +
        ' takes the ' +
        word[reply.piece] +
        ' back.'
    else if (reply && m.san.endsWith('+') && new Chess(m.after).moves().length === 1)
      idea =
        'The check forces ' +
        reply.san +
        '. ' +
        (next
          ? 'That gives ' +
            (m.color === 'w' ? 'White' : 'Black') +
            ' the chance to play ' +
            next.san +
            '.'
          : 'There’s no other legal reply.')
    else if (j === 0 && m.lan !== played.lan && played.to !== m.to) {
      let danger = diagram(played.after),
        safe = diagram(m.after)
      let threatened = Object.keys(danger).filter(
        (z) =>
          danger[z].color === m.color &&
          'qrbn'.includes(danger[z].type) &&
          safe[z]?.color === m.color &&
          safe[z]?.type === danger[z].type,
      )
      let attacks = (b, z, color) =>
        Object.keys(b).filter((k) => b[k].color === color && reach(b, k).includes(z)).length
      let enemy = m.color === 'w' ? 'b' : 'w'
      let target = threatened.find(
        (z) =>
          attacks(danger, z, enemy) && !attacks(danger, z, m.color) && attacks(safe, z, m.color),
      )
      if (target)
        idea =
          'Compare the ' +
          word[safe[target].type] +
          ' on ' +
          target +
          '. After ' +
          played.san +
          ' it’s attacked and undefended. ' +
          m.san +
          ' keeps it protected.'
    }
    ideas.push(idea)
  }
  return ideas
}
function startBest() {
  stopPlayback()
  if (preview) return
  let seq = pathMoves(),
    played = seq.at(-1),
    root = branch ? response?.before : scores[at - 1]
  if (!played || !root?.best) return
  let c = new Chess(played.before),
    line = [],
    prefix = seq.slice(0, -1)
  for (let u of [root.best, ...(root.pv?.[0] === root.best ? root.pv.slice(1, 5) : [])]) {
    try {
      let move = c.move(u)
      if (!move) break
      line.push(move)
    } catch {
      break
    }
  }
  if (!line.length) return
  follow = false
  awaiting = -1
  selected = ''
  targets = []
  drag = null
  preview = {
    prefix,
    line,
    played,
    index: 0,
    score: root,
    cache: [root],
    ideas: bestIdeas(line, prefix, played),
    running: true,
  }
  audioReady()
  showPly(0, true)
}
async function scorePreview(p, j, tick) {
  if (!j || p.cache[j]) return
  let seq = p.prefix.concat(p.line.slice(0, j))
  if (scores[seq.length] && seq.every((m, k) => moves[k]?.lan === m.lan)) {
    p.score = p.cache[j] = scores[seq.length]
    meter(p.score)
    return
  }
  try {
    let cached = idleEngine
    idleEngine = null
    let engine = cached || (await startEngine())
    if (tick !== previewTick) {
      dispose(engine.w)
      return
    }
    previewWorker = engine.w
    let score = await evaluate(engine.w, seq, Math.min(12, +by('depth').value))
    if (tick !== previewTick) return
    p.cache[j] = p.score = score
    meter(score)
    if (!idleEngine) {
      idleEngine = engine
      previewWorker = null
    }
  } catch {
  } finally {
    if (tick === previewTick) {
      dispose(previewWorker)
      previewWorker = null
    }
  }
}
function showPly(index, play) {
  let p = preview
  if (!p) return
  endFlight()
  clearTimeout(previewTimer)
  dispose(previewWorker)
  previewWorker = null
  let tick = ++previewTick,
    old = p.index,
    j = Math.min(p.line.length, Math.max(0, index))
  p.index = j
  p.running = play && j < p.line.length
  p.score = p.cache[j] || p.cache[0]
  render()
  by('focus').scrollTop = 0
  if (j > old) {
    slide(p.line[j - 1])
    moveSound(p.line[j - 1])
  }
  if (j === old - 1) {
    slide(p.line[old - 1], true)
    moveSound(p.line[old - 1], null, true)
  }
  scorePreview(p, j, tick)
  if (p.running)
    previewTimer = setTimeout(
      () => {
        if (preview === p && tick === previewTick) showPly(j + 1, true)
      },
      j === 0 ? 520 : j === 1 ? 3900 : 2900,
    )
}
by('best').onclick = startBest
by('returnLine').onclick = backToPlayed
by('playLine').onclick = () => {
  if (!preview) return
  if (preview.running) {
    clearTimeout(previewTimer)
    preview.running = false
    reviewPanel()
  } else showPly(preview.index === preview.line.length ? 0 : preview.index + 1, true)
}

function render(scroll = false) {
  if (!drag) board()
  if (studying) return
  if (home) return homePanel()
  opening()
  meter(preview ? preview.score : branch ? response?.after || liveScore : scores[at])
  by('focus').hidden = by('list').hidden = by('notes').hidden = summary
  by('stats').hidden = by('start').hidden = !summary
  by('start').disabled = !moves.length
  by('mistakeBar').hidden =
    !summary || busy || !currentReview || grades.length !== moves.length || !moves.length
  if (!by('mistakeBar').hidden) mistakeOptions()
  let nextBtn = by('keyNext')
  nextBtn.hidden = summary || !!preview || !!branch || busy
  by('transport').hidden = nextBtn.hidden
  transportState()
  let done = at === moves.length
  nextBtn.textContent = done ? 'Back to summary' : 'Next key moment →'
  nextBtn.title = done ? 'Return to the game summary' : 'Jump to the next key moment'
  by('mt').classList.toggle('on', !summary)
  by('st').classList.toggle('on', summary)
  let N = moves.length
  by('reviewSide').classList.toggle('calculating', busy && summary)
  by('count').textContent = preview
    ? preview.index + ' / ' + preview.line.length
    : branch
      ? '+' + branch.line.length
      : at + ' / ' + N
  by('progress').style.width = (100 * grades.length) / N + '%'
  if (summary) {
    if (!busy) {
      report()
      drawGraph()
    }
    return
  }
  reviewPanel()
  let h = ''
  for (let i = 0; i < N; i += 2)
    h +=
      '<div class="pair"><small>' +
      (i / 2 + 1) +
      '</small>' +
      moves
        .slice(i, i + 2)
        .map(
          (v, k) =>
            '<button class="' +
            (at === i + k + 1 ? 'active' : '') +
            '" data-jump="' +
            (i + k + 1) +
            '">' +
            v.san +
            badge(grades[i + k]?.rank) +
            spentHTML(i + k) +
            '</button>',
        )
        .join('') +
      '</div>'
  let list = by('list'),
    old = list.scrollTop
  if (list._moves !== h) {
    list.innerHTML = h
    list._moves = h
    list.scrollTop = old
  }
  if (scroll) {
    let b = list.querySelector('.active')
    if (b)
      list.scrollTop +=
        b.getBoundingClientRect().top -
        list.getBoundingClientRect().top -
        list.clientHeight / 2 +
        18
    else if (!at) list.scrollTop = 0
  }
}
function notes(open) {
  by('opening').hidden = !open
  by('notes').setAttribute('aria-expanded', String(open))
  document.querySelector('main').classList.toggle('withNotes', open)
  openKey = null
  opening()
}
