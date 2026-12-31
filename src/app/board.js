const crown =
  '<svg viewBox="0 0 28 24" aria-hidden="true"><path fill="currentColor" d="m2 5 7 6 5-10 5 10 7-6-3 13H5zm3 15h18v3H5z"/></svg>'
const resignationFlag =
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M5 3a1 1 0 0 0-2 .3v17.4a1 1 0 0 0 2 0V3zM7 4c5-4 8 3 14-1v11c-6 4-9-3-14 1z"/></svg>'
let lastBoard = ''
const flagClock =
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/></svg>'
let timedOut = false,
  users = [],
  currentReview = null
function profileLink(site, user, display) {
  let prefix =
    site === 'Chess.com'
      ? 'https://www.chess.com/member/'
      : site === 'Lichess'
        ? 'https://lichess.org/@/'
        : ''
  if (!prefix || !user || !/^[a-z0-9_-]+$/i.test(user) || /^(anonymous|unknown)$/i.test(user))
    return esc(display)
  return (
    '<a class="archiveName" href="' +
    prefix +
    encodeURIComponent(user) +
    '" target="_blank" rel="noopener noreferrer">' +
    esc(display) +
    '</a>'
  )
}
let drawReason = ''
function drawLabel(c, outcome, termination, game) {
  if (['1-0', '0-1'].includes(outcome) || c.isCheckmate()) return ''
  let cause = [game?.white.result, game?.black.result, game?.status, termination].join(' ')
  if (c.isStalemate() || /stalemate/i.test(cause)) return 'Stalemate'
  if (/timevsinsufficient|time.*insufficient/i.test(cause)) return 'Time vs. insufficient material'
  if (c.isInsufficientMaterial() || /insufficient/i.test(cause)) return 'Insufficient material'
  if (c.isThreefoldRepetition() || /repetition/i.test(cause)) return 'Repetition'
  if (c.isDrawByFiftyMoves() || /50.?move|fifty.?move/i.test(cause)) return '50-move rule'
  if (/agreed|agreement/i.test(cause)) return 'Agreement'
  return outcome === '1/2-1/2' || /\bdraw(n)?\b/i.test(cause) ? 'Draw' : ''
}
function finalFlag() {
  return timedOut && !preview && !branch && at === moves.length
}
function puzzleMove() {
  if (!puzzle || puzzle.introducing) return null
  let i = puzzle.cursor ?? at
  return i < 0 ? null : i === 0 ? puzzle.intro : moves[i - 1]
}
function board(force = false) {
  syncMarks()
  if (flight && (force || flight.fen !== currentFen() || flight.flipped !== !!flip || selected))
    endFlight()
  const retry = studying && wrongStudy
  let cells = (retry ? retry.after : currentFen())
      .split(' ')[0]
      .replaceAll('/', '')
      .replace(/\d/g, (n) => '.'.repeat(+n)),
    m =
      retry || (puzzleMode ? puzzleMove() : preview || branch ? pathMoves().at(-1) : moves[at - 1]),
    html = '',
    pos
  let finalWinner =
    !branch && !preview && at === moves.length
      ? result === '1-0'
        ? 0
        : result === '0-1'
          ? 1
          : -1
      : -1
  let drawn = !branch && !preview && (home || at === moves.length) && drawReason
  if ((branch || preview) && m) {
    let c = new Chess(currentFen())
    let id = currentFen().split(' ').slice(0, 4).join(' ')
    drawn =
      drawLabel(c, '', '', null) ||
      ([positions[0], ...pathMoves().map((v) => v.after)].filter(
        (f) => f.split(' ').slice(0, 4).join(' ') === id,
      ).length >= 3
        ? 'Repetition'
        : '')
  }
  let mate =
      !!m?.san.endsWith('#') || !!(home && Chess && !m && new Chess(currentFen()).isCheckmate()),
    flag = !mate && finalFlag(),
    resignation =
      !home && !puzzleMode && !mate && !flag && finalWinner !== -1 && currentReview?.resigned,
    ended = drawn || mate || flag || resignation,
    defeatLabel = flag ? 'Out of time' : mate ? 'Checkmate' : resignation ? 'Resigned' : 'Lost',
    defeatIcon = flag ? flagClock : resignation ? resignationFlag : '#',
    win = mate ? (currentFen().split(' ')[1] === 'b' ? 0 : 1) : finalWinner
  for (let j = 0; j < 64; j++) {
    let i = flip ? 63 - j : j,
      x = i % 8,
      y = i >> 3,
      s = files[x] + (8 - y)
    if (m?.to === s) pos = j
    let royal = ended && cells[i].toLowerCase() === 'k',
      won = royal && cells[i] === (win ? 'k' : 'K')
    html +=
      '<div data-square="' +
      s +
      '" class="sq ' +
      (royal ? (drawn ? 'drawn ' : won ? 'victor ' : 'defeated ') : '') +
      (selected === s ? 'pick ' : '') +
      (targets.includes(s) ? 'target ' : '') +
      ((x + y) % 2 ? 'odd ' : '') +
      ([m?.from, m?.to].includes(s) ? 'last' : '') +
      '">' +
      (j % 8 ? '' : '<i>' + s[1] + '</i>') +
      (j < 56 ? '' : '<u>' + s[0] + '</u>') +
      (cells[i] === '.' ? '' : piece(cells[i])) +
      (retry && retry.to === s ? '<span class="studyMiss" aria-label="Try again">×</span>' : '') +
      (royal
        ? '<span class="seal" aria-label="' +
          (drawn ? 'Draw · ' + drawn : won ? 'Winner' : defeatLabel) +
          '">' +
          (drawn ? '½' : won ? crown : defeatIcon) +
          '</span>'
        : '') +
      '</div>'
  }
  let g = puzzleMode
    ? null
    : preview
      ? preview.index === 1
        ? 2
        : null
      : branch
        ? response?.rating.rank
        : grades[at - 1]?.rank
  let brilliant = !!(
    m &&
    (g === 0 ||
      (puzzleMode && puzzle?.awards?.includes(m.after)) ||
      (home && !puzzleMode && liveAward === m.after))
  )
  let badgeHTML =
    g != null && !ended
      ? '<b style="left:' +
        Math.min(94.7, (pos % 8) * 12.5 + 9) +
        '%;top:' +
        Math.max(0.3, (pos >> 3) * 12.5 - 1) +
        '%;color:#151515;background:' +
        colors[g] +
        '">' +
        symbols[g] +
        '</b>'
      : ''
  let grid = by('board')
  if (force || html !== lastBoard) {
    endFlight()
    grid.innerHTML = html + badgeHTML
    lastBoard = html
    if (marks.size || drawing) paintSquares()
  } else if (grid._badge !== badgeHTML) {
    grid.querySelector(':scope > b')?.remove()
    if (badgeHTML) grid.insertAdjacentHTML('beforeend', badgeHTML)
  }
  grid._badge = badgeHTML
  paintArrows()
  if (puzzleMode && puzzle && puzzle.cursor == null) {
    if (puzzle.done && !puzzle.revealing && at && !brilliant) markAnswer(moves[at - 1], true)
    if (puzzle.wrong) markAnswer(puzzle.wrong, false)
    if (!pBusy && !puzzle.done && puzzle.hint) paintHint()
  }
  if (brilliant && !summary) {
    let cell = grid.querySelector('[data-square="' + m.to + '"]')
    if (cell && !cell.classList.contains('rewarded')) {
      cell.classList.add('brilliantSquare')
      if (!cell.querySelector('.miniAward')) {
        let dot = document.createElement('span')
        dot.className = 'miniAward'
        dot.textContent = '!!'
        cell.append(dot)
      }
    }
  }
  ;['bottomP', 'topP'].forEach((id, j) => {
    let i = j ^ flip
    by(id).className = 'player ' + (i ? 'dark' : '')
    let markup =
      (home ? '' : portrait(i)) +
      '<span class="grow name">' +
      profileLink(source, users[i], names[i]) +
      '</span>' +
      (drawn
        ? '<small class="verdict split">½ ' + (j ? 'Draw' : drawn) + '</small>'
        : win !== -1
          ? i === win
            ? '<small class="verdict">' + crown + 'Winner</small>'
            : '<small class="verdict defeat">' + defeatLabel + '</small>'
          : j
            ? ''
            : '<small>' + esc(result) + '</small>') +
      clockHTML(i)
    if (by(id)._player !== markup) {
      by(id).innerHTML = markup
      by(id)._player = markup
    }
  })
}
function format(s) {
  return s?.mate === 0
    ? 'Mate'
    : !s
      ? ''
      : s.mate != null
        ? 'M' + (s.cp < 0 ? '−' : '') + Math.abs(s.mate)
        : (s.cp > 0 ? '+' : '') + (s.cp / 100).toFixed(2)
}
function prob(cp) {
  return 1 / (1 + Math.exp(-cp / 270))
}
function jump(i, animate = true, session = null) {
  if (home) {
    if (!Chess || !exploring) return
    let old = at
    at = Math.max(0, Math.min(i, moves.length))
    selected = ''
    targets = []
    positionAnalysis()
    if (animate && Math.abs(old - at) === 1) {
      let m = moves[Math.max(old, at) - 1]
      slide(m, old > at)
      moveSound(m, null, old > at, true)
    }
    return
  }
  if (!session) stopPlayback()
  let old = at,
    leaving = !!branch
  follow = false
  clearTrial()
  at = Math.max(0, Math.min(i, moves.length))
  render(true)
  awaiting = -1
  if (animate && !leaving && at !== old) {
    if (at === old - 1) slide(moves[old - 1], true)
    else if (at > old)
      slide(moves[at - 1], false, false, session?.fast && at < session.end ? session.ms : SLIDE_MS)
  }
  if (session?.fast && at < session.end) return
  if (leaving && old === at) return
  if (at > old) {
    moveSound(moves[at - 1], grades[at - 1]?.rank, false, animate && !leaving)
    if (!grades[at - 1]) awaiting = at
  } else if (at < old) moveSound(moves[old - 1], null, true)
}
