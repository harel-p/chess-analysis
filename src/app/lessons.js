// Each base ends with the learner's move. Each branch starts with an opponent reply.
// Continuations alternate sides and end with the learner. All notation is validated in tests.
const repertoire = [
  [
    'w',
    'Italian Game',
    'e4 e5 Nf3 Nc6 Bc4',
    {
      ray: 'c4f7',
      label: 'Pressure on f7',
      text: 'Look along the bishop’s diagonal from c4. Only the black king guards f7. Moving your e-pawn cleared that diagonal, and developing the knight and bishop also cleared the way to castle. Keep the pressure on while you prepare d4.',
    },
    [
      'Take the center and open the bishop’s diagonal.',
      'Attack e5 and get closer to castling.',
      'Point the bishop at f7, the pawn only the king defends.',
    ],
    [
      'Bc5',
      'Giuoco Piano',
      'Black mirrors your bishop and eyes f2.',
      ['Quiet center', 'd3 Nf6 O-O', 'Support e4 with d3, then castle before opening the center.'],
      [
        'Central break',
        'c3 Nf6 d4',
        'Prepare d4 with c3. The pawn on d4 attacks the bishop on c5.',
      ],
    ],
    [
      'Nf6',
      'Two Knights Defense',
      'Black attacks e4 immediately.',
      ['Steady development', 'd3 Bc5 O-O', 'Protect e4 with d3 and tuck your king away.'],
      [
        'Attack f7',
        'Ng5 d5 exd5',
        'Double up on f7. When Black blocks the bishop with d5, capture the blocking pawn.',
      ],
    ],
  ],
  [
    'w',
    'London System',
    'd4 d5 Nf3 Nf6 Bf4',
    {
      ray: 'f4c7',
      label: 'Free your bishop',
      text: 'Your bishop is already aiming at c7. If you had played e3 first, your own pawn would have blocked its way out. Now you can build a sturdy triangle with pawns on c3, d4 and e3 while the bishop stays active.',
    },
    [
      'Claim space and control e5.',
      'Support d4 and develop toward the kingside.',
      'Bring the bishop outside the pawn chain before playing e3.',
    ],
    [
      'e6',
      'Solid setup',
      'Black frees the dark-square bishop.',
      ['Pawn triangle', 'e3 c5 c3', 'Build a triangle around d4. Both c3 and e3 support it.'],
      [
        'Active bishop',
        'e3 Bd6 Bg3',
        'Open the f1 bishop’s path, then keep your active bishop by retreating to g3.',
      ],
    ],
    [
      'c5',
      'Early pressure',
      'Black challenges d4 before completing development.',
      [
        'Hold the center',
        'c3 Nc6 e3',
        'Back up d4 with c3 first. Use e3 to develop the other bishop.',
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
      ray: 'c4d5',
      label: 'Draw a pawn away',
      text: 'Black’s d5 pawn controls e4. Offering your c-pawn tempts it away from the center. If Black takes, you can build a big pawn center with e4 and often win the pawn back with your bishop.',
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
        'Fix the central pawn structure and attack d5 with your knight.',
      ],
    ],
    [
      'dxc4',
      'Accepted',
      'Black takes the offered pawn, leaving d5 open.',
      [
        'Recover the pawn',
        'Nf3 Nf6 e3 e6 Bxc4',
        'Control e5, open the bishop with e3 and recover c4 while developing.',
      ],
      [
        'Broad center',
        'e4 e5 Nf3',
        'Use the extra space to take e4. Develop with tempo against e5.',
      ],
    ],
  ],
  [
    'w',
    'Ruy Lopez',
    'e4 e5 Nf3 Nc6 Bb5',
    {
      ray: 'b5c6',
      label: 'Attack the defender',
      text: 'The knight on c6 protects e5, the pawn your knight attacks. Your bishop puts pressure on that defender. You can castle and strengthen your center before deciding whether to trade. Taking the knight right away doesn’t win a free pawn.',
    },
    [
      'Open the center and the f1 bishop’s path.',
      'Attack e5 with a developing move.',
      'Pressure the knight that protects e5. Taking it immediately might let Black regain the pawn.',
    ],
    [
      'a6',
      'Morphy Defense',
      'Black asks your bishop to decide.',
      ['Keep the bishop', 'Ba4 Nf6 O-O', 'Keep pressure on c6 from a4, then get the king safe.'],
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
      ray: 'c6d5',
      label: 'Support the center',
      text: 'Your c6 pawn backs up d5, so if White takes there you can recapture with a pawn. That leaves your e-pawn at home and the diagonal from c8 clear. Try to get that bishop out before playing e6.',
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
        'Develop outside the pawn chain before using e6 to reinforce d5.',
      ],
      [
        'Immediate counterplay',
        'c5 dxc5 e6',
        'Challenge the base on d4. Use e6 to open the diagonal toward c5.',
      ],
    ],
    [
      'exd5',
      'Exchange',
      'White releases the central tension.',
      [
        'Natural development',
        'cxd5 Bd3 Nc6',
        'Recapture toward the center and pressure d4 from c6.',
      ],
      [
        'Panov structure',
        'cxd5 c4 Nf6',
        'Answer the c4 challenge by developing a knight that defends d5.',
      ],
    ],
  ],
  [
    'b',
    'French Defense',
    'e4 e6 d4 d5',
    {
      ray: 'd5e4',
      label: 'Challenge the pawn chain',
      text: 'Your d5 pawn attacks e4 with support from e6. If White pushes to e5, go after the pawn that holds it up by playing c5 against d4. Your light-squared bishop is boxed in, so opening the center can help it find a way out.',
    },
    ['Prepare d5 and free the f8 bishop.', 'Challenge White’s e4 pawn with support from e6.'],
    [
      'e5',
      'Advance',
      'White locks the center and claims kingside space.',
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
      ['Winawer', 'Bb4 e5 c5', 'Pin the defender on c3. Meet the closed center by attacking d4.'],
    ],
  ],
  [
    'b',
    'Sicilian Defense',
    'e4 c5',
    {
      ray: 'c5d4',
      label: 'Fight for d4',
      text: 'From c5 your pawn controls d4. If White pushes a pawn there, you can trade a flank pawn for a central one. That also clears the c-file on your side, giving a rook a useful route into the game.',
    },
    ['Fight for d4 from the flank. A later exchange can open the c-file for your rook.'],
    [
      'Nf3',
      'Open Sicilian setups',
      'White often plans a central d4 break.',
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
      'White wants two pawns abreast on e4 and d4.',
      [
        'Immediate challenge',
        'd5 exd5 Qxd5',
        'Strike at e4. With c3 occupied by a pawn, White cannot chase your queen with Nc3.',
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
      ray: 'e6d5',
      label: 'Keep a foothold on d5',
      text: 'White wants to lure your d5 pawn away with c4. By backing it up with e6, you can put another pawn on d5 if White captures. Your bishop on c8 has less room, so look for a chance to free it by challenging d4 with c5.',
    },
    [
      'Claim central space and prevent an easy e4.',
      'Support d5 with the e-pawn and open your dark-square bishop.',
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
      'White protects d4 and delays the queen’s knight.',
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
function lineKey(o, b, l) {
  return [o.base, b[0], l[1]].join(' ')
}
function lessonExpected() {
  return studying && stageName === 'play' && moves[at]?.color === lessonSide ? moves[at] : null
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
  return { from: ray.slice(0, 2), to: ray.slice(2) }
}
function learnBase(o) {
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
    if (!route) {
      stageName = 'branches'
      lessonPanel()
      return
    }
    stageName = 'done'
    if (recall && !assisted) {
      mastered.add(lineKey(course, variation, route))
      try {
        localStorage.setItem(lessonKey, JSON.stringify([...mastered]))
      } catch {
        lessonMessage = 'Progress is available for this session only.'
      }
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
  if (expected.lan === m.lan) return advanceStudy(dropped)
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
    } else {
      if (!recall) {
        html +=
          '<div class="studySteps">' +
          ['Base', 'Replies', 'Lines']
            .map((t, i) => '<span class="' + (i <= phase ? 'filled' : '') + '">' + t + '</span>')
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
        const next = lessonExpected()
        const show = !recall || reveal
        const idea = at < baseCount ? course.ideas[Math.floor(at / 2)] : route?.[2]
        html +=
          '<h3 aria-live="polite">' +
          (next ? (show ? 'Play ' + next.san : sideName + ' to move') : 'Opponent to move…') +
          '</h3>'
        if (next && show) html += '<p>' + idea + '</p>'
        if (lessonMessage) html += '<p role="status">' + esc(lessonMessage) + '</p>'
        if (next && recall && !reveal)
          html += button(
            'Hint',
            () => {
              reveal = assisted = true
              paintArrows()
              lessonPanel()
            },
            'outline',
          )
        html +=
          '<div class="studyTop">' +
          button('Restart', startStudy) +
          (variation ? button('Other lines', () => chooseBranch(variation)) : '') +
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
