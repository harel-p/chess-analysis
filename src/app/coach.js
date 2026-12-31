const word = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' },
  value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 20 }
function diagram(fen) {
  let rows = fen.split(' ')[0].split('/'),
    b = {}
  rows.forEach((row, r) => {
    let x = 0
    for (let ch of row) {
      if (/\d/.test(ch)) x += Number(ch)
      else
        b[files[x++] + (8 - r)] = {
          type: ch.toLowerCase(),
          color: ch === ch.toUpperCase() ? 'w' : 'b',
        }
    }
  })
  return b
}
function reach(b, s) {
  let p = b[s]
  if (!p) return []
  let x = files.indexOf(s[0]),
    y = +s[1],
    out = []
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      if (!i && !j) continue
      if (p.type === 'n') {
        if (Math.abs(i * j) !== 2) continue
      } else if (Math.abs(i) > 1 || Math.abs(j) > 1) continue
      if (p.type === 'p' && (!i || j !== (p.color === 'w' ? 1 : -1))) continue
      if ((p.type === 'b' && (!i || !j)) || (p.type === 'r' && i && j)) continue
      for (let u = x + i, v = y + j; u >= 0 && u < 8 && v > 0 && v < 9; u += i, v += j) {
        let z = files[u] + v
        out.push(z)
        if (b[z] || 'pnk'.includes(p.type)) break
      }
    }
  return out
}
// Keep coordinates in the board model. Coaching names the pieces and their jobs.
function moveIdea(m, prev) {
  const board = diagram(m.after),
    old = diagram(m.before),
    unit = word[m.promotion || m.piece]
  const targets = reach(board, m.to)
  const hits = targets
    .filter((s) => board[s] && board[s].color !== m.color && board[s].type !== 'k')
    .sort((a, b) => value[board[b].type] - value[board[a].type])
  const check = m.san.endsWith('+')
  if (m.san.endsWith('#'))
    return 'Checkmate! The king is under attack and there’s no way to save it.'
  if (m.promotion)
    return 'The pawn reaches the far side and becomes a ' + unit + (check ? ' with check.' : '.')
  if (/^O-O/.test(m.san))
    return (
      'Castling moves the king behind its pawns and brings the rook closer to the middle.' +
      (check ? ' It also gives check.' : '')
    )
  if (m.flags?.includes('e'))
    return 'The other pawn just moved two squares. For one turn, it can be taken as if it moved only one. That’s called en passant.'
  if (check) {
    const checker = Object.keys(board).find(
      (s) =>
        s !== m.to &&
        board[s].color === m.color &&
        reach(board, s).some((t) => board[t]?.type === 'k' && board[t].color !== m.color),
    )
    if (checker)
      return (
        'Moving the ' +
        unit +
        ' clears a path for the ' +
        word[board[checker].type] +
        ' to attack the king.'
      )
    if (hits.length && value[board[hits[0]].type] >= 3)
      return (
        'The ' +
        unit +
        ' attacks the king and the ' +
        word[board[hits[0]].type] +
        ' at once. The king has to be saved first.'
      )
    return (
      (m.captured
        ? 'The ' + unit + ' takes the ' + word[m.captured] + ' and gives check.'
        : 'The ' + unit + ' puts the king in check.') +
      ' Can the other side move the king, block the attack, or take the attacker?'
    )
  }
  const action = m.captured
    ? 'The ' + unit + ' takes the ' + word[m.captured] + ' and now attacks '
    : 'The ' + unit + ' attacks '
  if (hits.length > 1 && value[board[hits[1]].type] >= 3) {
    const [a, b] = hits.map((t) => word[board[t].type])
    return (
      action +
      (a === b ? 'two ' + a + 's' : 'the ' + a + ' and the ' + b) +
      ' at once. Can both be saved?'
    )
  }
  if (hits.length && value[board[hits[0]].type] >= 3)
    return (
      action + 'the ' + word[board[hits[0]].type] + '. Look for a way to move it or protect it.'
    )
  if (m.captured) {
    if (prev?.captured && prev.to === m.to)
      return (
        'The ' +
        unit +
        ' takes back the ' +
        word[m.captured] +
        '. Check what each side lost in the trade.'
      )
    return 'The ' + unit + ' takes the ' + word[m.captured] + '. Can the other side take it back?'
  }
  const opened = Object.keys(board).find(
    (s) =>
      board[s].color === m.color &&
      'brq'.includes(board[s].type) &&
      old[s]?.type === board[s].type &&
      reach(board, s).includes(m.from),
  )
  const guarded = targets.find(
    (s) =>
      board[s]?.color === m.color &&
      board[s].type !== 'k' &&
      !reach(old, m.from).includes(s) &&
      Object.keys(board).some((t) => board[t].color !== m.color && reach(board, t).includes(s)),
  )
  if (hits.length) return action + 'a pawn. Look at what protects it before taking it.'
  if (guarded)
    return (
      'The ' + unit + ' helps protect the ' + word[board[guarded].type] + ' that was under attack.'
    )
  if (opened)
    return 'Moving the ' + unit + ' opens a path for the ' + word[board[opened].type] + '.'
  if (
    m.piece === 'r' &&
    !Object.keys(board).some(
      (s) => s[0] === m.to[0] && board[s].type === 'p' && board[s].color === m.color,
    )
  )
    return 'The rook has room to move up the board without a friendly pawn in the way.'
  if (m.piece === 'k')
    return prev?.san.endsWith('+')
      ? 'The king steps out of check.'
      : 'The king moves to a safe square. Look at which nearby pieces it can help protect.'
  if (targets.some((t) => ['d4', 'd5', 'e4', 'e5'].includes(t)))
    return (
      'The ' +
      unit +
      ' helps control the middle. That leaves fewer safe squares for the other side.'
    )
  const friend = targets.find(
    (s) => board[s]?.color === m.color && board[s].type !== 'k' && !reach(old, m.from).includes(s),
  )
  if (friend) return 'The ' + unit + ' now protects a friendly ' + word[board[friend].type] + '.'
  if (m.piece === 'p')
    return 'The pawn steps forward. Look at the two diagonals in front of it to see what it can attack.'
  return 'The ' + unit + ' changes position. Look at the squares it can reach now.'
}
function lesson(m, prev, g, before, after, reveal = false) {
  const own = viewSide === m.color,
    unit = word[m.promotion || m.piece]
  const c = new Chess(m.after)
  let reply, next
  try {
    if (after?.best) reply = c.move(after.best)
    if (reply && after.pv?.[1]) next = c.move(after.pv[1])
  } catch {}
  if (m.san.endsWith('#')) return moveIdea(m, prev)
  if (c.isStalemate())
    return 'It’s a draw. The other side has no legal move, but the king isn’t in check. That’s stalemate.'
  if (reply?.san.endsWith('#'))
    return 'The other side can now give checkmate in one move. Look for a way to give the king an escape.'
  if (next?.san.endsWith('#') && after?.mate != null)
    return 'This sets up checkmate on the next turn, even against the strongest defense.'
  if (!reveal && g?.rank >= 7) {
    if (before?.mate != null && before.cp * (m.color === 'w' ? 1 : -1) > 0)
      return 'There was a way to force checkmate. Look for checks that leave the king fewer places to run.'
    if (reply?.captured)
      return (
        (own ? 'Your ' : 'The ') +
        word[reply.captured] +
        ' can be taken by the ' +
        word[reply.piece] +
        '. Can you save it or take something back?'
      )
    if (reply?.san.endsWith('+'))
      return (
        'The other side can give check with the ' +
        word[reply.piece] +
        '. That can force a response before you finish your plan.'
      )
    if (before?.best)
      try {
        const choice = new Chess(m.before).move(before.best)
        if (choice?.san.endsWith('+'))
          return 'There was a chance to give check. That would force the other player to deal with the threat first.'
        if (choice?.captured)
          return (
            'There was a chance to take a ' +
            word[choice.captured] +
            '. Check what the other side could take back.'
          )
      } catch {}
    return moveIdea(m, prev).split('. ')[0].replace(/\.$/, '') + '. What can the other side do now?'
  }
  if (!reveal && g?.rank === 0)
    return (
      'The ' +
      unit +
      ' is being offered up. If the other player takes it, what can you attack next?'
    )
  if (g?.rank === 6) return 'This is the only legal move. ' + moveIdea(m, prev)
  if (m.san.endsWith('+') && c.moves().length === 1)
    return 'This check leaves just one way to save the king. Can you spot it?'
  if (m.captured && reply?.captured && reply.to === m.to)
    return (
      'The ' +
      unit +
      ' takes the ' +
      word[m.captured] +
      ', but the other side can take it right back.'
    )
  if (typeof bookChoices !== 'undefined' && bookChoices.get(m.before)?.has(m.lan))
    return openingIdea(m).text
  return moveIdea(m, prev)
}
let explanationKey = ''
