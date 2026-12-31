// Each base ends with the learner's move. Each branch starts with an opponent reply.
// Continuations alternate sides and end with the learner. All notation is validated in tests.
const repertoire = [
  [
    'w',
    'Italian Game',
    'e4 e5 Nf3 Nc6 Bc4',
    {
      label: 'Attack early',
      text: 'Bring your bishop out early and aim it at the pawn only the king protects. This opening is great for quick attacks.',
      ray: 'c4f7',
    },
    ['Bc5', 'Giuoco Piano', ['Quiet center', 'd3 Nf6 O-O'], ['Central break', 'c3 Nf6 d4']],
    [
      'Nf6',
      'Two Knights Defense',
      ['Steady development', 'd3 Bc5 O-O'],
      ['Double attack', 'Ng5 d5 exd5'],
    ],
  ],
  [
    'w',
    'London System',
    'd4 d5 Nf3 Nf6 Bf4',
    {
      label: 'Build a strong center',
      text: 'Bring your bishop out before your pawns block it. Then use your pawns to protect the middle.',
    },
    ['e6', 'Solid setup', ['Pawn triangle', 'e3 c5 c3'], ['Active bishop', 'e3 Bd6 Bg3']],
    [
      'c5',
      'Early pressure',
      ['Hold the center', 'c3 Nc6 e3'],
      ['Recover with a pawn', 'e3 cxd4 exd4'],
    ],
  ],
  [
    'w',
    'Queen’s Gambit',
    'd4 d5 c4',
    {
      label: 'Make room in the middle',
      text: 'Offer a pawn to draw a black pawn away from the middle. That gives your other pieces more room.',
      ray: 'c4d5',
    },
    ['e6', 'Declined', ['Develop with a pin', 'Nc3 Nf6 Bg5'], ['Exchange', 'cxd5 exd5 Nc3']],
    ['dxc4', 'Accepted', ['Recover the pawn', 'Nf3 Nf6 e3 e6 Bxc4'], ['Broad center', 'e4 e5 Nf3']],
  ],
  [
    'w',
    'Ruy Lopez',
    'e4 e5 Nf3 Nc6 Bb5',
    {
      label: 'Attack the defender',
      text: 'Your bishop attacks the knight that protects Black’s center pawn. You can keep up the pressure while you get your king safe.',
      ray: 'b5c6',
    },
    ['a6', 'Morphy Defense', ['Keep the bishop', 'Ba4 Nf6 O-O'], ['Exchange', 'Bxc6 dxc6 O-O']],
    [
      'Nf6',
      'Berlin Defense',
      ['Protect the center', 'd3 Bc5 O-O'],
      ['Open the center', 'O-O Nxe4 d4'],
    ],
  ],
  [
    'b',
    'Caro-Kann Defense',
    'e4 c6 d4 d5',
    {
      label: 'Start with a solid defense',
      text: 'One pawn supports the other in the middle, and your bishop still has a way out.',
      ray: 'c6d5',
    },
    ['e5', 'Advance', ['Bishop first', 'Bf5 Nf3 e6'], ['Immediate counterplay', 'c5 dxc5 e6']],
    [
      'exd5',
      'Exchange',
      ['Natural development', 'cxd5 Bd3 Nc6'],
      ['Panov structure', 'cxd5 c4 Nf6'],
    ],
  ],
  [
    'b',
    'French Defense',
    'e4 e6 d4 d5',
    {
      label: 'Fight back in the center',
      text: 'Let White take some space, then use your pawns to attack the center.',
      ray: 'd5e4',
    },
    ['e5', 'Advance', ['Hit the base', 'c5 c3 Nc6'], ['Queen pressure', 'c5 c3 Qb6']],
    ['Nc3', 'Main line', ['Classical', 'Nf6 e5 Nfd7'], ['Winawer', 'Bb4 e5 c5']],
  ],
  [
    'b',
    'Sicilian Defense',
    'e4 c5',
    {
      label: 'Set up a counterattack',
      text: 'Use a side pawn to challenge White’s control of the middle. Trading it can open a path for your rook.',
      ray: 'c5d4',
    },
    [
      'Nf3',
      'Open Sicilian setups',
      ['Guard the center', 'd6 d4 cxd4 Nxd4 Nf6'],
      ['Develop first', 'Nc6 d4 cxd4 Nxd4 g6'],
    ],
    ['c3', 'Alapin', ['Immediate challenge', 'd5 exd5 Qxd5'], ['Knight pressure', 'Nf6 e5 Nd5']],
  ],
  [
    'b',
    'Queen’s Gambit Declined',
    'd4 d5 c4 e6',
    {
      label: 'Hold your ground',
      text: 'Protect your center pawn with another pawn. If White takes it, you can take back.',
      ray: 'e6d5',
    },
    [
      'Nc3',
      'Pressure in the center',
      ['Break the pin', 'Nf6 Bg5 Be7'],
      ['Exchange structure', 'Nf6 cxd5 exd5'],
    ],
    [
      'Nf3',
      'Flexible development',
      ['Solid setup', 'Nf6 Nc3 Be7'],
      ['Tarrasch setup', 'c5 cxd5 exd5'],
    ],
  ],
].map(([side, title, base, plan, ...branches]) => {
  const c = new Chess()
  for (const token of base.split(' ')) c.move(token)
  return { side, title, base, plan, branches, fen: c.fen() }
})

let studying = false,
  lessonTimer,
  lessonSide = 'w',
  course = null
let stageName = 'catalog',
  assisted = false,
  reveal = false,
  lessonMessage = ''
const lessonKey = 'chess-analysis:openings:1'
let mastered = new Set()
try {
  mastered = new Set(JSON.parse(localStorage.getItem(lessonKey) || '[]'))
} catch {}
function saveMastery() {
  try {
    localStorage.setItem(lessonKey, JSON.stringify([...mastered]))
  } catch {
    lessonMessage = 'Progress is available for this session only.'
  }
}
function lineKey(o, b, l) {
  return [o.base, b[0], l[1]].join(' ')
}
function lessonExpected() {
  return studying &&
    (stageName === 'play' || stageName === 'quiz') &&
    moves[at]?.color === lessonSide
    ? moves[at]
    : null
}
function resetStudy() {
  clearTimeout(lessonTimer)
  wrongStudy = null
  endFlight()
  clearMarks()
  dismissPromotion()
  drag = null
  selected = ''
  targets = []
  reveal = false
  lessonMessage = ''
}
function setLessonBoard(san = '', ply) {
  resetStudy()
  const c = new Chess()
  moves = san ? san.split(' ').map((token) => c.move(token)) : []
  positions = [initialFen, ...moves.map((m) => m.after)]
  at = ply ?? moves.length
  board(true)
}
function libraryView(side = lessonSide) {
  chapters = []
  lessonSide = side
  flip = side === 'b'
  stageName = 'catalog'
  course = null
  setLessonBoard()
  lessonPanel()
}
// Each chapter is a walkthrough, a playable line, then shuffled recall.
let chapter = 0,
  chapters = [],
  deck = [],
  totalCards = 0,
  wrongStudy = null
function shuffled(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
const bookChoices = new Map()
for (const o of repertoire)
  for (const b of o.branches)
    for (const l of b.slice(2)) {
      const c = new Chess()
      for (const san of lineKey(o, b, l).split(' ')) {
        const m = c.move(san)
        if (!bookChoices.has(m.before)) bookChoices.set(m.before, new Set())
        bookChoices.get(m.before).add(m.lan)
      }
    }
function beginOpening(o) {
  course = o
  const branches = shuffled(o.branches).map((b) =>
    shuffled(b.slice(2))
      .map((l) => ({
        name: b[1] + ' · ' + l[0],
        san: lineKey(o, b, l),
        start: o.base.split(' ').length,
        learned: mastered.has(lineKey(o, b, l)),
      }))
      .sort((a, b) => Number(a.learned) - Number(b.learned)),
  )
  chapters = [
    { name: 'Setup', san: o.base, start: 0 },
    ...branches[0]
      .flatMap((_, i) => branches.map((lines) => lines[i]))
      .sort((a, b) => Number(a.learned) - Number(b.learned)),
  ]
  chapter = 0
  stageName = 'overview'
  setLessonBoard(course.base)
  lessonPanel()
  if (matchMedia('(max-width:820px)').matches) by('board').scrollIntoView({ block: 'start' })
}
function planArrow() {
  const ray =
    stageName === 'overview'
      ? course.plan.ray
      : at > chapters[chapter].start
        ? openingIdea(moves[at - 1]).ray
        : null
  return ray ? { from: ray.slice(0, 2), to: ray.slice(2) } : null
}
function walkthrough() {
  totalCards = 0
  stageName = 'preview'
  const part = chapters[chapter]
  setLessonBoard(part.san, part.start)
  studyStep(1)
}
function animateStudy(m, dropped = false, back = false) {
  const animate = !dropped && !matchMedia('(prefers-reduced-motion: reduce)').matches
  if (animate) slide(m, back)
  moveSound(m, null, back, animate)
}
function studyStep(direction) {
  if (stageName === 'overview') return direction === 1 ? walkthrough() : undefined
  if (stageName !== 'preview') return
  if (direction === 1 && at === moves.length) return playChapter()
  if (direction === -1 && at === chapters[chapter].start) {
    if (!chapter) {
      stageName = 'overview'
      setLessonBoard(course.base)
      lessonPanel()
    }
    return
  }
  const m = moves[direction === 1 ? at : at - 1]
  resetStudy()
  at += direction
  board(true)
  animateStudy(m, false, direction < 0)
  lessonPanel()
}
// Describe the position after each move. A ray shows the idea, not the next answer.
function openingIdea(m) {
  const b = diagram(m.after)
  const pieceAt = (s) => b[s]?.type
  const side = m.color === 'w' ? 'White' : 'Black'
  const note = (text, ray = m.lan) => ({ text, ray })
  switch (m.lan) {
    case 'e2e4':
      if (pieceAt('d4'))
        return note(
          'White now has two pawns side by side in the middle. They give the other pieces room to move.',
        )
      return note(
        'Moving this pawn opens a path for the bishop. Now it can come out and help attack.',
        'f1c4',
      )
    case 'e7e5':
      return note('Black takes space in the middle and opens a path for the bishop.', 'f8c5')
    case 'g1f3':
      if (pieceAt('e5') === 'p' && b.e5.color === 'b')
        return note(
          'The knight comes out and attacks the center pawn. Black has to decide how to protect it.',
          'f3e5',
        )
      return note(
        pieceAt('d4')
          ? 'The knight helps protect the middle pawn.'
          : 'The knight guards the spot where White wants to push a pawn.',
        'f3d4',
      )
    case 'b8c6':
      if (b.e5?.color === 'b')
        return note('The knight protects the pawn that White just attacked.', 'c6e5')
      return note(
        pieceAt('d4')
          ? 'The knight adds another attack on the center pawn.'
          : 'The knight makes it harder for White to take over the middle.',
        'c6d4',
      )
    case 'f1c4':
      if (m.captured)
        return note('White wins back the pawn and brings the bishop into play at the same time.')
      return note('The bishop aims at a weak pawn. Only the black king protects it.', 'c4f7')
    case 'f8c5':
      return note(
        'Black’s bishop aims at the pawn beside the white king. Only the king protects it.',
        'c5f2',
      )
    case 'd2d3':
      return note('This pawn protects its neighbor so the other pieces can move freely.', 'd3e4')
    case 'g8f6':
      if (b.e4?.color === 'w')
        return note('Black brings out a knight and attacks White’s center pawn.', 'f6e4')
      return note(
        b.d5?.color === 'b'
          ? 'The knight helps defend the center pawn.'
          : 'The knight guards a key square in the middle.',
        'f6d5',
      )
    case 'e1g1':
      return note(
        'This is castling. The king moves behind its pawns and the rook comes closer to the center.',
        'h1f1',
      )
    case 'c2c3':
      return note(
        pieceAt('d4')
          ? 'The pawn guards its neighbor from the side.'
          : 'This pawn will protect the next pawn that White pushes into the middle.',
        'c3d4',
      )
    case 'd2d4':
      if (pieceAt('c5') === 'b')
        return note('White takes space and attacks the bishop at the same time.', 'd4c5')
      if (b.c5?.color === 'b')
        return note('White pushes into the middle and invites a pawn trade.', 'd4c5')
      if (b.e5?.color === 'b')
        return note('White attacks the center pawn to open up the game.', 'd4e5')
      return note('This pawn takes space in the middle and clears a path for the bishop.', 'c1f4')
    case 'f3g5':
      return note(
        'The knight joins the bishop in attacking the same weak pawn. The king is its only defender.',
        'g5f7',
      )
    case 'd7d5':
      if (pieceAt('g5') === 'n')
        return note(
          'Black puts a pawn in the bishop’s way. Now the bishop can’t help the knight attack.',
          'c4d5',
        )
      if (pieceAt('e4'))
        return note('Black attacks White’s center pawn before White can settle in.', 'd5e4')
      return note('Black blocks White’s pawn and claims an equal share of the middle.')
    case 'e4d5':
      return note('White trades pawns and makes room in the center.')
    case 'c1f4':
      return note(
        'The bishop comes out early. Now White can build a wall of pawns without trapping it.',
      )
    case 'e7e6':
      if (pieceAt('c5') === 'p' && b.c5.color === 'w')
        return note('The pawn moves aside so the bishop can take back the pawn.', 'f8c5')
      if (b.d5?.color === 'b')
        return note(
          'This pawn backs up the other center pawn. If White takes it, Black can take back.',
          'e6d5',
        )
      return note('The pawn opens a path for Black’s bishop.', 'f8c5')
    case 'e2e3':
      if (b.c4?.color === 'b')
        return note('White clears the way for the bishop to win back the pawn.', 'f1c4')
      return note('The pawn protects the middle and gives the bishop room to come out.', 'e3d4')
    case 'c7c5':
      return note(
        pieceAt('d4')
          ? 'Black attacks the center pawn from the side.'
          : 'Black uses a side pawn to make it harder for White to put a second pawn in the center.',
        'c5d4',
      )
    case 'f8d6':
      return note('Black offers to trade bishops. White can trade or move away.', 'd6f4')
    case 'f4g3':
      return note('The bishop steps back. If Black takes it now, White can take back with a pawn.')
    case 'c5d4':
      return note(
        'Black trades a side pawn for a center pawn. This can open a path for a rook later.',
      )
    case 'e3d4':
      return note('White takes back with a pawn so the knight can stay where it is.')
    case 'c2c4':
      return note(
        'White attacks the center pawn from the side. If Black takes, White gets more room in the middle.',
        'c4d5',
      )
    case 'b1c3':
      return pieceAt('e4')
        ? note('The knight defends the pawn under attack.', 'c3e4')
        : note('The knight adds pressure to Black’s center pawn.', 'c3d5')
    case 'c1g5':
      return note(
        'The bishop attacks the knight. If the knight moves, the queen behind it is in danger.',
        'g5f6',
      )
    case 'c4d5':
      return note('White trades a side pawn for Black’s center pawn.')
    case 'e6d5':
      return note(
        'Black takes back and keeps a pawn in the middle. The bishop now has a path out.',
        'c8f5',
      )
    case 'd5c4':
      return note('Black takes the offered pawn. That leaves more room for White in the center.')
    case 'f1b5':
      return note('The bishop attacks the knight that protects Black’s center pawn.', 'b5c6')
    case 'a7a6':
      return note('The pawn attacks the bishop. White can move back or take the knight.', 'a6b5')
    case 'b5a4':
      return note('The bishop backs away but still attacks the knight.', 'a4c6')
    case 'b5c6':
      return note('White trades the bishop for the knight that was defending the center.')
    case 'd7c6':
      return note('Black wins back the bishop. Two black pawns are now lined up behind each other.')
    case 'f6e4':
      return note('The knight takes a pawn, but White can use the time to open the center.')
    case 'c7c6':
      return note(
        'This pawn prepares to support another pawn when it moves into the middle.',
        'c6d5',
      )
    case 'e4e5':
      return pieceAt('f6') === 'n'
        ? note('White gains space and chases the knight away.', 'e5f6')
        : note('White pushes past the other pawn and leaves Black less room to move.')
    case 'c8f5':
      return note('Black brings the bishop out before the next pawn move can block it.')
    case 'c6c5':
      return note('Black attacks the pawn that holds White’s center together.', 'c5d4')
    case 'd4c5':
      return note('White takes the pawn but leaves the other center pawn with less protection.')
    case 'c6d5':
      return note('Black takes back and keeps a pawn in the middle.')
    case 'f1d3':
      return note(
        'The bishop points toward the pawn near the corner, where Black may put the king.',
        'd3h7',
      )
    case 'd8b6':
      return note(
        'The queen attacks the pawn in front of White’s knight and puts pressure on the center.',
        'b6b2',
      )
    case 'f6d7':
      return note('The knight retreats to safety and can help a side pawn move forward.', 'd7c5')
    case 'f8b4':
      return note(
        'The bishop traps the knight in front of its king. Moving the knight would expose the king.',
        'b4c3',
      )
    case 'd7d6':
      return note(
        'Black guards the square in front of White’s center pawn so it’s harder to push.',
        'd6e5',
      )
    case 'f3d4':
      return note('White takes back with a knight. From the middle it can jump in many directions.')
    case 'g7g6':
      return note('Black makes room for the bishop next to the rook.', 'f8g7')
    case 'd8d5':
      return note(
        'The queen wins back the pawn. White’s own pawn blocks the knight that could chase the queen away.',
      )
    case 'f6d5':
      return note('The knight escapes the pawn and takes a strong spot in the center.')
    case 'f8e7':
      return note(
        pieceAt('g5') === 'b'
          ? 'The bishop steps between the knight and the queen. Now the knight can move freely.'
          : 'The bishop moves out of the way so Black can castle.',
      )
    default:
      return note(side + ' brings the ' + word[m.piece] + ' into play.')
  }
}

function playChapter() {
  totalCards = 0
  stageName = 'play'
  const part = chapters[chapter]
  setLessonBoard(part.san, part.start)
  playTurn()
}
function playTurn() {
  if (at === moves.length) {
    const start = chapters[chapter].start
    deck = shuffled(moves.flatMap((m, i) => (i >= start && m.color === lessonSide ? [i] : [])))
    if (deck.length > 2 && deck[0] === at - 1) deck.push(deck.shift())
    totalCards = deck.length
    return pauseStudy('Now try it from memory', nextPosition, 950)
  }
  lessonPanel()
  if (!lessonExpected()) lessonTimer = setTimeout(() => advanceStudy(), 640)
}
function pauseStudy(message, next, ms) {
  stageName = 'pause'
  lessonMessage = message
  lessonPanel()
  lessonTimer = setTimeout(next, ms)
}
function nextPosition() {
  resetStudy()
  if (!deck.length) {
    const part = chapters[chapter]
    if (chapter > 0) {
      mastered.add(part.san)
      saveMastery()
    }
    if (chapter === chapters.length - 1) {
      stageName = 'finished'
      lessonPanel()
      return
    }
    chapter++
    return walkthrough()
  }
  assisted = false
  stageName = 'quiz'
  at = deck[0]
  board(true)
  lessonPanel()
}
function advanceStudy(dropped = false) {
  const m = moves[at]
  const quiz = stageName === 'quiz'
  resetStudy()
  at++
  // A single recall question ends here, even when more moves follow.
  if (quiz) stageName = 'pause'
  board(true)
  animateStudy(m, dropped)
  if (!quiz) return playTurn()
  const card = deck.shift()
  if (assisted) deck.push(card)
  pauseStudy(
    assisted
      ? 'Nice. Try that one again without help.'
      : deck.length
        ? 'Correct ✓'
        : chapter
          ? 'Variation complete ✓'
          : 'Setup learned ✓',
    nextPosition,
    assisted ? 1350 : 900,
  )
}
function tryStudy(m, dropped) {
  const expected = lessonExpected()
  if (!expected) return
  if (expected.lan === m.lan) return advanceStudy(dropped)
  const phase = stageName
  assisted = true
  resetStudy()
  stageName = 'retry'
  wrongStudy = m
  const alternative = bookChoices.get(m.before)?.has(m.lan)
  lessonMessage = alternative
    ? 'That’s a solid move in another line. Try the move we just practiced.'
    : 'That takes us out of this line. Give it another try.'
  board(true)
  animateStudy(m, dropped)
  lessonPanel()
  lessonTimer = setTimeout(() => {
    resetStudy()
    stageName = phase
    board(true)
    animateStudy(m, false, true)
    lessonPanel()
  }, 2050)
}
function studyCoach(title, body) {
  return (
    '<div class="planCoach">' +
    by('coach').querySelector('.mascot').outerHTML +
    '<div aria-live="polite"><strong>' +
    esc(title) +
    '</strong><p>' +
    esc(body) +
    '</p></div></div>'
  )
}

function lessonPanel() {
  const panel = by('study')
  const choices = []
  function button(label, fn, style = 'studyLink', detail = '') {
    const i = choices.push(fn) - 1
    return (
      '<button type="button" class="' +
      style +
      '" data-study="' +
      i +
      '">' +
      label +
      (detail ? '<small>' + detail + '</small>' : '') +
      '</button>'
    )
  }
  const sideName = lessonSide === 'w' ? 'White' : 'Black'
  let html = ''
  if (stageName === 'catalog') {
    html =
      '<div class="studyKicker">Opening practice</div><h2>Choose an opening</h2><p>Choose an opening and step through the moves with ← and →.</p><div class="studyTabs">' +
      ['w', 'b']
        .map((s) =>
          button(
            '<i class="' + s + '"></i>' + (s === 'w' ? 'White' : 'Black'),
            () => libraryView(s),
            s === lessonSide ? 'chosen' : '',
          ),
        )
        .join('') +
      '</div>'
    for (const o of repertoire.filter((o) => o.side === lessonSide)) {
      const count = o.branches.flatMap((b) =>
        b.slice(2).filter((l) => mastered.has(lineKey(o, b, l))),
      ).length
      html += button(
        '<span aria-hidden="true" class="mini">' +
          miniature(o.fen, o.side === 'b') +
          '</span>' +
          o.title +
          '<span>' +
          (count ? count + ' / 4' : '→') +
          '</span>',
        () => beginOpening(o),
        'studyRow openingCard',
        o.plan.label,
      )
    }
  } else {
    const part = chapters[chapter]
    const demo = stageName === 'preview'
    html =
      '<div class="studyTop">' +
      button('‹ Openings', () => libraryView()) +
      '<small>Playing ' +
      sideName +
      '</small></div><h2>' +
      course.title +
      '</h2>'
    if (stageName === 'overview') {
      html +=
        studyCoach(course.plan.label, course.plan.text) +
        button('Learn opening →', walkthrough, 'go') +
        '<small class="studyProgress">Use the arrow keys to step through the moves.</small>'
    } else if (stageName === 'finished') {
      html +=
        studyCoach(
          'Opening complete ✓',
          'You practiced all four lines. Come back later to see what you remember.',
        ) +
        button('Practice again', () => beginOpening(course), 'go') +
        button('Choose another opening', () => libraryView(), 'studyLink replaySetup')
      if (lessonMessage) html += '<p>' + esc(lessonMessage) + '</p>'
    } else {
      html +=
        '<div class="studyKicker">' +
        (chapter ? 'Variation ' + chapter + ' of ' + (chapters.length - 1) : 'Opening setup') +
        '</div>'
      if (chapter) html += '<h3>' + part.name + '</h3>'
      if (demo) {
        const finished = at === moves.length
        const m = at > part.start ? moves[at - 1] : null

        const title = m
          ? (m.color === 'w' ? 'White' : 'Black') +
            (/^O-O/.test(m.san) ? ' castles' : ' moves the ' + word[m.piece])
          : 'Starting position'
        html += studyCoach(
          title,
          m ? openingIdea(m).text : chapter ? 'Watch how the opponent responds.' : course.plan.text,
        )
        html +=
          '<div class="studyControls">' +
          button('← Back', () => studyStep(-1), 'outline') +
          button(finished ? 'Your turn →' : 'Next →', () => studyStep(1), 'go') +
          '</div>'
        html +=
          '<small class="studyProgress">Step ' +
          (at - part.start) +
          ' of ' +
          (moves.length - part.start) +
          ' · Use ← and →</small>'
      } else if (stageName === 'retry') {
        html += studyCoach('Try again', lessonMessage)
      } else if (stageName === 'pause') {
        html += '<h3 role="status">' + lessonMessage + '</h3>'
      } else {
        const next = lessonExpected()
        const quiz = stageName === 'quiz'
        if (quiz)
          html +=
            '<small>From memory · ' +
            (totalCards - deck.length + 1) +
            ' of ' +
            totalCards +
            '</small>'
        const title = next
          ? reveal
            ? 'Follow the arrow'
            : sideName + ' to move'
          : 'Opponent to move…'
        const cue = next ? openingIdea(next).text : ''
        html += studyCoach(
          title,
          next ? (quiz && !reveal ? 'Find the move you practiced.' : cue) : 'Watch the reply.',
        )
        if (next && !reveal)
          html += button(
            'Hint',
            () => {
              assisted = reveal = true
              paintArrows()
              lessonPanel()
            },
            'outline',
          )
        if (next) html += button('Watch again', walkthrough, 'studyLink replaySetup')
      }
    }
  }
  panel.innerHTML = html
  panel.onclick = (e) => {
    const b = e.target.closest('button[data-study]')
    if (b) choices[+b.dataset.study]()
  }
}
