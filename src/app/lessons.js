// Each base ends with the learner's move. Each branch starts with an opponent reply.
// Continuations alternate sides and end with the learner. All notation is validated in tests.
const repertoire = [
  [
    'w',
    'Italian Game',
    'e4 e5 Nf3 Nc6 Bc4',
    {
      ray: 'c4f7',
      label: 'Attack early',
      text: 'Great for an early attack. Your bishop comes out fast and aims at f7, a pawn only the king protects. You can castle soon, too.',
    },
    [
      'Move a center pawn to give your king’s bishop room.',
      'Attack e5 and get closer to castling.',
      'Point the bishop at f7, the pawn only the king defends.',
    ],
    [
      'Bc5',
      'Giuoco Piano',
      'Black’s bishop is aiming at f2 near your king.',
      [
        'Quiet center',
        'd3 Nf6 O-O',
        'Protect your middle pawn with another pawn. Then castle to keep your king safe.',
      ],
      [
        'Central break',
        'c3 Nf6 d4',
        'Get a pawn ready to support your next push. Then attack the bishop with your center pawn.',
      ],
    ],
    [
      'Nf6',
      'Two Knights Defense',
      'Black attacks e4 immediately.',
      [
        'Steady development',
        'd3 Bc5 O-O',
        'Protect your e-pawn with a pawn, then castle to safety.',
      ],
      [
        'Attack f7',
        'Ng5 d5 exd5',
        'Aim a second piece at f7. If a pawn blocks your bishop, take it with your pawn.',
      ],
    ],
  ],
  [
    'w',
    'London System',
    'd4 d5 Nf3 Nf6 Bf4',
    {
      label: 'Build a safe center',
      text: 'Good if you like a steady start. Bring your bishop out early so your own pawns won’t block it. Then use your pawns to protect the middle.',
    },
    [
      'Claim space and control e5.',
      'Bring a knight out to guard your middle pawn.',
      'Get your queen’s bishop out before your pawns block it.',
    ],
    [
      'e6',
      'Solid setup',
      'Black frees the dark-square bishop.',
      [
        'Pawn triangle',
        'e3 c5 c3',
        'Build a triangle of pawns to hold the middle. Start with the pawn in front of your king.',
      ],
      [
        'Active bishop',
        'e3 Bd6 Bg3',
        'Make room for your second bishop. Then move the first one back to avoid a trade.',
      ],
    ],
    [
      'c5',
      'Early pressure',
      'Black’s pawn attacks your center.',
      [
        'Hold the center',
        'c3 Nc6 e3',
        'Use your c-pawn to protect the middle. Then free your other bishop.',
      ],
      [
        'Recover with a pawn',
        'e3 cxd4 exd4',
        'Prepare to recapture with the e-pawn so your knight stays on f3.',
      ],
    ],
  ],
  [
    'w',
    'Queen’s Gambit',
    'd4 d5 c4',
    {
      label: 'Make room in the middle',
      text: 'Offer a pawn to pull Black away from the center. That gives your other pawns room to move and helps your pieces get out.',
    },
    ['Occupy d4 and control e5.', 'Offer the c-pawn to draw Black’s d-pawn away from the center.'],
    [
      'e6',
      'Declined',
      'Black reinforces d5 and blocks the c8 bishop.',
      [
        'Develop with a pin',
        'Nc3 Nf6 Bg5',
        'Increase pressure on d5, then pin the f6 knight to the queen.',
      ],
      [
        'Exchange',
        'cxd5 exd5 Nc3',
        'Trade pawns in the middle, then attack the new pawn with a knight.',
      ],
    ],
    [
      'dxc4',
      'Accepted',
      'Black takes the offered pawn, leaving d5 open.',
      [
        'Recover the pawn',
        'Nf3 Nf6 e3 e6 Bxc4',
        'Bring out your king’s knight. Make room for the bishop so it can win your pawn back.',
      ],
      [
        'Broad center',
        'e4 e5 Nf3',
        'Put a second pawn in the middle. Then bring out a knight to attack Black’s pawn.',
      ],
    ],
  ],
  [
    'w',
    'Ruy Lopez',
    'e4 e5 Nf3 Nc6 Bb5',
    {
      ray: 'b5c6',
      label: 'Put pressure on the knight',
      text: 'Good for a patient attack. Your bishop targets the knight guarding Black’s middle pawn. You can keep the pressure on while you get your king safe.',
    },
    [
      'Open the center and the f1 bishop’s path.',
      'Bring out a knight to attack Black’s center pawn.',
      'Aim your bishop at the knight guarding Black’s center pawn.',
    ],
    [
      'a6',
      'Morphy Defense',
      'Black’s pawn attacks your bishop.',
      [
        'Keep the bishop',
        'Ba4 Nf6 O-O',
        'Move your bishop back so it still attacks the knight. Then castle.',
      ],
      [
        'Exchange',
        'Bxc6 dxc6 O-O',
        'Give up the bishop pair to double Black’s pawns. Castle instead of grabbing e5.',
      ],
    ],
    [
      'Nf6',
      'Berlin Defense',
      'Black counterattacks e4.',
      ['Support e4', 'd3 Bc5 O-O', 'Secure the center with d3 before castling.'],
      [
        'Open the center',
        'O-O Nxe4 d4',
        'Castle first. If the knight takes e4, attack e5 and open lines with d4.',
      ],
    ],
  ],
  [
    'b',
    'Caro-Kann Defense',
    'e4 c6 d4 d5',
    {
      label: 'Defend and develop',
      text: 'Good for a solid defense. The pawn on c6 helps you fight for the center while leaving a path for your bishop.',
    },
    [
      'Support a future d5 push while leaving the c8 bishop free.',
      'Challenge e4 with a pawn protected by c6.',
    ],
    [
      'e5',
      'Advance',
      'White gains space and closes the center.',
      [
        'Bishop first',
        'Bf5 Nf3 e6',
        'Bring out your bishop before you block it. Then protect your center with a pawn.',
      ],
      [
        'Immediate counterplay',
        'c5 dxc5 e6',
        'Attack the pawn on d4. After the trade, free your bishop so it can take the pawn back.',
      ],
    ],
    [
      'exd5',
      'Exchange',
      'White takes your center pawn.',
      [
        'Natural development',
        'cxd5 Bd3 Nc6',
        'Recapture toward the center and pressure d4 from c6.',
      ],
      [
        'Panov structure',
        'cxd5 c4 Nf6',
        'Take back with your c-pawn. Then bring out a knight to guard the pawn.',
      ],
    ],
  ],
  [
    'b',
    'French Defense',
    'e4 e6 d4 d5',
    {
      label: 'Push back in the center',
      text: 'Let White take some space, then attack the pawns holding it together. This is a good choice if you like defending first and attacking later.',
    },
    ['Prepare d5 and free the f8 bishop.', 'Challenge White’s e4 pawn with support from e6.'],
    [
      'e5',
      'Advance',
      'White pushes a pawn forward and blocks the middle.',
      ['Hit the base', 'c5 c3 Nc6', 'Target d4 with the c-pawn and add a knight to the attack.'],
      ['Queen pressure', 'c5 c3 Qb6', 'After c5, pressure both d4 and b2 with the queen.'],
    ],
    [
      'Nc3',
      'Main line',
      'White develops while defending e4.',
      [
        'Classical',
        'Nf6 e5 Nfd7',
        'Attack e4 again and retreat the attacked knight to d7, ready to support c5.',
      ],
      [
        'Winawer',
        'Bb4 e5 c5',
        'Use your bishop to trap the knight in front of its king. Then attack the pawn on d4.',
      ],
    ],
  ],
  [
    'b',
    'Sicilian Defense',
    'e4 c5',
    {
      ray: 'c5d4',
      label: 'Play for a counterattack',
      text: 'Good if you like sharp games. Your side pawn fights for the middle and can open a path for your rook when pawns trade.',
    },
    ['Use a side pawn to stop White from taking the whole center.'],
    [
      'Nf3',
      'Open Sicilian setups',
      'White wants to push a second pawn into the middle.',
      [
        'Control e5',
        'd6 d4 cxd4 Nxd4 Nf6',
        'Control e5 with d6, trade on d4 and attack e4 with your knight.',
      ],
      [
        'Develop first',
        'Nc6 d4 cxd4 Nxd4 g6',
        'Develop toward d4, trade pawns, then prepare a bishop on g7.',
      ],
    ],
    [
      'c3',
      'Alapin',
      'White wants two pawns side by side in the center.',
      [
        'Immediate challenge',
        'd5 exd5 Qxd5',
        'Attack the center pawn. After the trade, your queen can safely take back.',
      ],
      [
        'Knight pressure',
        'Nf6 e5 Nd5',
        'Attack e4. Answer the pawn advance by placing your knight on d5.',
      ],
    ],
  ],
  [
    'b',
    'Queen’s Gambit Declined',
    'd4 d5 c4 e6',
    {
      label: 'Stand your ground',
      text: 'Keep a pawn in the middle and protect it with another pawn. This gives your pieces a safe place to start, but one bishop will need help getting out.',
    },
    [
      'Claim central space and prevent an easy e4.',
      'Protect your center pawn and make room for your bishop.',
    ],
    [
      'Nc3',
      'Pressure on d5',
      'White adds a second attacker to d5.',
      [
        'Break the pin',
        'Nf6 Bg5 Be7',
        'Reinforce d5, then place the bishop between your knight and queen.',
      ],
      [
        'Exchange structure',
        'Nf6 cxd5 exd5',
        'Use your knight to defend d5, then recapture with the e-pawn to open your c8 bishop.',
      ],
    ],
    [
      'Nf3',
      'Flexible development',
      'White’s knight protects the center pawn.',
      ['Solid setup', 'Nf6 Nc3 Be7', 'Bring both kingside pieces out and prepare to castle.'],
      [
        'Tarrasch setup',
        'c5 cxd5 exd5',
        'Challenge d4 immediately and keep a central pawn on d5 after the exchange.',
      ],
    ],
  ],
].map(([side, title, base, plan, ideas, ...branches]) => {
  const c = new Chess()
  for (const token of base.split(' ')) c.move(token)
  return { side, title, base, plan, ideas, branches, fen: c.fen() }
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
    for (const l of b.slice(3)) {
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
    shuffled(b.slice(3))
      .map((l) => ({
        name: b[1] + ' · ' + l[0],
        san: lineKey(o, b, l),
        start: o.base.split(' ').length,
        branch: b,
        line: l,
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
  walkthrough()
  if (matchMedia('(max-width:820px)').matches) by('board').scrollIntoView({ block: 'start' })
}
function planArrow() {
  const ray = course.plan.ray
  return chapter === 0 && ray ? { from: ray.slice(0, 2), to: ray.slice(2) } : null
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
  if (stageName !== 'preview') return
  if (direction === 1 && at === moves.length) return playChapter()
  if (direction === -1 && at === chapters[chapter].start) return
  const m = moves[direction === 1 ? at : at - 1]
  resetStudy()
  at += direction
  board(true)
  animateStudy(m, false, direction < 0)
  lessonPanel()
}
function watchIdea() {
  const part = chapters[chapter]
  if (at === part.start)
    return chapter ? 'Here’s the setup again. Watch how the opponent responds.' : course.plan.text
  const m = moves[at - 1]
  if (chapter && at === part.start + 1) return part.branch[2]
  if (!chapter && at === 1) return course.plan.text
  if (!chapter && m.color === lessonSide) return course.ideas[Math.floor((at - 1) / 2)]
  if (chapter && at === moves.length) return part.line[2]
  return moveIdea(m, moves[at - 2]).split(/(?<=\.) /)[0]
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
    if (part.line) {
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
    ? m.san + ' is a solid move in another line. Try the move we just practiced.'
    : m.san + ' takes us out of this line. Give it another try.'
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

function studyNotation() {
  return moves
    .slice(0, at)
    .map((m, i) => (i % 2 ? '' : i / 2 + 1 + '. ') + m.san)
    .join(' ')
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
        b.slice(3).filter((l) => mastered.has(lineKey(o, b, l))),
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
        o.base,
      )
    }
  } else {
    const part = chapters[chapter]
    const demo = stageName === 'preview'
    const phase = demo ? 0 : stageName === 'play' || (stageName === 'retry' && !totalCards) ? 1 : 2
    html =
      '<div class="studyTop">' +
      button('‹ Openings', () => libraryView()) +
      '<small>Playing ' +
      sideName +
      '</small></div><h2>' +
      course.title +
      '</h2>'
    if (stageName === 'finished') {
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
      html +=
        '<div class="studySteps">' +
        ['Watch', 'Play', 'Recall']
          .map(
            (label, i) => '<span class="' + (i <= phase ? 'filled' : '') + '">' + label + '</span>',
          )
          .join('') +
        '</div>'
      if (demo) {
        const finished = at === moves.length
        const m = at > part.start ? moves[at - 1] : null
        const title = m
          ? (m.color === 'w' ? 'White' : 'Black') + ' plays ' + m.san
          : course.plan.label
        html +=
          '<div class="studyMoves">' +
          (studyNotation() || 'Starting position') +
          '</div>' +
          studyCoach(title, watchIdea())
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
        if (!quiz && at) html += '<div class="studyMoves">' + studyNotation() + '</div>'
        const title = next
          ? reveal
            ? 'Play ' + next.san
            : sideName + ' to move'
          : 'Opponent to move…'
        const cue = chapter ? part.line[2] : course.ideas[Math.floor(at / 2)]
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
