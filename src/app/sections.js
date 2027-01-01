const liveKey = 'chess-analysis:live:1'
let savedLine = null,
  temporaryLine = false
try {
  savedLine = JSON.parse(localStorage.getItem(liveKey))
} catch {}
function storeLine() {
  if (
    !home ||
    !exploring ||
    puzzleMode ||
    temporaryLine ||
    (!moves.length && positions[0] === initialFen && !flip)
  )
    return
  savedLine = {
    fen: positions[0],
    line: moves.map((m) => m.lan),
    at,
    flip,
    depth: by('depth').value,
  }
  try {
    localStorage.setItem(liveKey, JSON.stringify(savedLine))
  } catch {}
}
function eraseLine() {
  savedLine = null
  try {
    localStorage.removeItem(liveKey)
  } catch {}
}
function resumeLine() {
  if (!savedLine) return setPosition(initialFen)
  try {
    let c = new Chess(savedLine.fen),
      seq = savedLine.line.map((u) => c.move(u))
    moves = seq
    positions = [savedLine.fen, ...moves.map((m) => m.after)]
    at = Math.min(savedLine.at, moves.length)
    flip = !!savedLine.flip
    by('depth').value = savedLine.depth
    positionAnalysis()
  } catch {
    eraseLine()
    setPosition(initialFen)
  }
}
function setSection(isPuzzle, learn = false) {
  if (studying) {
    stopSession()
    resetStudy()
  }
  studying = learn
  by('study').hidden = !learn
  document.body.classList.toggle('learning', learn)
  by('studyLink').removeAttribute('aria-current')
  by('skillBox').open = false
  puzzleMode = isPuzzle
  document.body.classList.toggle('puzzling', isPuzzle)
  document.body.classList.remove('onMap')
  by('journey').hidden = true
  by('puzzlePanel').hidden = !isPuzzle
  document.title = isPuzzle ? 'puzzles · chess analysis.' : 'chess analysis.'
  by('analysisLink').removeAttribute('aria-current')
  by('puzzleLink').removeAttribute('aria-current')
  if (learn) document.title = 'openings · chess analysis.'
  by(learn ? 'studyLink' : isPuzzle ? 'puzzleLink' : 'analysisLink').setAttribute(
    'aria-current',
    'page',
  )
}
function stopPuzzles() {
  dismissPromotion()
  stopTravel()
  pRequest++
  pAbort?.abort()
  clearTimeout(pTimer)
  pBusy = true

  if (training) {
    training = null
    practiceMode = false
    by('journey').classList.remove('training')
  }
  puzzle = null
}
function switchSection(showMap, push = true) {
  const learn = showMap === 'openings'
  showMap = showMap === true
  storeLine()
  stopPuzzles()
  stopPlayback()
  stopPosition()
  stop()
  clearTrial()
  clearMarks()
  home = true
  temporaryLine = false
  exploring = false
  follow = false
  summary = false
  source = result = drawReason = ''
  liveAward = ''
  currentReview = clocks = viewSide = null
  users = []
  names = ['White', 'Black']
  timedOut = flip = false
  positions = [initialFen]
  at = 0
  moves = []
  scores = []
  grades = []
  ratings = [0, 0]
  awaiting = -1
  by('reviewSide').className = 'home'
  by('fenBox').open = false
  by('status').textContent = by('fenError').textContent = ''
  setSection(showMap, learn)
  notes(false)
  meter({ cp: 0 })
  render()
  if (learn) libraryView()
  if (showMap) showMapScreen()
  if (push) {
    let link = learn ? '?openings' : showMap ? '?puzzles' : './'
    if (location.search === (learn ? '?openings' : showMap ? '?puzzles' : ''))
      history.replaceState(null, '', link)
    else history.pushState(null, '', link)
  }
}
function linkSection(id, isPuzzle) {
  by(id).onclick = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
    e.preventDefault()
    switchSection(isPuzzle)
  }
}
linkSection('studyLink', 'openings')
linkSection('analysisLink', false)
linkSection('puzzleLink', true)
by('positionHome').onclick = () => switchSection(false)
by('clearLine').onclick = () => {
  eraseLine()
  render()
}
window.addEventListener('popstate', () =>
  switchSection(
    new URLSearchParams(location.search).has('openings')
      ? 'openings'
      : new URLSearchParams(location.search).has('puzzles'),
    false,
  ),
)
