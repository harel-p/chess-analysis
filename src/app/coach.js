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
function moveIdea(m, prev) {
  let b = diagram(m.before),
    a = diagram(m.after),
    white = m.color === 'w',
    side = white ? 'White' : 'Black',
    opp = white ? 'Black' : 'White',
    unit = word[m.piece],
    to = m.to
  let from = reach(b, m.from),
    now = reach(a, to),
    check = m.san.endsWith('+'),
    mate = m.san.endsWith('#')
  let byValue = (s, t) => value[a[t].type] - value[a[s].type]
  let hits = now.filter((z) => a[z] && a[z].color !== m.color && a[z].type !== 'k').sort(byValue)
  let name = (z) => 'the ' + word[a[z].type] + ' on ' + z
  let middle = now.filter((z) => ['d4', 'e4', 'd5', 'e5'].includes(z) && !from.includes(z))
  let guards = now
    .filter(
      (z) =>
        a[z] &&
        a[z].color === m.color &&
        a[z].type !== 'k' &&
        !from.includes(z) &&
        Object.keys(a).some((k) => a[k].color !== m.color && reach(a, k).includes(z)),
    )
    .sort(byValue)
  let opened = Object.keys(a).filter(
    (z) =>
      z !== to &&
      a[z].color === m.color &&
      'rbq'.includes(a[z].type) &&
      reach(a, z).includes(m.from) &&
      b[z]?.type === a[z].type,
  )
  let enemyKing = Object.keys(a).find((z) => a[z].type === 'k' && a[z].color !== m.color)
  let checker = Object.keys(a).find(
    (z) => a[z].color === m.color && reach(a, z).includes(enemyKing),
  )
  if (mate)
    return (
      side +
      ' checkmates with ' +
      (checker ? name(checker) : m.san) +
      '. The king on ' +
      enemyKing +
      ' has no safe escape, and ' +
      opp +
      ' cannot stop the check.'
    )
  let lines = []
  if (/^O-O/.test(m.san))
    return (
      side +
      ' castles ' +
      (to[0] === 'g' ? 'kingside' : 'queenside') +
      ', moving the king away from the center and bringing the rook to ' +
      (to[0] === 'g' ? 'f' : 'd') +
      to[1] +
      (check ? ' with check.' : '.')
    )
  if (m.promotion)
    lines.push(
      side +
        ' promotes the pawn on ' +
        to +
        ' to a ' +
        word[m.promotion] +
        (check ? ', giving check.' : '.'),
    )
  else if (m.captured) {
    let recapture = prev?.captured && prev.to === to
    lines.push(
      side +
        (recapture ? ' recaptures' : ' takes') +
        ' the ' +
        word[m.captured] +
        (m.flags?.includes('e') ? ' en passant, landing on ' : ' on ') +
        to +
        (check ? ' with check.' : '.'),
    )
  }
  if (check && checker && checker !== to)
    lines.push('Moving the ' + unit + ' uncovers a check from ' + name(checker) + '.')
  else if (check && hits.length && value[a[hits[0]].type] >= 3)
    lines.push(
      'The ' +
        unit +
        ' attacks ' +
        name(hits[0]) +
        ' while checking the king. ' +
        opp +
        ' must answer the check first.',
    )
  else if (check && !lines.length)
    lines.push(
      'The ' +
        unit +
        ' on ' +
        to +
        ' checks the king on ' +
        enemyKing +
        ', forcing ' +
        opp +
        ' to respond.',
    )
  if (!check && hits.length >= 2 && value[a[hits[1]].type] >= 3)
    lines.push('The ' + unit + ' forks ' + name(hits[0]) + ' and ' + name(hits[1]) + '.')
  else if (!check && hits.length && value[a[hits[0]].type] >= 3)
    lines.push('From ' + to + ', the ' + unit + ' attacks ' + name(hits[0]) + '.')
  if (!lines.length && prev?.san?.endsWith('+'))
    lines.push(
      m.piece === 'k'
        ? side + ' steps out of check on ' + to + '.'
        : side + ' blocks the check by putting the ' + unit + ' on ' + to + '.',
    )
  let development =
    'bn'.includes(m.piece) && m.from[1] === (white ? '1' : '8') && to[1] !== m.from[1]
  if (!lines.length && development)
    lines.push(
      side +
        ' develops the ' +
        unit +
        ' to ' +
        to +
        (hits.length
          ? ', attacking ' + name(hits[0])
          : middle.length
            ? ', covering ' + middle.join(' and ')
            : '') +
        '.',
    )
  if (!lines.length && hits.length)
    lines.push('The ' + unit + ' on ' + to + ' puts pressure on ' + name(hits[0]) + '.')
  if (!lines.length && m.piece === 'p' && ['e4', 'd4', 'e5', 'd5'].includes(to))
    lines.push(side + ' occupies the center with a pawn and covers ' + now.join(' and ') + '.')
  if (!lines.length && guards.length)
    lines.push(
      'The ' +
        unit +
        ' on ' +
        to +
        ' adds protection to ' +
        name(guards[0]) +
        ', which ' +
        opp +
        ' is attacking.',
    )
  let home = white ? '1' : '8',
    rights = m.before.split(' ')[2] || ''
  let castlePrep =
    development &&
    ((['g', 'f'].includes(m.from[0]) && rights.includes(white ? 'K' : 'k')) ||
      (['b', 'c'].includes(m.from[0]) && rights.includes(white ? 'Q' : 'q')))
  if (!check && castlePrep && lines.length < 2) {
    let short = ['f', 'g'].includes(m.from[0])
    let clear = (short ? ['f', 'g'] : ['b', 'c', 'd']).every((file) => !a[file + home])
    lines.push(
      clear
        ? 'The squares between the king and the ' + (short ? 'h' : 'a') + '-rook are now clear.'
        : 'This also helps prepare ' + (short ? 'kingside' : 'queenside') + ' castling.',
    )
  } else if (!check && opened.length && lines.length < 2) {
    let z = opened.sort(byValue).find((z) => a[z].type === 'b') || opened[0]
    let newHits = reach(a, z)
      .filter((t) => !reach(b, z).includes(t) && a[t] && a[t].color !== m.color)
      .sort(byValue)
    lines.push(
      'Vacating ' +
        m.from +
        ' opens a line for ' +
        name(z) +
        (newHits.length ? ' toward ' + name(newHits[0]) : '') +
        '.',
    )
  }
  if (!lines.length && middle.length)
    lines.push(
      'From ' +
        to +
        ', the ' +
        unit +
        ' now covers ' +
        middle.join(' and ') +
        ', increasing ' +
        side +
        '’s control of the center.',
    )
  if (!lines.length && m.piece === 'p') {
    let adjacent = Object.keys(a).filter(
      (z) =>
        a[z].color !== m.color &&
        a[z].type === 'p' &&
        Math.abs(files.indexOf(z[0]) - files.indexOf(to[0])) <= 1 &&
        (white ? z[1] > to[1] : z[1] < to[1]),
    )
    lines.push(
      !adjacent
        ? 'The passed pawn advances to ' +
            to +
            '. No opposing pawn lies ahead on its own or an adjacent file.'
        : side + ' pushes the ' + to[0] + '-pawn to control ' + now.join(' and ') + '.',
    )
  }
  if (!lines.length && m.piece === 'r') {
    let pawns = Object.keys(a).filter((z) => z[0] === to[0] && a[z].type === 'p')
    if (!pawns.some((z) => a[z].color === m.color))
      lines.push(
        'The rook takes up the ' +
          (pawns.length ? 'half-open' : 'open') +
          ' ' +
          to[0] +
          '-file. No friendly pawn blocks it.',
      )
  }
  if (!lines.length) {
    let fresh = now
      .filter((z) => !from.includes(z) && !a[z])
      .sort(
        (z, t) =>
          Math.abs(files.indexOf(z[0]) - 3.5) +
          Math.abs(z[1] - 4.5) -
          Math.abs(files.indexOf(t[0]) - 3.5) -
          Math.abs(t[1] - 4.5),
      )
    let friendly = now
      .filter((z) => a[z] && a[z].color === m.color && a[z].type !== 'k')
      .sort(byValue)
    lines.push(
      side +
        ' shifts the ' +
        unit +
        ' to ' +
        to +
        (friendly.length
          ? ', supporting ' + name(friendly[0])
          : fresh.length
            ? ', bringing ' + fresh.slice(0, 2).join(' and ') + ' under its control'
            : ' to reposition it') +
        '.',
    )
  }
  return lines.slice(0, 2).join(' ')
}
function lesson(m, prev, g, before, after, reveal = false) {
  let own = viewSide === m.color,
    who = own ? 'You' : viewSide ? 'Your opponent' : m.color === 'w' ? 'White' : 'Black',
    other = own ? 'your opponent' : viewSide ? 'you' : m.color === 'w' ? 'Black' : 'White'
  let to = m.to,
    unit = word[m.promotion || m.piece],
    a = diagram(m.after)
  let targets = reach(a, to),
    hits = targets
      .filter((z) => a[z] && a[z].color !== m.color && a[z].type !== 'k')
      .sort((x, y) => value[a[y].type] - value[a[x].type])
  let name = (z) => 'the ' + word[a[z].type] + ' on ' + z,
    check = m.san.endsWith('+'),
    mate = m.san.endsWith('#')
  let c = new Chess(m.after),
    reply,
    next,
    only = check && c.moves().length === 1
  try {
    if (after?.best) reply = c.move(after.best)
    if (reply && after.pv?.[1]) next = c.move(after.pv[1])
  } catch {}
  let threat = Object.keys(a).find(
    (z) =>
      a[z].color === m.color &&
      reach(a, z).some((k) => a[k]?.type === 'k' && a[k].color !== m.color),
  )
  let bad = g?.rank >= 7
  if (mate)
    return (
      'Checkmate! ' +
      (threat ? 'The ' + word[a[threat].type] + ' on ' + threat : 'That move') +
      ' gives check. The king has nowhere safe to go, and there’s no way to block the check or take the checking piece.'
    )
  if (!reply && new Chess(m.after).isStalemate?.())
    return 'This is stalemate. The other king isn’t in check, but its side has no legal move. That makes the game a draw.'
  if (!reveal && reply?.san.endsWith('#'))
    return 'This leaves the king open to checkmate in one. Look at the squares around it. Which escape route could you keep open?'
  if (!reveal && next?.san.endsWith('#') && after?.mate != null)
    return 'Look beyond the material. This move sets up checkmate on the next turn, even against the strongest defense.'
  if (!reveal && bad) {
    let forcedMate = before?.mate != null && before.cp * (m.color === 'w' ? 1 : -1) > 0
    if (forcedMate)
      return 'There was a forced mate here. Before taking material, look for checks that leave the king with the fewest escape squares.'
    if (reply?.captured) {
      let square = reply.flags?.includes('e') ? reply.to[0] + reply.from[1] : reply.to
      let lost =
        reply.to === to
          ? 'the ' + unit + ' you just moved'
          : 'the ' + word[reply.captured] + ' on ' + square
      return (
        (own && reply.to === to
          ? 'Watch ' + lost + '.'
          : 'Look at the ' + word[reply.captured] + ' on ' + square + '.') +
        ' It can be taken now. Count the attackers and defenders, then see who would come out ahead after the trades.'
      )
    }
    if (reply?.san.endsWith('+'))
      return (
        'There’s a check available against ' +
        (own ? 'your king' : 'the ' + (m.color === 'w' ? 'white' : 'black') + ' king') +
        '. Before carrying out a plan, see whether that check lets the opponent take control.'
      )
    if (before?.pv?.length) {
      try {
        let choice = new Chess(m.before).move(before.best)
        if (choice?.san.includes('+'))
          return 'There was a chance to play with check. A forcing move can buy time because the other player has to deal with the threat first.'
        if (choice?.captured)
          return 'A favorable capture may be available. Before moving on, compare what each side would have left after the exchange.'
        if (
          choice &&
          'bn'.includes(choice.piece) &&
          choice.from[1] === (m.color === 'w' ? '1' : '8')
        )
          return 'Think about which pieces are still on the back rank. Can you bring one into play and put pressure on the center at the same time?'
      } catch {}
    }
    return (
      moveIdea(m, prev).split('. ')[0].replace(/\.$/, '') +
      '. Now look at what the opponent can do with the next turn. Is there a more urgent threat to address?'
    )
  }
  if (!reveal && g?.rank === 0)
    return (
      'There’s a sacrifice here. Imagine the opponent takes the ' +
      unit +
      ' on ' +
      to +
      '. Which checks or threats would that make possible?'
    )
  if (reveal && next?.san.endsWith('#') && after?.mate != null)
    return (
      (reply.captured && reply.to === to
        ? 'Look past the sacrifice! After ' + reply.san + ' takes the ' + unit + ', '
        : 'Even after ' + reply.san + ', ') +
      next.san +
      ' is checkmate.'
    )
  if (check && threat && threat !== to)
    return (
      'See the ' +
      word[a[threat].type] +
      ' on ' +
      threat +
      '? Moving the ' +
      word[m.piece] +
      ' out of its way gives check. That’s called a discovered check.' +
      (only && reply ? ' Only ' + reply.san + ' works.' : '')
    )
  if (check && hits.length && value[a[hits[0]].type] >= 3)
    return (
      'That’s a fork! The ' +
      unit +
      ' checks the king and attacks ' +
      name(hits[0]) +
      '. The check has to be dealt with first.'
    )
  if (only && !reveal)
    return 'This check leaves just one legal reply. Can you find it? Then think about what the checking side could do next.'
  if (only && reply)
    return (
      'This check gives ' +
      other +
      ' just one legal reply, ' +
      reply.san +
      '. That makes it a good moment to calculate one move further.'
    )
  if (g?.rank === 6)
    return m.captured
      ? 'Taking the ' + word[m.captured] + ' on ' + to + ' is the only way out of check.'
      : 'There’s only one legal move here. ' +
          moveIdea(m, prev).split('. ')[0].replace(/\.$/, '') +
          '.'
  if (/^O-O/.test(m.san))
    return (
      'Castling does two jobs at once. The king moves away from the center and the rook comes to ' +
      (to[0] === 'g' ? 'f' : 'd') +
      to[1] +
      ', closer to the action.' +
      (check ? ' It even gives check!' : '')
    )
  if (m.promotion)
    return (
      'That pawn made it all the way! It becomes a ' +
      word[m.promotion] +
      ' on ' +
      to +
      (check ? ' and immediately gives check.' : '.')
    )
  if (m.flags?.includes('e'))
    return 'That’s en passant. The opposing pawn just moved two squares, so it can be taken as if it had moved only one. This chance lasts just one turn.'
  if (check)
    return (
      (m.captured
        ? 'The ' + unit + ' takes the ' + word[m.captured] + ' with check. '
        : 'Check! ') +
      'Look for three ways to respond. Can the king move, can the checking piece be taken, or can the check be blocked?'
    )
  if (hits.length >= 2 && value[a[hits[1]].type] >= 3)
    return (
      'One move, two targets. The ' +
      unit +
      ' attacks ' +
      name(hits[0]) +
      ' and ' +
      name(hits[1]) +
      '. Can both be saved?'
    )
  if (hits.length && value[a[hits[0]].type] >= 3)
    return (
      (m.captured
        ? 'The ' + unit + ' takes the ' + word[m.captured] + ' and immediately attacks '
        : 'Notice how the ' + unit + ' on ' + to + ' attacks ') +
      name(hits[0]) +
      '. Look for a reply that saves it while creating a threat.'
    )
  if (m.captured) {
    if (prev?.captured && prev.to === to)
      return (
        'That’s a recapture. ' +
        who +
        ' take' +
        (own ? '' : 's') +
        ' back on ' +
        to +
        '. When you calculate a trade, count what each side has lost after the last capture.'
      )
    if (reply?.captured && reply.to === to)
      return (
        'The ' +
        unit +
        ' takes the ' +
        word[m.captured] +
        ', but it can be taken right back. Try playing out the trade before judging it.'
      )
    return (
      'The ' +
      unit +
      ' takes the ' +
      word[m.captured] +
      ' on ' +
      to +
      '. Before moving on, check whether anything can take it back.'
    )
  }
  if (m.color === 'b' && m.before.split(' ')[5] === '1') {
    if (prev?.san === 'e4' && m.san === 'e5')
      return 'White took space in the center, so Black matches it. Notice how the pawn on e5 guards d4. White will need a plan to put a second pawn there.'
    if (prev?.san === 'e4' && m.san === 'c5')
      return 'Why play on the side? The c5 pawn controls d4. If White pushes a pawn there, Black can trade a flank pawn for a central one.'
    if (prev?.san === 'd4' && m.san === 'd5')
      return 'The two pawns block each other. Can you find a way to challenge the pawn on d5 from the side?'
    if (prev?.san === 'd4' && m.san === 'Nf6')
      return 'Black brings a knight into play and guards e4. That makes it harder for White to build a big pawn center with e4 and d4.'
    if (prev?.san === 'e4' && ['e6', 'c6'].includes(m.san))
      return (
        'Watch d5. Black’s pawn on ' +
        to +
        ' supports a future push to d5, where it would challenge White’s e4 pawn.'
      )
  }
  if (
    m.piece === 'p' &&
    ['e4', 'd4', 'e5', 'd5'].includes(to) &&
    Math.abs(+to[1] - m.from[1]) === 2
  ) {
    let bishop = (to[0] === 'e' ? 'f' : 'c') + m.from[1].replace('2', '1').replace('7', '8')
    return (
      'This pawn claims space in the center and controls ' +
      targets.join(' and ') +
      '.' +
      (a[bishop]?.type === 'b' && a[bishop].color === m.color
        ? ' See the bishop on ' + bishop + '? It now has a way out.'
        : '')
    )
  }
  if (
    'bn'.includes(m.piece) &&
    m.from[1] === (m.color === 'w' ? '1' : '8') &&
    to[1] !== m.from[1]
  ) {
    let center = targets.filter((z) => ['d4', 'd5', 'e4', 'e5'].includes(z))
    return (
      'Getting the ' +
      unit +
      ' off the back rank is called development. ' +
      (hits.length
        ? 'Here it also attacks ' + name(hits[0]) + ', so ' + other + ' may need to defend it.'
        : center.length
          ? 'From ' + to + ', it already helps control ' + center.join(' and ') + '.'
          : 'Now look for another piece that hasn’t joined the game yet.')
    )
  }
  let base = moveIdea(m, prev)
    .replace('Vacating ', 'Leaving ')
    .replace('adds protection to', 'helps defend')
    .replace(
      'increasing ' + (m.color === 'w' ? 'White' : 'Black') + '’s control of the center',
      'helping in the fight for the center',
    )
  if (own)
    base = base.replace(
      /^(White|Black) (shifts|steps|blocks|pushes|takes|develops) /,
      (_, side, v) => 'You ' + (v === 'pushes' ? 'push' : v.slice(0, -1)) + ' ',
    )
  return base
}
let explanationKey = ''
