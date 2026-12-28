const book = [
  'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6',
  'e4 e5 Nf3 d6 d4',
  'e4 e5 Nf3 Nf6',
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6',
  'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4',
  'e4 e6 d4 d5',
  'e4 c6 d4 d5',
  'e4 d5 exd5 Qxd5',
  'd4 d5 c4 e6 Nc3 Nf6',
  'd4 d5 c4 c6',
  'd4 Nf6 c4 g6 Nc3 Bg7',
  'd4 Nf6 c4 e6 Nc3 Bb4',
  'd4 d5 Bf4',
  'c4 e5',
  'Nf3 d5',
]
function grade(i, seq = moves, evals = scores) {
  const a = evals[i],
    b = evals[i + 1],
    m = seq[i],
    sign = i % 2 ? -1 : 1,
    best = m.lan === a.best,
    c = new Chess(m.before),
    line = []
  let forced = c.moves().length === 1
  for (let u of a.pv.slice(0, 5)) {
    try {
      line.push(c.move(u).san)
    } catch {
      break
    }
  }
  let sacrifice = offeredPiece(m)
  let known =
    i < 14 &&
    book.some((t) =>
      (t + ' ').startsWith(
        seq
          .slice(0, i + 1)
          .map((v) => v.san)
          .join(' ') + ' ',
      ),
    )
  return {
    ...scoreMove({
      before: a,
      after: b,
      sign,
      best,
      forced,
      known,
      sacrifice,
      rating: ratings[i % 2],
    }),
    index: i,
    line: line.join(' ') || a.best,
  }
}
function setPercent(value) {
  by('percent').textContent = value + '%'
  by('analysisProgress').value = value
}
async function analyze() {
  stopPlayback()
  stop()
  gameDepth = +by('depth').value
  let id = serial
  usage.begin()
  busy = true
  summary = true
  notes(false)
  clearTrial()
  grades = []
  scores = []
  setPercent(0)
  render()
  by('depth').disabled = true
  by('run').textContent = 'Stop'
  const status = (t) => (by('status').textContent = t)
  status('Loading Stockfish on this device…')
  try {
    let warm = idleEngine
    idleEngine = null
    let started = warm || (await startEngine())
    if (id !== serial) {
      dispose(started.w)
      return
    }
    by('engine').textContent = started.name
    const count = positions.length,
      depth = gameDepth,
      ready = [],
      history = moves.map((m) => m.lan)
    const cores = Number(globalThis.navigator?.hardwareConcurrency) || 2
    const limit = Math.min(cores >= 8 ? 4 : cores >= 4 ? 2 : 1, Math.ceil(count / 8))
    let cursor = 0,
      finished = 0
    async function query(w, i) {
      let score = await ask(
        w,
        [
          'position startpos' + (i ? ' moves ' + history.slice(0, i).join(' ') : ''),
          'go depth ' + depth,
        ],
        'bestmove',
        i % 2 ? -1 : 1,
      )
      if (!Number.isFinite(score.cp)) throw Error('Missing score')
      return score
    }
    // Keep adjacent positions together so each engine can reuse its search.
    async function search(engine, helper = false) {
      const w = engine.w
      reviewWorkers.add(w)
      while (id === serial && cursor < count) {
        let first = cursor,
          last = Math.min(first + 3, count)
        cursor = last
        for (let i = first; i < last; i++) {
          if (id !== serial) return
          let c = new Chess(positions[i]),
            s
          if (c.isCheckmate()) s = { cp: i % 2 ? 10000 : -10000, mate: 0 }
          else if (
            c.isDraw() ||
            (i === moves.length &&
              result === '1/2-1/2' &&
              new Set(positions.map((v) => v.split(' ').slice(0, 4).join(' '))).size <
                positions.length &&
              positions.filter(
                (v) =>
                  v.split(' ').slice(0, 4).join(' ') ===
                  positions[i].split(' ').slice(0, 4).join(' '),
              ).length >= 3)
          )
            s = { cp: 0, pv: [] }
          else {
            try {
              s = await query(w, i)
            } catch (err) {
              if (!helper) throw err
              reviewWorkers.delete(w)
              dispose(w)
              if (id === serial) {
                retry.push(...Array.from({ length: last - i }, (_, k) => i + k))
                wake()
              }
              return
            }
          }
          if (id !== serial) return
          ready[i] = s
          finished++
          publish()
          if (finished === count) wake()
        }
      }
    }
    function publish() {
      let initial = scores.length
      while (ready[scores.length]) {
        let i = scores.length,
          s = ready[i]
        scores.push(s)
        if (i) grades.push(grade(i - 1))
        if (i === awaiting && i === at && !branch) {
          awaiting = -1
          if (grades[i - 1]?.rank === 0) brilliance(flight?.remaining || 0)
        }
      }
      setPercent(Math.floor((100 * finished) / count))
      if (scores.length !== initial && (!summary || at > 0)) render()
    }
    let retry = [],
      notify
    function wake() {
      notify?.()
    }
    async function extra() {
      let engine
      try {
        engine = await startEngine(started.base)
      } catch {
        return
      }
      if (id !== serial || cursor >= count || engine.name !== started.name) {
        dispose(engine.w)
        return
      }
      await search(engine, true)
    }
    let failure
    for (let k = 1; k < limit; k++)
      extra().catch((e) => {
        failure = e
        wake()
      })
    await search(started)
    while (id === serial && finished < count) {
      if (failure) throw failure
      if (!retry.length) {
        await new Promise((resolve) => {
          notify = resolve
          wakeReview = resolve
        })
        continue
      }
      let i = retry.shift()
      let s = await query(started.w, i)
      if (id !== serial) return
      ready[i] = s
      finished++
      publish()
    }
    if (id !== serial) return
    await new Promise((resolve) => setTimeout(resolve, 180))
    if (id !== serial) return
    if (!idleEngine) {
      idleEngine = started
      reviewWorkers.delete(started.w)
    }
    usage.end('analysis-complete')
    stop()
    if (summary && !branch && !preview) {
      endFlight()
      clearMarks()
      selected = ''
      targets = []
      drag = null
      at = moves.length
    }
    render()
    status(saveReview() ? '' : 'Review complete · Browser storage unavailable')
    by('run').textContent = 'Reanalyze'
  } catch (e) {
    if (id === serial) {
      usage.end('analysis-error')
      stop()
      render()
      status('Analysis interrupted. Check your connection and retry in Chrome or Edge.')
      console.warn(e)
    }
  }
}
by('run').onclick = () => {
  if (!Chess || !moves.length) return
  if (!busy) {
    if (preview) backToPlayed()
    if (summary) {
      clearTimeout(awardPause)
      awardPause = 0
      endFlight()
      follow = false
      at = 0
    }
    analyze()
  } else {
    stop()
    render()
    by('status').textContent = 'Stopped · Partial review'
  }
}
by('depth').onchange = () => {
  if (home) return positionAnalysis()
  if (preview) backToPlayed()
  if (branch?.line.length) rateTrial()
  by('run').textContent = 'Reanalyze'
}
