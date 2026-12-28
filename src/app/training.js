// Lichess public puzzles. The export includes the opponent's setup move.
let puzzleMode = new URLSearchParams(location.search).has('puzzles')
const practiceSet = [
  [
    '00sO1',
    '1k1r4/pp3pp1/2p1p3/4b3/P3n1P1/8/KPP2PN1/3rBR1R b - - 2 31',
    'b8c7 e1a5 b7b6 f1d1',
    998,
    'Discovered attack',
  ],
  [
    '00sHx',
    'q3k1nr/1pp1nQpp/3p4/1P2p3/4P3/B1PP1b2/B5PP/5K2 b k - 0 17',
    'e8d7 a2e6 d7d8 f7f8',
    1760,
    'Mate in two',
  ],
  [
    '00sJb',
    'Q1b2r1k/p2np2p/5bp1/q7/5P2/4B3/PPP3PP/2KR1B1R w - - 1 17',
    'd1d7 a5e1 d7d1 e1e3 c1b1 e3b6',
    2235,
    'Fork',
  ],
  [
    '00sJ9',
    'r3r1k1/p4ppp/2p2n2/1p6/3P1qb1/2NQR3/PPB2PP1/R1B3K1 w - - 5 18',
    'e3g3 e8e1 g1h2 e1c1 a1c1 f4h6 h2g1 h6c1',
    2671,
    'Attraction and fork',
  ],
]
by('pCoach').prepend(by('coach').querySelector('.mascot').cloneNode(true))
let puzzle = null,
  practiceIndex = 0,
  pRequest = 0,
  pTimer,
  pBusy = true,
  pAbort,
  rateLimit = 0
const progressKey = 'chess-analysis:puzzles:1'
let pStats = { level: 1, points: 0, solved: 0, streak: 0, best: 0, recent: [] }
try {
  Object.assign(pStats, JSON.parse(localStorage.getItem(progressKey)))
} catch {}
let practiceMode = false,
  training = null
function mistakeList(side) {
  return grades.flatMap((g, i) => {
    let played = moves[i],
      root = scores[i]
    if (i % 2 !== side || ![8, 9, 10].includes(g.rank) || !root?.best || root.best === played.lan)
      return []
    let c = new Chess(played.before),
      line = []
    for (let u of [root.best, ...(root.pv?.[0] === root.best ? root.pv.slice(1, 5) : [])]) {
      try {
        let m = c.move(u)
        if (!m) break
        line.push(m)
      } catch {
        break
      }
    }
    if (!line.length) return []
    return [
      {
        id: 'review-' + i,
        fen: played.before,
        intro: moves[i - 1],
        solution: [root.best],
        lineSAN: line.map((m) => m.san).join(' '),
        label: 'Move ' + (Math.floor(i / 2) + 1) + ' · ' + labels[g.rank],
        played,
        i,
        line,
      },
    ]
  })
}
function mistakeOptions() {
  let select = by('mistakeSide')
  if (!select.options.length) {
    names.forEach((n, i) => select.add(new Option((i ? 'Black' : 'White') + ' · ' + n, String(i))))
    select.value = String(viewSide === 'b' || (!viewSide && !mistakeList(0).length) ? 1 : 0)
  }
  let n = mistakeList(+select.value).length
  by('solveMistakes').textContent = n ? 'Solve my mistakes (' + n + ')' : 'No mistakes to solve'
  by('solveMistakes').disabled = !n
}
by('mistakeSide').onchange = mistakeOptions
by('solveMistakes').onclick = () => {
  let side = +by('mistakeSide').value,
    items = mistakeList(side)
  if (!items.length || !currentReview) return
  for (let item of items) item.idea = bestIdeas(item.line, moves.slice(0, item.i), item.played)[1]
  let saved = { ...currentReview, scores, depth: gameDepth, engine: by('engine').textContent }
  let session = { saved, side, items, name: names[side], index: 0, solved: new Set(), flip }
  switchSection(true, false)
  training = session
  practiceMode = true
  document.body.classList.remove('onMap')
  by('journey').className = 'training'
  for (let key of ['worldCard', 'setup', 'modePick', 'skillBox', 'practiceHeader', 'startPuzzles'])
    by(key).hidden = true
  by('puzzlePanel').hidden = false
  by('mapBack').textContent = '‹ Back to game'
  openMistake()
}
function openMistake() {
  clearTimeout(pTimer)
  let { items, index, name } = training,
    item = items[index]
  setupPuzzle({ ...item, label: index + 1 + ' of ' + items.length + ' · ' + item.label })
  by('pSource').hidden = true
}
function backToGame(reviewLine = false) {
  let { saved: r, side, items, index, flip: wasFlipped } = training
  load(r.pgn, r.players, r.black, false, r.origin, r.elos, r.game, r)
  flip = wasFlipped
  by('mistakeSide').value = String(side)
  if (reviewLine) {
    reviewAt(items[index].i + 1)
    startBest()
  } else render()
}
function finishMistake() {
  if (!puzzle.revealing) training.solved.add(training.index)
  feedback(puzzle.revealing ? 'Solution' : 'Correct!', '', 'ok')
  puzzleButtons()
}
