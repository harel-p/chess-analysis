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
  [
    'w',
    'King’s Gambit',
    'e4 e5 f4',
    {
      label: 'Open a path for your rook',
      text: 'Offer a pawn beside your king to pull Black away from the middle. Your rook can use the open space later, but your king needs extra care.',
      ray: 'f4e5',
    },
    ['exf4', 'Accepted', ['Guard your king', 'Nf3 g5 h4'], ['Bring out the bishop', 'Bc4 Nf6 Nc3']],
    ['Bc5', 'Declined', ['Support the center', 'Nf3 d6 c3'], ['Build up slowly', 'Nc3 d6 Nf3']],
  ],
  [
    'w',
    'Evans Gambit',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 b4',
    {
      label: 'Chase the bishop',
      text: 'Offer a side pawn to lure the bishop away. You can chase it again while getting ready to push your pawns into the middle.',
      ray: 'b4c5',
    },
    ['Bxb4', 'Accepted', ['Open the center', 'c3 Ba5 d4'], ['Gain space', 'c3 Bc5 d4']],
    ['Bb6', 'Declined', ['Chase the bishop', 'a4 a6 a5'], ['Secure the king', 'O-O Nf6 d3']],
  ],
  [
    'w',
    'Danish Gambit',
    'e4 e5 d4 exd4 c3',
    {
      label: 'Trade pawns for speed',
      text: 'Let Black grab a pawn so your knight can come out with a capture. Offer one more pawn if you want both bishops attacking early.',
      ray: 'd4c3',
    },
    [
      'dxc3',
      'Accepted',
      ['Bring out both bishops', 'Bc4 cxb2 Bxb2'],
      ['Take back right away', 'Nxc3 Nc6 Nf3'],
    ],
    [
      'd5',
      'Counterattack',
      ['Keep a center pawn', 'exd5 Qxd5 cxd4'],
      ['Trade pawns', 'cxd4 dxe4 Nc3'],
    ],
  ],
  [
    'w',
    'Vienna Gambit',
    'e4 e5 Nc3 Nf6 f4',
    {
      label: 'Make the knight retreat',
      text: 'Your knight already guards the middle. If Black takes the offered pawn, push your center pawn to chase the other knight away.',
      ray: 'f4e5',
    },
    ['exf4', 'Accepted', ['Take space', 'e5 Ng8 d4'], ['Bring out a knight', 'e5 Ng8 Nf3']],
    [
      'd5',
      'Counterattack',
      ['Challenge the knight', 'fxe5 Nxe4 Nf3'],
      ['Bring out the queen', 'fxe5 Nxe4 Qf3'],
    ],
  ],
  [
    'w',
    'Scotch Game',
    'e4 e5 Nf3 Nc6 d4',
    {
      label: 'Open the middle',
      text: 'Trade pawns early to give your pieces room. Your knight can take back in the middle, where it has lots of places to jump.',
      ray: 'd4e5',
    },
    [
      'exd4',
      'Main line',
      ['Protect the knight', 'Nxd4 Bc5 Be3'],
      ['Trade knights', 'Nxd4 Nf6 Nxc6'],
    ],
    [
      'd6',
      'Steinitz Defense',
      ['Take space', 'd5 Nce7 c4'],
      ['Trade in the middle', 'dxe5 dxe5 Qxd8+'],
    ],
  ],
  [
    'w',
    'English Opening',
    'c4',
    {
      label: 'Control the middle from the side',
      text: 'A side pawn guards a square in the middle. Keep your center pawns at home until you see where Black puts theirs.',
      ray: 'c4d5',
    },
    [
      'e5',
      'Reversed Sicilian',
      ['Long diagonal', 'Nc3 Nf6 g3'],
      ['Attack the pawn', 'Nc3 Nc6 Nf3'],
    ],
    ['c5', 'Symmetrical', ['Bishop first', 'g3 g6 Bg2'], ['Knights first', 'Nc3 Nc6 Nf3']],
  ],
  [
    'b',
    'Budapest Gambit',
    'd4 Nf6 c4 e5',
    {
      label: 'Hunt down the offered pawn',
      text: 'Offer a pawn to pull White’s center pawn forward. Then bring out your pieces to attack it and try to win it back.',
      ray: 'e5d4',
    },
    [
      'dxe5',
      'Accepted',
      ['Challenge the knight’s defense', 'Ng4 Nf3 Nc6'],
      ['Challenge the bishop’s defense', 'Ng4 Bf4 Nc6'],
    ],
    ['d5', 'Advance', ['Active bishop', 'Bc5 Nc3 d6'], ['Make room for a bishop', 'd6 Nc3 g6']],
  ],
  [
    'b',
    'Albin Countergambit',
    'd4 d5 c4 e5',
    {
      label: 'Answer a gambit with a gambit',
      text: 'Offer your own pawn. If White takes it, push your other pawn deep into White’s half to get in the way of the knight.',
      ray: 'e5d4',
    },
    [
      'dxe5',
      'Accepted',
      ['Protect the advanced pawn', 'd4 Nf3 Nc6'],
      ['Challenge the knight', 'd4 Nf3 Bg4'],
    ],
    ['cxd5', 'Exchange', ['Win back the pawn', 'Qxd5 Nc3 Bb4'], ['Push past', 'e4 Nc3 Nf6']],
  ],
  [
    'b',
    'Benko Gambit',
    'd4 Nf6 c4 c5 d5 b5',
    {
      label: 'Open lanes for your rooks',
      text: 'Offer a pawn near the edge. If White takes it, you can trade another pawn to open a path for your rook along the side.',
      ray: 'b5c4',
    },
    [
      'cxb5',
      'Accepted',
      ['Bring out the bishop', 'a6 bxa6 Bxa6'],
      ['Build up pressure', 'a6 Nc3 g6'],
    ],
    ['Nf3', 'Declined', ['Trade on the side', 'bxc4 Nc3 g6'], ['Protect the pawn', 'a6 Nc3 d6']],
  ],
  [
    'b',
    'Scandinavian Defense',
    'e4 d5',
    {
      label: 'Challenge White immediately',
      text: 'Attack White’s first pawn right away. You can take back with your queen or bring out a knight and let the queen stay safe.',
      ray: 'd5e4',
    },
    ['exd5', 'Exchange', ['Queen to the side', 'Qxd5 Nc3 Qa5'], ['Knight first', 'Nf6 d4 Nxd5']],
    ['e5', 'Advance', ['Attack the center', 'c5 d4 Nc6'], ['Free the bishop', 'Bf5 d4 e6']],
  ],
  [
    'b',
    'King’s Indian Defense',
    'd4 Nf6 c4 g6 Nc3 Bg7',
    {
      label: 'Aim a bishop across the board',
      text: 'Let White take space while you tuck your bishop beside the king. Once your knight moves, the bishop can attack the middle from far away.',
      ray: 'g7f6',
    },
    [
      'e4',
      'Classical center',
      ['Castle first', 'd6 Nf3 O-O'],
      ['Challenge the center', 'd6 f3 e5'],
    ],
    [
      'Nf3',
      'Flexible setup',
      ['Prepare a pawn push', 'O-O e4 d6'],
      ['Strike from the side', 'O-O g3 c5'],
    ],
  ],
  [
    'b',
    'Dutch Defense',
    'd4 f5',
    {
      label: 'Play for a kingside attack',
      text: 'Use a pawn near your king to control the middle. This gives you room to attack on that side, but it also leaves your king more exposed.',
      ray: 'f5e4',
    },
    ['g3', 'Bishop setup', ['Leningrad', 'Nf6 Bg2 g6'], ['Classical', 'Nf6 Bg2 e6']],
    ['Nf3', 'Knight setup', ['Stonewall', 'e6 g3 d5'], ['Flexible defense', 'Nf6 c4 g6']],
  ],
].map(([side, title, base, plan, ...branches]) => {
  const c = new Chess()
  for (const token of base.split(' ')) c.move(token)
  return { side, title, base, plan, branches, fen: c.fen() }
})

let studying = false,
  gambitsOnly = false,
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
  if (studying && stageName === 'arena') return true
  return studying &&
    (stageName === 'play' ||
      stageName === 'quiz' ||
      stageName === 'drill' ||
      stageName === 'guideMove') &&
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
  stopSession()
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
  stopSession()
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
  if (by('study').querySelector('.openingList')) updateOpeningSelection()
  else lessonPanel()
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
function updateOpeningSelection() {
  const panel = by('study')
  const cards = panel.querySelectorAll('.openingCard')
  for (const card of cards) {
    card.setAttribute('aria-pressed', String(card.dataset.title === course?.title))
  }
  const preview = panel.querySelector('.openingSummary')
  preview.hidden = !course
  if (!course) return
  preview.querySelector('strong').textContent = course.title
  preview.querySelector('p').textContent = course.plan.text
  updateModes(preview)
  const learn = preview.querySelector('.openingModes button')
  const resume = course.title === 'Italian Game' && italianSave()?.index >= 0
  learn.textContent = resume ? 'Continue learning' : 'Learn'
  preview.classList.toggle('resuming', !!resume)
  const selected = panel.querySelector('.openingCard[aria-pressed="true"]')
  const list = panel.querySelector('.openingList')
  if (selected) {
    const row = selected.getBoundingClientRect()
    const box = list.getBoundingClientRect()
    if (row.top < box.top) list.scrollTop += row.top - box.top
    else if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom
    if (row.left < box.left) list.scrollLeft += row.left - box.left
    else if (row.right > box.right) list.scrollLeft += row.right - box.right
  }
}
function walkthrough() {
  guided = false
  if (matchMedia('(max-width:820px)').matches) by('board').scrollIntoView({ block: 'start' })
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
    case 'f2f4':
      return note(
        'White offers a pawn to pull Black’s pawn out of the middle. This also leaves the king more exposed.',
        'f4e5',
      )
    case 'e5f4':
      return note('Black accepts the offer. White now has more space for the center pawns.')
    case 'g7g5':
      return note('Black tries to keep the extra pawn by guarding it with another pawn.', 'g5f4')
    case 'h2h4':
      return note('White attacks the pawn holding the two black pawns together.', 'h4g5')
    case 'b2b4':
      return note(
        'The pawn attacks the bishop. If the bishop takes it, White can chase it again.',
        'b4c5',
      )
    case 'c5b4':
      return note('The bishop takes the pawn and moves away from the white king.')
    case 'c5b6':
      return note('The bishop backs away and keeps aiming at the pawn beside White’s king.', 'b6f2')
    case 'a2a4':
      return note('White wants to push once more to chase the bishop.')
    case 'a4a5':
      return note('The pawn attacks the bishop again, forcing Black to deal with it.', 'a5b6')
    case 'e5d4':
      return note('Black takes the pawn and opens up the middle.')
    case 'd4c3':
      return note(
        'Black takes another pawn. White can bring out the knight to take it back.',
        'b1c3',
      )
    case 'c3b2':
      return note('The pawn grabs one more pawn and threatens the rook.', 'b2a1')
    case 'c1b2':
      return note(
        'The bishop takes back and aims all the way across the board at a pawn beside the king.',
        'b2g7',
      )
    case 'c3d4':
      return note('White takes the pawn back and clears a path for the knight.')
    case 'd5e4':
      return note('Black takes a pawn and leaves a target for White’s knight.')
    case 'f6g8':
      return note('The knight goes all the way home. White gets time to bring out another piece.')
    case 'f4e5':
      return note('White takes the pawn and attacks the knight.', 'e5f6')
    case 'd1f3':
      return note('The queen attacks the knight in the middle.', 'f3e4')
    case 'c1e3':
      return note('The bishop protects the knight from Black’s bishop.', 'e3d4')
    case 'd4c6':
      return note('White trades knights. Black may have to take back with a pawn.')
    case 'd4d5':
      return b.c6?.type === 'n'
        ? note('White pushes the pawn to chase the knight.', 'd5c6')
        : note('White takes more space and blocks the path of Black’s center pawn.')
    case 'c6e7':
      return note('The knight steps away from the pawn and stays close to the middle.')
    case 'd4e5':
      return note('White takes the offered pawn. Black can now attack it with another piece.')
    case 'd6e5':
      return note('Black takes back, opening a clear path between the two queens.', 'd1d8')
    case 'd1d8':
      return note(
        'White takes the queen with check. If the king takes back, it loses the right to castle.',
      )
    case 'g2g3':
      return note('White makes a spot for the bishop beside the king.', 'f1g2')
    case 'f1g2':
      return note('The bishop looks toward the middle from a safe spot near the corner.', 'g2d5')
    case 'f6g4':
      return note('The knight attacks the pawn White just took.', 'g4e5')
    case 'd5d4':
      return note('This pawn stops White’s knight from coming out to its usual square.', 'd4c3')
    case 'c8g4':
      return note(
        'The bishop attacks the knight. Moving the knight could expose the queen.',
        'g4f3',
      )
    case 'e5e4':
      return note('The pawn takes space and keeps a white knight away.', 'e4f3')
    case 'b7b5':
      return note('Black offers a side pawn to open a path for a rook.', 'b5c4')
    case 'c4b5':
      return note('White accepts the offer. Black now has room for a rook on that side.')
    case 'b5a6':
      return note('White takes again, clearing the way for Black’s rook.', 'a8a6')
    case 'c8a6':
      return note(
        'The bishop takes back and makes it harder for White to move the pawn in front of the king.',
        'a6e2',
      )
    case 'b5c4':
      return note('Black takes the side pawn and clears a path for the rook.')
    case 'd5a5':
      return note('The queen escapes the knight and lines up with White’s king.', 'a5c3')
    case 'f8g7':
      return note(
        'The bishop backs up the knight. When the knight moves, the bishop can see farther.',
        'g7f6',
      )
    case 'e8g8':
      return note(
        'Black castles, moving the king behind the pawns and bringing the rook closer to the middle.',
      )
    case 'f2f3':
      return note('White uses another pawn to protect the center.', 'f3e4')
    case 'f7f5':
      return note(
        'Black guards the middle with a side pawn, leaving a little less cover for the king.',
        'f5e4',
      )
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
      if (b.d4?.color === 'w')
        return note('Black challenges the center pawn and invites a trade.', 'e5d4')
      return note('Black takes space in the middle and opens a path for the bishop.', 'f8c5')
    case 'g1f3':
      if (b.e4?.color === 'b' && pieceAt('e4') === 'n')
        return note('The knight comes out and helps protect the pawn.', 'f3e5')
      if (b.f4?.color === 'b')
        return note('The knight keeps the black queen from giving an early check.', 'f3h4')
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
      if (b.d5?.color === 'w') return note('Black brings a knight toward the middle.', 'c6e5')
      if (b.e5?.color === 'w')
        return note('A second knight attacks the pawn White is trying to keep.', 'c6e5')
      if (b.d4?.color === 'b') return note('The knight protects the advanced pawn.', 'c6d4')
      if (b.e5?.color === 'b') return note('The knight helps protect Black’s center pawn.', 'c6e5')
      return note(
        pieceAt('d4')
          ? 'The knight adds another attack on the center pawn.'
          : 'The knight makes it harder for White to take over the middle.',
        'c6d4',
      )
    case 'f1c4':
      if (b.f4?.color === 'b' || b.c3?.color === 'b')
        return note('White brings out a bishop to attack the pawn beside Black’s king.', 'c4f7')
      if (m.captured)
        return note('White wins back the pawn and brings the bishop into play at the same time.')
      return note('The bishop aims at a weak pawn. Only the black king protects it.', 'c4f7')
    case 'f8c5':
      if (pieceAt('d4')) return note('The bishop attacks the knight in the middle.', 'c5d4')
      if (pieceAt('f4'))
        return note(
          'The bishop points toward the exposed king, making it harder for White to castle.',
          'c5f2',
        )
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
      if (pieceAt('b4') === 'b')
        return note('White chases the bishop and gets ready to push another pawn.', 'c3b4')
      if (b.d4?.color === 'b')
        return note('White offers another pawn so the knight can come out with a capture.', 'c3d4')
      return note(
        pieceAt('d4')
          ? 'The pawn guards its neighbor from the side.'
          : 'This pawn will protect the next pawn that White pushes into the middle.',
        'c3d4',
      )
    case 'd2d4':
      if (b.c3?.color === 'w' && pieceAt('c3') === 'n' && pieceAt('e5') === 'p')
        return note('White puts two pawns side by side to take more space.')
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
      if (b.d4?.color === 'b')
        return note('Black offers a pawn back to slow down White’s attack.', 'd5e4')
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
      if (b.e5?.color === 'w') return note('The bishop helps White keep the extra pawn.', 'f4e5')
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
      if (!b.d5 || b.d5.color === 'w')
        return note('White uses a side pawn to control the middle.', 'c4d5')
      return note(
        'White attacks the center pawn from the side. If Black takes, White gets more room in the middle.',
        'c4d5',
      )
    case 'b1c3':
      if (pieceAt('d5') === 'p' && b.d5.color === 'w')
        return note('The knight supports the advanced pawn.', 'c3d5')
      if (m.captured) return note('The knight comes out and wins back a pawn.')
      if (pieceAt('d5') === 'q')
        return note('The knight attacks the queen, so Black has to move it again.', 'c3d5')
      if (b.e4?.color === 'b') return note('The knight attacks the advanced pawn.', 'c3e4')
      if (!pieceAt('d5') && !pieceAt('e4'))
        return note('White brings out a knight to help control the middle.', 'c3d5')
      return pieceAt('e4')
        ? note('The knight protects the center pawn.', 'c3e4')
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
      if (pieceAt('b5') !== 'b')
        return note(
          b.b5?.color === 'w'
            ? 'Black offers another pawn to open a path for the rook.'
            : 'Black makes room for the bishop or a pawn on the side.',
          'a6b5',
        )
      return note('The pawn attacks the bishop. White can move back or take the knight.', 'a6b5')
    case 'b4a5':
      return note(
        'The bishop escapes the pawn. Moving that pawn now would expose the king.',
        'a5c3',
      )
    case 'b4c5':
      return note('The bishop retreats and points toward the white king again.', 'c5f2')
    case 'b5a4':
      return note('The bishop backs away but still attacks the knight.', 'a4c6')
    case 'b5c6':
      return note('White trades the bishop for the knight that was defending the center.')
    case 'd7c6':
      return note('Black wins back the bishop. Two black pawns are now lined up behind each other.')
    case 'f6e4':
      if (pieceAt('f4') === undefined && b.e5?.color === 'w')
        return note('Black takes a center pawn and puts the knight in the middle.')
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
      if (pieceAt('c3') === 'p' && b.d4?.color === 'b')
        return note('The queen takes back and protects Black’s advanced pawn.', 'd5d4')
      if (pieceAt('c3') !== 'p')
        return note(
          'Black takes back with the queen. White can bring out a knight to chase it.',
          'b1c3',
        )
      return note(
        'The queen wins back the pawn. White’s own pawn blocks the knight that could chase the queen away.',
      )
    case 'f6d5':
      if (m.captured) return note('The knight wins back the pawn and takes a central spot.')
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
      scheduleLearned(part.san)
    }
    if (chapter === chapters.length - 1) {
      stageName = 'finished'
      lessonPanel()
      return
    }
    chapter++
    return guided ? playChapter() : walkthrough()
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
  if (stageName === 'guideMove') return italianAttempt(m, dropped)
  if (stageName === 'arena') return arenaMove(m, dropped)
  if (stageName === 'drill') return answerDrill(m, dropped)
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
  returnStudyMove(m, phase)
}
function returnStudyMove(m, phase, delay = 950) {
  lessonTimer = setTimeout(() => {
    if (!studying || wrongStudy !== m) return
    resetStudy()
    stageName = phase
    board(true)
    animateStudy(m, false, true)
    lessonPanel()
  }, delay)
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
  let visible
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
  if (stageName === 'catalog' || stageName === 'overview') {
    html =
      '<div class="studyKicker">Opening practice</div><h2>Choose an opening</h2><div class="studyTabs">' +
      ['w', 'b']
        .map((s) =>
          button(
            '<i class="' + s + '"></i>' + (s === 'w' ? 'White' : 'Black'),
            () => {
              if (s !== lessonSide) libraryView(s)
            },
            s === lessonSide ? 'chosen' : '',
          ),
        )
        .join('') +
      '</div>'
    const openings = repertoire.filter((o) => o.side === lessonSide)
    const gambits = openings.filter((o) => /gambit/i.test(o.title) && !o.title.endsWith('Declined'))
    html +=
      '<div class="studyTabs openingFilter">' +
      button(
        'All openings · ' + openings.length,
        () => {
          gambitsOnly = false
          lessonPanel()
        },
        gambitsOnly ? '' : 'chosen',
      ) +
      button(
        'Gambits · ' + gambits.length,
        () => {
          gambitsOnly = true
          if (course && !gambits.includes(course)) libraryView()
          else lessonPanel()
        },
        gambitsOnly ? 'chosen' : '',
      ) +
      '</div><div class="openingList">'
    visible = gambitsOnly ? gambits : openings
    for (const o of visible) {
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
    html +=
      '</div><section class="openingSummary" hidden><div aria-live="polite"><strong></strong><p></p></div>' +
      '<div class="openingModes">' +
      button(
        'Learn',
        () => {
          if (course.title === 'Italian Game') return startItalian()
          guided = true
          playChapter()
        },
        'go',
      ) +
      button('Train', () => startDrill(), 'outline') +
      button('Play', startArena, 'outline') +
      '</div><div class="modeInfo"></div>' +
      '</section>'
  } else {
    const part = chapters[chapter]
    const demo = stageName === 'preview'
    html =
      '<div class="studyTop">' +
      button('‹ Openings', () => beginOpening(course)) +
      '<small>Playing ' +
      sideName +
      '</small></div><h2>' +
      course.title +
      '</h2>'
    if (session?.mode === 'italian') {
      html += italianPanel(button)
    } else if (session) {
      html += sessionPanel(button)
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
          next
            ? quiz && !reveal
              ? 'Find the move you practiced.'
              : cue
            : at
              ? openingIdea(moves[at - 1]).text
              : 'Watch the reply.',
        )
        if (next && !reveal && !(guided && stageName === 'play'))
          html += button(
            'Hint',
            () => {
              assisted = reveal = true
              paintArrows()
              lessonPanel()
            },
            'outline',
          )
        if (next) html += button('Watch walkthrough', walkthrough, 'studyLink replaySetup')
      }
    }
  }
  panel.innerHTML = html
  if (visible) {
    panel.querySelectorAll('.openingCard').forEach((card, i) => {
      card.dataset.title = visible[i].title
    })
    updateOpeningSelection()
  }
  panel.onclick = (e) => {
    const b = e.target.closest('button[data-study]')
    if (b) choices[+b.dataset.study]()
  }
}
