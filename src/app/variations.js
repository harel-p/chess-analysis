function clearTrial() {
  clearTimeout(awardPause)
  awardPause = 0
  endFlight()
  endPreview()
  liveScore = null
  drag = null
  trialId++
  dispose(trialWorker)
  trialWorker = null
  branch = response = null
  selected = trialError = ''
  targets = []
}
function undo() {
  if (!branch) return
  moveSound(branch.line.at(-1), null, true)
  let { base, line } = branch
  if (line.length <= 1) {
    jump(base)
    slide(line[0], true)
    return
  }
  clearTrial()
  branch = { base, line: line.slice(0, -1) }
  render()
  slide(line.at(-1), true)
  rateTrial()
}
by('undo').onclick = undo
by('back').onclick = () => jump(at)
function trialPanel() {
  by('lineNav').hidden = by('variation').hidden = !branch
  if (!branch) return
  let orig = moves[branch.base],
    v = by('variation')
  v.innerHTML =
    (orig
      ? '<small>Played · ' +
        orig.san +
        ' ' +
        (grades[branch.base]
          ? labels[grades[branch.base].rank] + ' ' + format(scores[branch.base + 1])
          : '') +
        '</small><br>'
      : '') +
    branch.line
      .map((p, j) => {
        let i = branch.base + j
        return (i % 2 ? (j ? '' : Math.ceil(i / 2) + '... ') : i / 2 + 1 + '. ') + p.san
      })
      .join(' ')
  v.scrollTop = v.scrollHeight
}
async function evaluate(w, seq, d, update) {
  let i = seq.length,
    c = new Chess(seq.at(-1)?.after || positions[0])
  if (c.isCheckmate()) return { cp: i % 2 ? 10000 : -10000, mate: 0, pv: [] }
  let key = (f) => f.split(' ').slice(0, 4).join(' ')
  if (
    c.isDraw() ||
    [positions[0], ...seq.map((m) => m.after)].filter((f) => key(f) === key(c.fen())).length >= 3
  )
    return { cp: 0, pv: [] }
  let score = await ask(
    w,
    [
      'position fen ' + positions[0] + (i ? ' moves ' + seq.map((m) => m.lan).join(' ') : ''),
      'go depth ' + d,
    ],
    'bestmove',
    c.turn() === 'b' ? -1 : 1,
    update,
  )
  if (score.cp == null) throw Error()
  return score
}
async function rateTrial() {
  let id = ++trialId,
    seq = pathMoves(),
    i = seq.length - 1,
    d = by('depth').value
  dispose(trialWorker)
  response = null
  trialError = ''
  trialPanel()
  try {
    let cached = idleEngine
    idleEngine = null
    let { w, name, base } = cached || (await startEngine())
    if (id !== trialId) {
      dispose(w)
      return
    }
    trialWorker = w
    let after = await evaluate(w, seq, d, (s) => {
      if (id === trialId) {
        liveScore = s
        meter(s)
      }
    })
    if (id !== trialId) return
    liveScore = after
    meter(after)
    let before =
      (branch.line.length === 1 && gameDepth === +d && scores[i]) ||
      (await evaluate(w, seq.slice(0, i), d))
    if (id !== trialId) return
    let ev = []
    ev[i] = before
    ev[i + 1] = after
    let reply = ''
    if (after.best)
      try {
        reply = new Chess(seq[i].after).move(after.best).san
      } catch {}
    response = { rating: grade(i, seq, ev), before, after, reply, engine: name, depth: d }
    if (branch.announce && response.rating.rank === 0) brilliance(flight?.remaining || 0)
    branch.announce = false
    if (!idleEngine) {
      idleEngine = { w, name, base }
      trialWorker = null
    }
  } catch {
    if (id === trialId) trialError = 'Unable to evaluate. Retry the move.'
  } finally {
    if (id === trialId) {
      dispose(trialWorker)
      trialWorker = null
      render()
    }
  }
}
