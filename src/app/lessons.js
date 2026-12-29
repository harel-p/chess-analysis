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
  course = null,
  variation = null,
  route = null
let stageName = 'catalog',
  recall = false,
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
  practice = null
  lessonSide = side
  flip = side === 'b'
  stageName = 'catalog'
  course = variation = route = null
  recall = false
  setLessonBoard()
  lessonPanel()
}
function previewOpening(o, replay = false) {
  course = o
  variation = route = null
  recall = false
  stageName = 'preview'
  setLessonBoard(o.base, replay ? 0 : undefined)
  lessonPanel()
  if (!replay && matchMedia('(max-width:820px)').matches)
    by('board').scrollIntoView({ block: 'start' })
  if (replay) {
    function step() {
      if (!studying || stageName !== 'preview' || course !== o) return
      const m = moves[at++]
      board(true)
      animateStudy(m)
      lessonPanel()
      if (at < moves.length) lessonTimer = setTimeout(step, 750)
    }
    lessonTimer = setTimeout(step, 360)
  }
}
function planArrow() {
  const ray = course.plan.ray
  if (!ray) return null
  return { from: ray.slice(0, 2), to: ray.slice(2) }
}

// A round covers one line per reply. Keep the other lines available for the next round.
let practice = null
function shuffleStudy(items) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
function newPractice(o, previous = []) {
  const replies = shuffleStudy(o.branches).map((b) => {
    const lines = shuffleStudy(b.slice(3)).filter((l) => !previous.some((r) => r.line === l))
    return { branch: b, line: lines.find((l) => !mastered.has(lineKey(o, b, l))) || lines[0] }
  })
  return { replies, index: -1, queue: [], cards: [], total: 0 }
}
function practiceReply() {
  const r = practice.replies[++practice.index]
  variation = r.branch
  route = r.line
  startStudy()
  animateStudy(moves[course.base.split(' ').length])
}
function finishPart() {
  const base = course.base.split(' ').length
  const cards = []
  for (let ply = route ? base + 1 : lessonSide === 'w' ? 0 : 1; ply < moves.length; ply += 2)
    cards.push({
      san: moves.map((m) => m.san).join(' '),
      ply,
      topic: route?.[0] || 'Setup',
      idea: route?.[2],
    })
  practice.cards.push(...cards)
  if (practice.index === 0) {
    stageName = 'nextReply'
    lessonPanel()
    return
  }
  practice.queue = shuffleStudy(practice.cards)
  if (practice.queue.length > 1 && practice.queue[0] === cards.at(-1))
    practice.queue.push(practice.queue.shift())
  practice.total = practice.queue.length
  stageName = 'readyQuiz'
  lessonPanel()
}
function nextCard() {
  if (!practice.queue.length) {
    if (practice.index >= 0) {
      for (const r of practice.replies) mastered.add(lineKey(course, r.branch, r.line))
      saveMastery()
    }
    stageName = practice.index < 0 ? 'readyReplies' : 'finished'
    lessonPanel()
    return
  }
  const card = practice.queue[0]
  stageName = 'quiz'
  assisted = false
  setLessonBoard(card.san, card.ply)
  lessonPanel()
}
function answerCard(dropped) {
  const card = practice.queue.shift()
  if (assisted) practice.queue.push(card)
  const m = moves[at++]
  stageName = 'answered'
  resetStudy()
  board(true)
  animateStudy(m, dropped)
  lessonPanel()
}
function practicePanel(button, sideName) {
  const { index, queue, total, replies } = practice
  const progress =
    '<div class="studyKicker">' +
    (index < 0 ? 'Setup' : index === 0 ? 'First reply' : 'Second reply') +
    '</div>'
  const action = (label, fn) => button(label, fn, 'go')
  const compare = button('Explore lines', branches, 'studyLink replaySetup')
  if (stageName === 'readyQuiz')
    return (
      progress +
      '<h3>' +
      (index < 0 ? 'Try it from memory' : 'Mix it up') +
      '</h3><p>' +
      (index < 0
        ? 'Play your moves again, one position at a time.'
        : 'You’ll see positions from the setup and both replies in a different order.') +
      ' Missed moves and hints come back for another try.</p>' +
      action('Practice positions', nextCard) +
      compare
    )
  if (stageName === 'readyReplies' || stageName === 'nextReply')
    return (
      progress +
      '<h3>' +
      (index < 0 ? 'Setup learned' : 'First reply complete') +
      '</h3><p>' +
      (index < 0
        ? 'Now see how your opponent can respond in two different ways.'
        : 'Same opening, different reply. Watch what changes.') +
      '</p>' +
      action(index < 0 ? 'Face first reply' : 'Face second reply', practiceReply) +
      compare
    )
  if (stageName === 'finished')
    return (
      '<div class="studyKicker">Practice complete</div><h3>Both replies covered ✓</h3><p>You solved every position on your own. Try the other two lines or pick one to play from the start.</p>' +
      (lessonMessage ? '<p>' + esc(lessonMessage) + '</p>' : '') +
      action('Practice other lines', () => learnBase(course, replies)) +
      compare
    )
  const done = total - queue.length
  let html = '<div class="studyKicker">From memory · ' + done + ' / ' + total + '</div>'
  if (stageName === 'answered')
    return (
      html +
      '<h3 aria-live="polite">' +
      moves[at - 1].san +
      ' ✓</h3><p>' +
      (assisted ? 'Let’s try this position again without help.' : 'You got it.') +
      '</p>' +
      action(queue.length ? 'Next position' : 'Continue', nextCard)
    )
  return html + '<h3>' + queue[0].topic + '</h3>' + turnPanel(button, sideName, true)
}
function turnPanel(button, sideName, testing) {
  const next = lessonExpected()
  let html =
    '<h3 aria-live="polite">' +
    (next ? (reveal ? 'Play ' + next.san : sideName + ' to move') : 'Opponent to move…') +
    '</h3>'
  if (next && (!testing || reveal))
    html +=
      '<p>' +
      (at < course.base.split(' ').length
        ? course.ideas[Math.floor(at / 2)]
        : stageName === 'quiz'
          ? practice.queue[0].idea
          : route?.[2] || '') +
      '</p>'
  if (lessonMessage) html += '<p role="status">' + esc(lessonMessage) + '</p>'
  if (next && !reveal)
    html += button(
      'Hint',
      () => {
        reveal = assisted = true
        paintArrows()
        lessonPanel()
      },
      'outline',
    )
  return html
}
function learnBase(o, previous = []) {
  practice = newPractice(o, previous)
  course = o
  variation = route = null
  recall = false
  startStudy()
}
function startStudy() {
  stageName = 'play'
  assisted = false
  const prefix = course.base + (variation ? ' ' + variation[0] : '')
  setLessonBoard(
    prefix + (route ? ' ' + route[1] : ''),
    route && !recall ? prefix.split(' ').length : 0,
  )
  teachTurn()
}
function branches() {
  practice = null
  stageName = 'branches'
  variation = route = null
  recall = false
  setLessonBoard(course.base)
  lessonPanel()
}
function chooseBranch(b) {
  variation = b
  route = null
  recall = false
  stageName = 'lines'
  setLessonBoard(course.base + ' ' + b[0])
  lessonPanel()
  animateStudy(moves.at(-1))
}
function animateStudy(m, dropped = false) {
  const animate = !dropped && !matchMedia('(prefers-reduced-motion: reduce)').matches
  if (animate) slide(m)
  moveSound(m, null, false, animate)
}
function teachTurn() {
  if (at === moves.length) {
    if (practice) return finishPart()
    if (!route) {
      stageName = 'branches'
      lessonPanel()
      return
    }
    stageName = 'done'
    if (recall && !assisted) {
      mastered.add(lineKey(course, variation, route))
      saveMastery()
    }
  }
  lessonPanel()
  paintArrows()
  if (stageName === 'play' && !lessonExpected()) {
    lessonTimer = setTimeout(
      () => {
        if (studying && stageName === 'play') advanceStudy()
      },
      at === 0 ? 430 : 610,
    )
  }
}
function advanceStudy(dropped = false) {
  const m = moves[at]
  if (!m) return
  resetStudy()
  at++
  board(true)
  animateStudy(m, dropped)
  teachTurn()
}
function tryStudy(m, dropped) {
  const expected = lessonExpected()
  if (!expected) return
  if (expected.lan === m.lan)
    return stageName === 'quiz' ? answerCard(dropped) : advanceStudy(dropped)
  assisted = true
  selected = ''
  targets = []
  drag = null
  lessonMessage = m.san + ' is legal. Try the move from this line.'
  board(true)
  lessonPanel()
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
      '<div class="studyKicker">Opening practice</div><h2>Choose an opening</h2><p>Pick a position to see the plan behind it.</p><div class="studyTabs">' +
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
        () => previewOpening(o),
        'studyRow openingCard',
        o.base,
      )
    }
  } else {
    const baseCount = course.base.split(' ').length
    const phase = stageName === 'branches' ? 1 : variation ? 2 : 0
    html =
      '<div class="studyTop">' +
      button('‹ Openings', () => libraryView()) +
      '<small>Playing ' +
      sideName +
      '</small></div><h2>' +
      course.title +
      '</h2>'
    if (stageName === 'preview') {
      const playing = at < moves.length
      html +=
        '<div class="studyMoves">' +
        (studyNotation() || 'Starting position') +
        '</div>' +
        '<div class="planCoach">' +
        by('coach').querySelector('.mascot').outerHTML +
        '<div><strong>' +
        course.plan.label +
        '</strong><p>' +
        course.plan.text +
        '</p></div></div>' +
        button('Learn setup →', () => learnBase(course), 'go') +
        button(
          playing ? 'Show final position' : 'Replay setup',
          () => previewOpening(course, !playing),
          'studyLink replaySetup',
        )
    } else if (practice && stageName !== 'play') {
      html += practicePanel(button, sideName)
    } else {
      if (!recall) {
        html +=
          '<div class="studySteps">' +
          (practice ? ['Setup', 'Reply 1', 'Reply 2'] : ['Base', 'Replies', 'Lines'])
            .map(
              (t, i) =>
                '<span class="' +
                (i <= (practice ? practice.index + 1 : phase) ? 'filled' : '') +
                '">' +
                t +
                '</span>',
            )
            .join('') +
          '</div>'
      } else html += '<div class="studyKicker">From memory · ' + route[0] + '</div>'
      if (at) html += '<div class="studyMoves">' + studyNotation() + '</div>'
      if (stageName === 'branches') {
        html += '<h3>How might ' + (lessonSide === 'w' ? 'Black' : 'White') + ' reply?</h3>'
        for (const b of course.branches)
          html += button('<b>' + b[0] + '</b> ' + b[1], () => chooseBranch(b), 'studyRow', b[2])
        html += button('Replay base', () => learnBase(course))
      } else if (stageName === 'lines') {
        html += '<h3>' + variation[1] + '</h3><p>' + variation[2] + '</p>'
        for (const l of variation.slice(3))
          html += button(
            l[0] + '<span>' + (mastered.has(lineKey(course, variation, l)) ? '✓' : '→') + '</span>',
            () => {
              route = l
              startStudy()
            },
            'studyRow',
            l[1],
          )
        html += button('‹ Compare replies', branches)
      } else if (stageName === 'play') {
        if (variation && !recall)
          html +=
            '<div class="studyKicker">' +
            variation[1] +
            ' · ' +
            route[0] +
            '</div><p>' +
            variation[2] +
            '</p>'
        html += turnPanel(button, sideName, recall)
        html +=
          '<div class="studyTop">' +
          button('Restart', startStudy) +
          (practice
            ? button('Explore lines', branches)
            : variation
              ? button('Other lines', () => chooseBranch(variation))
              : '') +
          '</div>'
      } else {
        html +=
          '<h3>' +
          (recall ? (assisted ? 'Line complete' : 'Played from memory ✓') : 'Line complete') +
          '</h3><p>' +
          route[2] +
          '</p>'
        if (lessonMessage) html += '<p>' + lessonMessage + '</p>'
        html += button(
          recall ? 'Practice again' : 'Play from memory →',
          () => {
            recall = true
            startStudy()
          },
          'go',
        )
        html +=
          '<div class="studyTop">' +
          button('Other lines', () => chooseBranch(variation)) +
          button('Compare replies', branches) +
          '</div>'
      }
    }
  }
  panel.innerHTML = html
  panel.onclick = (e) => {
    const b = e.target.closest('button[data-study]')
    if (b) choices[+b.dataset.study]()
  }
}
