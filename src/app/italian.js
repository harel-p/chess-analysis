// Each card points to a move in the existing course. Explanations stay on
// the board until the learner asks for the next position.
const italianKey = 'chess-analysis:italian:1'
const italianIdeas = [
  // Goal, context, instruction, effect, illustration
  [
    'Free your bishop',
    'We want your bishop pointing at the black king. Right now your own pawn blocks its way.',
    'Move the pawn in front of your king forward two squares.',
    'See the open diagonal? Your bishop can now reach the middle in one move.',
    'f1c4',
  ],
  [
    'Make Black defend',
    'Black has matched your pawn in the middle. Can you bring out a piece that attacks it?',
    'Bring the knight beside your king toward the center.',
    'Your knight attacks the pawn. Black can protect it, but you’ve gained time to bring another piece into play.',
    'f3e5',
  ],
  [
    'Find the weak spot',
    'Black’s knight protects the pawn. Look for a different target beside the king.',
    'Bring your bishop out along the path you opened. Aim at the pawn beside the king.',
    'That’s the Italian Game! Only the king protects this pawn. Your bishop needs help before it can take it.',
    'c4f7',
  ],
  [
    'Hold the center',
    'Black’s bishop now points at your king’s weak spot too. Let’s keep your center safe while you prepare to castle.',
    'Move the pawn in front of your queen forward one square.',
    'These two pawns work together. If a knight takes the front pawn, the other pawn can take back.',
    'd3e4',
  ],
  [
    'Shelter your king',
    'Black’s knight attacks your pawn. It’s already protected, so you have time to make your king safer.',
    'Castle by moving your king two squares toward the nearby rook.',
    'Your king is behind three pawns. The rook has moved closer to the middle, where it can help later.',
    'f1e1',
  ],
  [
    'Protect the attacked pawn',
    'Black brought out a knight first this time. It attacks your center pawn. Which pawn can guard it?',
    'Advance the pawn in front of your queen one square.',
    'The front pawn is safe. Your other bishop also has a clear path out.',
    'c1g5',
  ],
  [
    'Recognize a familiar position',
    'Black has just brought out the bishop. You’ve seen this position with the moves in a different order.',
    'Move your king two squares toward the rook to castle.',
    'You reached the same safe setup. Recognizing the position matters more than remembering the order.',
    'f1e1',
  ],
  [
    'Prepare a bigger push',
    'Black’s bishop is out again. This time, prepare to push a pawn two squares and attack that bishop.',
    'Move the pawn in front of your other bishop forward one square.',
    'Your pawn now guards the square where the queen’s pawn wants to land.',
    'c3d4',
  ],
  [
    'Attack with a pawn',
    'The knight attacks your center pawn. You can fight back by attacking the bishop and a pawn at once.',
    'Push the pawn in front of your queen forward two squares.',
    'Your pawn attacks the bishop and Black’s center pawn. If Black takes, the pawn you prepared can take back.',
    'd4c5',
  ],
  [
    'Bring in a second attacker',
    'The knight is attacking your pawn again. This time, let’s aim two pieces at the weak pawn by the king.',
    'Jump your active knight toward the edge so it attacks the same pawn as your bishop.',
    'Two attackers, one defender. Watch how Black blocks your bishop’s path.',
    'g5f7',
  ],
  [
    'Clear the diagonal',
    'Black pushed a pawn between your bishop and its target. Look for a way to remove it.',
    'Capture the blocking pawn with your center pawn.',
    'The diagonal is open again. Black still has ways to defend, so check the next reply before you attack.',
    'c4f7',
  ],
]
function italianDeck(o) {
  const branches = o.branches.flatMap((b) =>
    b.slice(2).map((l) => ({ san: lineKey(o, b, l), name: b[1] + ' · ' + l[0] })),
  )
  const lines = [
    { san: o.base, name: 'The setup' },
    branches[0],
    branches[2],
    branches[1],
    branches[3],
  ]
  const cards = lines.flatMap((line, i) =>
    (i ? [6, 8] : [0, 2, 4]).map((ply) => ({ ...line, ply })),
  )
  return cards.map((card, id) => ({ ...card, id }))
}
// Separate each reminder from the original encounter by a different idea.
const italianSequence = [
  0, 1, 2, 3, 4, 1, 5, 6, 2, 7, 8, 0, 9, 10, 1, 2, 0, 3, 7, 1, 5, 9, 2, 8, 4, 0, 10, 6,
]
let italianMemory
function italianSave() {
  if (italianMemory) return italianMemory
  try {
    const x = JSON.parse(localStorage.getItem(italianKey))
    if (
      x &&
      Array.isArray(x.queue) &&
      x.queue.every((i) => Number.isInteger(i) && italianIdeas[i]) &&
      Array.isArray(x.strength) &&
      Number.isInteger(x.index) &&
      x.index >= 0 &&
      x.index < x.queue.length
    )
      return (italianMemory = x)
  } catch {}
  return null
}
function saveItalian() {
  const s = session
  italianMemory = {
    queue: s.queue,
    index: s.index,
    strength: s.strength,
    help: s.help,
    assisted: s.assisted,
    after: stageName === 'guideAfter',
    passed: s.passed,
  }
  try {
    localStorage.setItem(italianKey, JSON.stringify(italianMemory))
  } catch {
    s.temporary = true
  }
}
function startItalian(fresh = false) {
  stopSession()
  const saved = !fresh && italianSave()
  const s = (session = {
    mode: 'italian',
    cards: italianDeck(course),
    queue: [...italianSequence],
    strength: Array(11).fill(0),
    passed: [],
    index: 0,
    ...saved,
  })
  document.body.classList.add('italianLesson')
  italianPosition(!!saved)
  if (matchMedia('(max-width:820px)').matches) by('board').scrollIntoView({ block: 'start' })
}
function italianPosition(resume = false) {
  const s = session,
    id = s.queue[s.index]
  const card = (s.card = s.cards[id])
  s.review = s.queue.indexOf(id) < s.index
  s.feedback = ''
  s.miss = null
  s.reply = null
  if (!resume) {
    s.assisted = false
    s.help = s.review ? Math.max(0, 3 - s.strength[id]) : 3
    // The last round tests independent recall.
    if (s.index >= 17) s.help = 0
  }
  const after = resume && s.after
  stageName = after ? 'guideAfter' : 'guideMove'
  setLessonBoard(card.san, card.ply + Number(after))
  if (!resume && at && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    animateStudy(moves[at - 1])
  saveItalian()
  lessonPanel()
}
function italianArrow() {
  const s = session
  for (const node of by('board').querySelectorAll('.guidedPiece'))
    node.classList.remove('guidedPiece')
  if (stageName === 'guideAfter') {
    const ray = italianIdeas[s.card.id][4]
    return { from: ray.slice(0, 2), to: ray.slice(2) }
  }
  if (stageName !== 'guideMove') return null
  const m = moves[at]
  if (!m) return null
  if (s.help === 2)
    by('board')
      .querySelector('[data-square="' + m.from + '"]')
      ?.classList.add('guidedPiece')
  return s.help === 3 ? m : null
}
function italianAttempt(m, dropped) {
  const s = session,
    id = s.card.id
  if (s.worker) dispose(s.worker)
  s.worker = null
  s.miss = s.reply = null
  s.feedback = ''
  resetStudy()
  if (m.lan !== moves[at].lan) {
    s.assisted = true
    s.help = Math.min(3, s.help + 1)
    wrongStudy = m
    s.miss = m
    stageName = 'guideWrong'
    saveItalian()
    board(true)
    animateStudy(m, dropped)
    const alternatives = {
      d2d4: id
        ? 'That challenges the center straight away. Try the plan above instead.'
        : 'That’s a good way to start a queen’s pawn opening. For the Italian, free the bishop next to your king.',
      f1b5: 'That’s the Ruy Lopez. It attacks the knight. In the Italian we want the pawn beside the king instead.',
      c2c3: 'That prepares a bigger pawn push. Here we’re practicing how to protect the center pawn right away.',
      d2d3: 'That keeps the center solid. This time we’re practicing a more active plan.',
      f3g5: 'That starts an attack. This time we want to keep our own pawn safe first.',
      e1g1: 'Castling is another plan. Look for the move that fits this lesson’s goal.',
    }
    const known = bookChoices.get(m.before)?.has(m.lan)
    s.feedback = known
      ? alternatives[m.lan] || 'That move belongs to another opening line. Try the plan above.'
      : 'Checking how Black can respond…'
    lessonPanel()
    returnStudyMove(m, 'guideMove')
    if (!known) checkItalianMove(s, m)
    return
  }
  stageName = 'guideAfter'
  at++
  s.strength[id] = s.assisted ? Math.max(0, s.strength[id] - 1) : Math.min(3, s.strength[id] + 1)
  if (s.assisted && !s.queue.slice(s.index + 1).includes(id)) s.queue.splice(s.index + 3, 0, id)
  if (!s.assisted && s.review && !s.passed.includes(id)) s.passed.push(id)
  if (id >= 3 && s.passed.includes(id) && s.passed.includes(id % 2 ? id + 1 : id - 1)) {
    mastered.add(s.card.san)
    saveMastery()
    scheduleLearned(s.card.san)
  }
  saveItalian()
  board(true)
  animateStudy(m, dropped)
  lessonPanel()
  if ([2, 4, 6, 8, 10].includes(id) && !s.review && audioReady())
    ring(ctx.currentTime + 0.26, 980, 1060, 0.33, 0.046)
}
async function checkItalianMove(s, m) {
  // The analysis may finish after the piece has already returned.
  const active = () => session === s && s.miss === m
  const line = moves.slice(0, at)
  let worker
  try {
    const { w } = await startEngine()
    worker = w
    if (!active()) return
    s.worker = w
    const before = await evaluate(w, line, 11)
    if (!active()) return
    const after = await evaluate(w, [...line, m], 11)
    if (!active()) return
    const loss = before.cp - after.cp
    if (loss < 60 || before.best === m.lan)
      s.feedback = 'That’s a playable move. Let’s try the idea we’re learning here.'
    else {
      s.reply = new Chess(m.after).move(after.best)
      s.feedback =
        (loss >= 180 ? 'Black has a strong reply. ' : 'This gives Black an opportunity. ') +
        (s.reply.captured
          ? 'Black can take your ' +
            word[s.reply.captured] +
            ' with the ' +
            word[s.reply.piece] +
            '.'
          : moveIdea(s.reply, m))
    }
  } catch {
    if (active()) s.feedback = 'That takes us away from our plan. Try the idea above.'
  } finally {
    if (worker) dispose(worker)
    if (s.worker === worker) s.worker = null
    if (active()) lessonPanel()
  }
}
function italianReply() {
  const s = session,
    m = s.miss
  resetStudy()
  stageName = 'guideReply'
  wrongStudy = m
  board(true)
  animateStudy(m)
  lessonPanel()
  lessonTimer = setTimeout(() => {
    if (session !== s) return
    const original = { moves, positions, at }
    wrongStudy = null
    moves = [...moves.slice(0, at), m, s.reply]
    positions = [initialFen, ...moves.map((v) => v.after)]
    at = moves.length
    board(true)
    animateStudy(s.reply)
    lessonTimer = setTimeout(() => {
      if (session !== s) return
      ;({ moves, positions, at } = original)
      wrongStudy = m
      board(true)
      animateStudy(s.reply, false, true)
      returnStudyMove(m, 'guideMove', SLIDE_MS + 100)
    }, 1550)
  }, 540)
}
function nextItalian() {
  const s = session
  if (++s.index < s.queue.length) return italianPosition()
  stageName = 'guideEnd'
  italianMemory = null
  try {
    localStorage.removeItem(italianKey)
  } catch {}
  if (audioReady()) ring(ctx.currentTime, 1120, 1160, 0.6, 0.07)
  paintArrows()
  lessonPanel()
}
function italianPanel(button) {
  const s = session,
    id = s.card.id
  const [goal, context, action, effect] = italianIdeas[id]
  const after = stageName === 'guideAfter',
    done = stageName === 'guideEnd'
  const count = Math.min(s.queue.length, s.index + Number(after))
  const ready = stageName === 'guideMove'
  const title = done
    ? 'Italian Game complete'
    : after
      ? '✓ ' + (s.assisted ? 'Good recovery' : 'Nicely played')
      : ready
        ? 'Your move'
        : stageName === 'guideReply'
          ? 'Black’s reply'
          : 'Let’s look at that'
  const message = done
    ? 'You can now build the Italian setup, protect your center, castle and attack with two pieces. Try a round without the arrows.'
    : after
      ? effect
      : !ready
        ? s.feedback
        : s.feedback ||
          (s.help === 0
            ? 'Find the move from memory.'
            : s.help < 3
              ? context
              : context + ' ' + action)
  let controls = ''
  if (done)
    controls =
      button('Practice from memory', () => startDrill(), 'go') +
      button('Learn again', () => startItalian(true), 'outline')
  else if (after) {
    const next = s.queue[s.index + 1]
    const label =
      next == null
        ? 'Finish lesson'
        : s.queue.indexOf(next) <= s.index
          ? 'Recall a position'
          : next === 3
            ? 'See Black’s first reply'
            : next % 2 && next >= 5
              ? 'Try another plan'
              : 'Continue'
    controls = button(label + ' →', nextItalian, 'go')
  } else if (ready) {
    if (s.help < 3)
      controls += button(
        'Hint',
        () => {
          s.help++
          s.feedback = ''
          s.assisted = true
          saveItalian()
          paintArrows()
          lessonPanel()
        },
        'outline',
      )
    if (s.reply) controls += button('Show reply', italianReply, 'outline')
    else if (at)
      controls += button('Replay last move', () => animateStudy(moves[at - 1]), 'studyLink')
  }
  return (
    '<div class="italianGuide">' +
    '<progress aria-label="Lesson progress" max="' +
    s.queue.length +
    '" value="' +
    count +
    '"></progress>' +
    '<h3>' +
    (done ? 'You’ve learned four variations' : goal) +
    '</h3>' +
    '<div class="guideCoach ' +
    (after || done ? 'guideSuccess' : '') +
    '">' +
    studyCoach(title, message) +
    '</div>' +
    '<div class="guideActions">' +
    controls +
    '</div>' +
    (s.temporary ? '<small>Progress is available in this tab only.</small>' : '') +
    '</div>'
  )
}
