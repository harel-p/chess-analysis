function paintLevel(l, points) {
  let link = by('terrain').querySelector('[data-link="' + l + '"]')
  if (link) {
    let trace = link.parentNode.querySelector('.partialTrail')
    if (!trace) {
      trace = link.cloneNode(false)
      trace.removeAttribute('data-link')
      trace.classList.add('partialTrail')
      trace.setAttribute('stroke', '#ffe4a2')
      trace.setAttribute('stroke-width', '4')
      trace.setAttribute('opacity', '1')
      trace.setAttribute('pathLength', '100')
      trace.setAttribute('stroke-dasharray', '100 100')
      trace.style.strokeDashoffset = '100'
      link.after(trace)
    }
    trace.style.strokeDashoffset = String(points ? 78 - (56 * points) / goal(l) : 100)
  }
  by('levelTitle').textContent = 'Level ' + l
  showHeat(by('mapProgress'), pStats.streak)
  let bars = by('levelBars')
  if (!bars.firstElementChild)
    bars.innerHTML = '<div class="levelTrack" aria-hidden="true"><i class="earned"></i></div>'
  let fill = bars.querySelector('i'),
    fraction = Math.min(1, points / goal(l))
  if (bars.dataset.level !== String(l)) {
    fill.style.transition = 'none'
    fill.style.transform = 'scaleX(' + fraction + ')'
    void fill.offsetWidth
    fill.style.transition = ''
    bars.dataset.level = l
  } else fill.style.transform = 'scaleX(' + fraction + ')'
}
function refreshMap() {
  paintLevel(pStats.level, pStats.points)
  by('startPuzzles').textContent = pStats.pending?.world ? 'Resume puzzle' : 'Solve puzzles'
  syncReturn()
}
function configurePuzzles() {
  let fixed = practiceMode && ['daily', 'practice'].includes(by('pTheme').value)
  by('pDifficulty').disabled = fixed
  by('eloNote').textContent = fixed ? 'This set has fixed ratings.' : 'Elo targets are approximate.'
}
function chooseMode(advanced) {
  stopTravel()
  practiceMode = advanced
  by('worldCard').classList.remove('browsing')
  by('returnLevel').hidden = true
  if (Chess) by('levelHelp').textContent = ''
  by('journey').classList.toggle('campaign', !advanced)
  by('skillBox').hidden = advanced
  by('skillBox').open = false
  by('setup').hidden = !advanced
  by('startPuzzles').hidden = false
  by(advanced ? 'setup' : 'worldCard').append(by('startPuzzles'))
  mapIndex = region(pStats.level)
  by('worldMode').setAttribute('aria-pressed', String(!advanced))
  by('advancedPuzzles').setAttribute('aria-pressed', String(advanced))
  by('worldCard').hidden = advanced
  by('themeChoice').hidden = by('practiceHeader').hidden = !advanced
  if (advanced) by('startPuzzles').textContent = 'Start practice →'
  else if (pStats.trip) recapJourney()
  else scenery(mapIndex)
  configurePuzzles()
  showStats()
}
function showMapScreen(advanced = false) {
  stopPuzzles()
  clearMarks()
  endFlight()
  selected = ''
  targets = []
  drag = null
  flip = false
  moves = []
  positions = [initialFen]
  at = 0
  board(true)
  document.body.classList.add('onMap')
  by('journey').hidden = by('setup').hidden = by('modePick').hidden = false
  by('puzzlePanel').hidden = true
  by('levelHelp').hidden = false
  by('pDifficulty').value = pStats.difficulty || 'easier'
  by('startPuzzles').disabled = !Chess
  chooseMode(advanced)
}
by('worldMode').onclick = () => chooseMode(false)
by('advancedPuzzles').onclick = () => chooseMode(true)

by('pTheme').onchange = configurePuzzles
by('mapBack').onclick = () => {
  if (training) return backToGame()
  showMapScreen(practiceMode)
  window.scrollTo(0, 0)
}
by('startPuzzles').onclick = () => {
  if (replaying) {
    stopTravel()
    mapIndex = region(pStats.level)
  }
  pStats.difficulty = by('pDifficulty').value
  savePuzzleStats()
  document.body.classList.remove('onMap')
  by('startPuzzles').hidden =
    by('modePick').hidden =
    by('setup').hidden =
    by('levelHelp').hidden =
      true
  by('skillBox').open = false
  by('puzzlePanel').hidden = false
  by('practiceHeader').hidden = true
  by('mapBack').textContent = practiceMode ? '‹ Practice settings' : '‹ Back to map'
  by('worldCard').hidden = true
  nextPuzzle()
  window.scrollTo(0, 0)
}
let travelFrame = 0,
  recapTimer = 0,
  replaying = false
function stopTravel() {
  cancelAnimationFrame(travelFrame)
  clearTimeout(recapTimer)
  travelFrame = 0
  replaying = false
  by('terrain').classList.remove('replaying')
}
function recapJourney() {
  let start = pStats.trip
  if (!start || practiceMode) return
  delete pStats.trip
  savePuzzleStats()
  let t = by('terrain'),
    l = start.level
  function finish() {
    stopTravel()
    mapIndex = region(pStats.level)
    showWorld(mapIndex)
    by('levelHelp').textContent =
      (start.level < pStats.level ? 'Level ' + pStats.level + ' reached! ' : '') +
      start.solved +
      ' puzzle' +
      (start.solved === 1 ? '' : 's') +
      ' solved' +
      (start.hard ? ' · Challenge bonus' : '') +
      (start.streak ? ' · Streak bonus' : '') +
      '.'
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) celebrateTile(t)
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    scenery(region(pStats.level))
    return finish()
  }
  replaying = true
  t.classList.add('replaying')
  by('levelHelp').textContent = 'Your journey'
  by('startPuzzles').textContent = 'Solve puzzles'
  function step() {
    scenery(region(l), l)
    paintLevel(l, l === start.level ? start.points : 0)
    recapTimer = setTimeout(() => {
      paintLevel(l, l === pStats.level ? pStats.points : goal(l))
      recapTimer = setTimeout(() => {
        if (l === pStats.level) return finish()
        moveUp(
          l,
          () => {
            l++
            step()
          },
          Math.min(2.8, 1 + (pStats.level - start.level - 1) * 0.25),
        )
      }, 340)
    }, 70)
  }
  step()
}
function celebrateTile(t) {
  let tile = t.querySelector('[data-level="' + pStats.level + '"]')
  if (!tile) return
  tile.classList.add('arrival')
  tile.addEventListener('animationend', () => tile.classList.remove('arrival'), { once: true })
  for (let i = 0; i < 14; i++) {
    let star = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    star.setAttribute('d', 'M0 -5L1 -1L4 0L1 1L0 5L-1 1L-4 0L-1 -1Z')
    star.setAttribute('class', 'trailSpark')
    let model = t.querySelector('.pawnObject')
    ;(model || tile).append(star)
    let a = (i * Math.PI) / 7,
      r = 46 + (i % 3) * 11
    let burst = star.animate(
      [
        { transform: 'translate(0,0) scale(.2)', opacity: 0 },
        { opacity: 1, offset: 0.25 },
        {
          transform: 'translate(' + Math.cos(a) * r + 'px,' + Math.sin(a) * r + 'px) rotate(90deg)',
          opacity: 0,
        },
      ],
      { duration: 740, delay: (i % 4) * 40, easing: 'ease-out', fill: 'both' },
    )
    burst.onfinish = () => star.remove()
  }
}
function moveUp(level, settle, speed = 1) {
  let t = by('terrain'),
    link = t.querySelector('[data-link="' + level + '"]'),
    pawn = t.querySelector('.pawnObject')
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !link || !pawn) return settle()
  let light = link.cloneNode(false),
    length = link.getTotalLength()
  link.parentNode.querySelector('.partialTrail')?.remove()
  light.setAttribute('stroke', '#ffe19d')
  light.setAttribute('stroke-width', '5')
  light.setAttribute('stroke-dasharray', length + ' ' + length)
  light.setAttribute('stroke-dashoffset', length)
  light.classList.add('lit')
  link.after(light)
  pawn.ownerSVGElement.classList.add('moving')
  let model = pawn.querySelector('.model'),
    shade = pawn.querySelector('.shadow')
  let start = performance.now(),
    from = t.scrollTop,
    to = levelScroll(t, level + 1)
  function frame(now) {
    let ms = (now - start) * speed
    if (ms >= 910) return settle()
    let p = Math.min(1, Math.max(0, (ms - 130) / 610)),
      h = 4 * p * (1 - p)
    let pos = link.getPointAtLength(length * p)
    let squash =
      ms < 130
        ? Math.sin((ms / 130) * Math.PI) * 0.15
        : ms > 740
          ? Math.sin(((ms - 740) / 170) * Math.PI) * 0.18
          : 0
    light.setAttribute('stroke-dashoffset', length * (1 - Math.min(1, p * 1.5)))
    pawn.setAttribute('transform', 'translate(' + pos.x + ' ' + pos.y + ')')
    model.setAttribute(
      'transform',
      'translate(0 ' + -43 * h + ') scale(' + (1 + squash) + ' ' + (1 - squash) + ')',
    )
    shade.setAttribute('transform', 'scale(' + (1 - 0.45 * h) + ')')
    shade.setAttribute('opacity', 0.36 - 0.22 * h)
    t.scrollTop = from + (to - from) * p * p * (3 - 2 * p)
    travelFrame = requestAnimationFrame(frame)
  }
  travelFrame = requestAnimationFrame(frame)
}
function earnPoints() {
  let level = pStats.level,
    clean = !puzzle.assisted
  let gap = puzzle.difference ?? 0
  let tough = clean && gap >= 125
  let bonus = clean ? Math.min(75, Math.max(0, pStats.streak - 1) * 15) : 0
  let gain = clean
    ? 100 + bonus + (gap >= 300 ? 90 : tough ? 45 : 0)
    : puzzle.errors
      ? Math.max(15, 35 - 5 * puzzle.hints)
      : Math.max(50, 80 - 10 * puzzle.hints)
  let trip = (pStats.trip ??= {
    level,
    points: pStats.points,
    solved: 0,
    hard: false,
    streak: false,
  })
  trip.solved++
  trip.hard ||= tough
  trip.streak ||= bonus > 0
  pStats.points += gain
  let cleared = pStats.points >= goal(level)
  if (cleared) {
    pStats.points -= goal(level)
    pStats.level++
  }
}
