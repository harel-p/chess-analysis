function reviewAt(i) {
  summary = false
  jump(i)
}
function findRank(r) {
  for (let i = 0; i < grades.length; i++) {
    let j = (at + i) % grades.length
    if (grades[j].rank === r) {
      reviewAt(j + 1)
      return
    }
  }
}
by('advanced').ontoggle = () => {
  if (by('advanced').open) by('stats').scrollTop = by('stats').scrollHeight
}
by('notes').onclick = () => notes(by('opening').hidden)
by('closeNotes').onclick = () => notes(false)
by('mt').onclick = () => {
  summary = follow = false
  render(true)
}
by('st').onclick = () => {
  stopPlayback()
  awaiting = -1
  summary = true
  clearTrial()
  notes(false)
  render()
  by('stats').scrollTop = 0
}
function nextMoment() {
  let first = grades.findIndex((g) => g.rank === 5),
    last = grades.map((g) => g.rank).lastIndexOf(5)
  for (let i = at; i < grades.length; i++) {
    let rank = grades[i].rank
    if (
      i === first ||
      i === last ||
      ((!viewSide || moves[i].color === viewSide) && [0, 1, 2, 8, 9, 10].includes(rank))
    )
      return i + 1
  }
  return moves.length
}
let playback = null
function transportState() {
  by('previousPly').disabled = at === 0
  by('nextPly').disabled = at >= moves.length
  by('autoplay').textContent = playback ? 'Ⅱ Pause' : at >= moves.length ? '↻ Replay' : '▶ Play'
}
function stopPlayback() {
  if (!playback) return
  clearTimeout(playback.timer)
  playback = null
  transportState()
}
function playTo(end, fast = false) {
  stopPlayback()
  const session = (playback = {
    end,
    fast,
    ms: fast ? Math.max(55, Math.min(140, 1300 / (end - at))) : 1050,
  })
  function advance() {
    if (playback !== session) return
    if (summary || branch || preview || at >= end) return stopPlayback()
    jump(at + 1, true, session)
    if (at === end) return stopPlayback()
    session.timer = setTimeout(advance, session.ms + (fast ? 28 : 0))
  }
  advance()
}
by('previousPly').onclick = () => step(-1)
by('nextPly').onclick = () => step(1)
by('autoplay').onclick = () => {
  if (playback) return stopPlayback()
  if (at === moves.length) jump(0, false)
  playTo(moves.length)
}
document.addEventListener(
  'pointerdown',
  (e) => {
    if (!e.target.closest('#autoplay,#keyNext')) stopPlayback()
  },
  true,
)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopPlayback()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') stopPlayback()
})
by('keyNext').onclick = () => {
  if (at >= moves.length) {
    by('st').click()
    return
  }
  if (playback?.fast) return stopPlayback()
  playTo(nextMoment(), true)
}
by('start').onclick = () => {
  if (!moves.length) return
  usage.send('review-open')
  at = 0
  reviewAt(0)
}
by('flip').onclick = () => {
  flip = !flip
  if (puzzleMode) return board(true)
  render()
  if (summary) advanceSummary()
}
const graphRatings = new Set(['Great', 'Miss', 'Mistake', 'Blunder', 'Brilliant'])
let graphIndex = 0
function drawGraph() {
  let el = by('graph'),
    n = moves.length || 1,
    last = grades.length
  let x = (i) => 2 + (96 * i) / n,
    y = (s) => 89 - 78 * prob(s.cp)
  let path = scores.map((s, i) => x(i) + ',' + y(s)).join(' ')
  el.style.setProperty('--dot', 78 / n + '%')
  el.setAttribute('aria-valuemax', last)
  el.innerHTML =
    '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
    (path
      ? '<polygon fill="#eee8dc" points="0,100 0,' +
        y(scores[0]) +
        ' ' +
        path +
        ' ' +
        (last === n ? '100,' + y(scores[last]) + ' 100' : x(last)) +
        ',100"/>'
      : '') +
    '<path stroke="#969599" stroke-dasharray="4 4" vector-effect="non-scaling-stroke" d="M0 50H100"/><path id="cursorLine" stroke="#cd632f" stroke-width="1.5" vector-effect="non-scaling-stroke" d="M0 0V100"/></svg>' +
    grades
      .map((g, i) =>
        graphRatings.has(labels[g.rank])
          ? '<span data-ply="' +
            (i + 1) +
            '" aria-hidden="true" class="dot" style="left:' +
            x(i + 1) +
            '%;top:' +
            y(scores[i + 1]) +
            '%;background:' +
            colors[g.rank] +
            '"></span>'
          : '',
      )
      .join('')
  showPoint(Math.min(at || last, last))
}
function showPoint(i) {
  let el = by('graph'),
    line = by('cursorLine')
  if (!line) return
  graphIndex = Math.max(0, Math.min(i, grades.length))
  i = graphIndex
  line.setAttribute('transform', 'translate(' + (2 + (96 * i) / (moves.length || 1)) + ' 0)')
  el.querySelector('.hot')?.classList.remove('hot')
  if (i) el.querySelector('[data-ply="' + i + '"]')?.classList.add('hot')
  let g = grades[i - 1],
    name = i ? Math.ceil(i / 2) + (i % 2 ? '. ' : '… ') + moves[i - 1].san : 'Starting position'
  let label = graphRatings.has(labels[g?.rank]) ? labels[g.rank] : '',
    score = format(scores[i])
  by('graphInfo').innerHTML =
    '<b>' + name + '</b>' + (label ? badge(g.rank) + label : '') + '<strong>' + score + '</strong>'
  el.setAttribute('aria-valuenow', i)
  el.setAttribute('aria-valuetext', [name, label, score].join(' '))
}
function graphMove(e) {
  let rect = by('graph').getBoundingClientRect()
  showPoint(Math.round((moves.length * ((e.clientX - rect.left) / rect.width - 0.02)) / 0.96))
}
by('graph').onpointermove = graphMove
by('graph').onclick = (e) => {
  graphMove(e)
  reviewAt(graphIndex)
}
by('graph').onkeydown = (e) => {
  if (!['ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(e.key)) return
  e.preventDefault()
  e.stopPropagation()
  if (e.key === 'Enter' || e.key === ' ') reviewAt(graphIndex)
  else showPoint(graphIndex + (e.key === 'ArrowRight' ? 1 : -1))
}
document.onkeydown = (e) => {
  if (!by('promotion').hidden) {
    if (e.key === 'Escape') {
      e.preventDefault()
      dismissPromotion()
    }
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      let list = by('promoteList'),
        buttons = Array.from(list.children),
        i = buttons.indexOf(document.activeElement)
      let step =
        (['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 1) *
        (list.style.flexDirection === 'column' ? 1 : -1)
      buttons[(i + step + buttons.length) % buttons.length].focus({ preventScroll: true })
    }
    return
  }
  if (
    e.target.isContentEditable ||
    by('modal').open ||
    /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
  )
    return
  if (studying) {
    if (
      (stageName === 'preview' || stageName === 'overview') &&
      ['ArrowLeft', 'ArrowRight'].includes(e.key) &&
      !e.altKey &&
      !e.metaKey &&
      !e.ctrlKey
    ) {
      e.preventDefault()
      if (!e.repeat) studyStep(e.key === 'ArrowRight' ? 1 : -1)
      return
    }
    if (e.key === 'Escape') clearMarks()
    return
  }
  if (puzzleMode && e.key.startsWith('Arrow')) {
    if (puzzle) {
      e.preventDefault()
      browsePuzzle({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: Infinity, ArrowDown: -Infinity }[e.key])
    }
    return
  }
  if (e.key === 'Escape') {
    if (drawing || marks.size) {
      clearMarks()
      return
    }
    if (preview) return backToPlayed()
    if (!by('opening').hidden) notes(false)
    else if (branch) jump(at)
  }
  if (moves.length && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault()
    if (!e.repeat) jump(e.key === 'ArrowUp' ? moves.length : 0)
    return
  }
  if (e.key === 'ArrowRight' && home && exploring) {
    e.preventDefault()
    if (!e.repeat) {
      if (positionMove) playCandidate()
      else if (by('suggest').textContent === 'Thinking…') queuedBest = true
    }
    return
  }
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    step(e.key === 'ArrowRight' ? 1 : -1)
  }
}
