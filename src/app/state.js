let idleEngine,
  gameDepth = 0
applyTheme()
document.getElementById('themeToggle').onclick = () => {
  savedTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  applyTheme()
  try {
    localStorage.setItem('chess-analysis-theme', savedTheme)
  } catch {}
}
const by = (id) => document.getElementById(id),
  esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
  files = 'abcdefgh'
const figures = {
  p: 'M16 34Q16 28 20 24C11 15 16 7 24 7S37 15 28 24Q32 28 32 34Z',
  r: 'M14 35L15 21 10 16V7H16V12H21V7H27V12H32V7H38V16L33 21 34 35ZM11 17H37M15 21H33',
  n: 'M9 35Q12 28 24 21L16 23 10 27 5 21 14 10 12 4 22 8Q39 7 39 35ZM19 14L17 15M26 12Q34 19 33 30',
  b: 'M13 35Q13 30 20 28Q5 20 24 5Q43 20 28 28Q35 30 35 35ZM17 13L24 21M18 28H30',
  q: 'M12 35L5 13 16 23 15 9 22 22 24 6 27 22 34 9 32 23 43 13 36 35ZM12 30Q24 26 36 30',
  k: 'M24 3V14M19 7H29M13 35C-2 17 12 11 20 18Q17 12 24 12Q31 12 28 18C36 11 50 17 35 35Z',
}
function piece(p) {
  let w = p === p.toUpperCase(),
    t = p.toLowerCase()
  return (
    '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="' +
    (w ? '#fffcf2' : '#252328') +
    '" stroke="#161419" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    figures[t] +
    '"/>' +
    (t === 'k' ? '<path fill="none" d="M20 18L24 27 28 18M12 30Q24 25 36 30"/>' : '') +
    '<path d="M11 35H37L41 41Q42 43 39 43H9Q6 43 7 41Z"/>' +
    (t === 'q'
      ? [
          [5, 12],
          [15, 8],
          [24, 5],
          [34, 8],
          [43, 12],
        ]
          .map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="2.5"/>')
          .join('')
      : '') +
    (!w
      ? '<path stroke="#aaa3a2" stroke-width="1.4" fill="none" d="M13 36H35 ' +
        ({
          n: 'M19 14L17 15M26 12Q34 19 33 30',
          b: 'M17 13L24 21',
          k: 'M20 18L24 27 28 18',
          r: 'M16 21H32',
          q: 'M14 30Q24 26 34 30',
        }[t] || '') +
        '"/>'
      : '') +
    '</g></svg>'
  )
}
const labels = [
    'Brilliant',
    'Great',
    'Best',
    'Excellent',
    'Good',
    'Book',
    'Forced',
    'Inaccuracy',
    'Mistake',
    'Miss',
    'Blunder',
  ],
  symbols = [
    '!!',
    '!',
    '★',
    '✓',
    '+',
    '<svg class="bookIcon" viewBox="0 0 24 24" aria-label="Book" role="img" fill="#fff8e6" stroke="#392c22" stroke-width="1.8" stroke-linejoin="round"><path d="M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20Z"/><path d="M12 6V21M4 8Q7 7 10 9M14 9Q17 7 20 8M4 12Q7 11 10 13M14 13Q17 11 20 12" fill="none" stroke-width="1.4"/></svg>',
    '→',
    '?!',
    '?',
    '×',
    '??',
  ],
  colors = [
    '#58c9ff',
    '#7cbcff',
    '#94d572',
    '#b1d995',
    '#adbf9c',
    '#d8b691',
    '#c5c7cc',
    '#fbda66',
    '#ffad65',
    '#ed9285',
    '#ff7070',
  ]
function badge(i) {
  return i == null
    ? ''
    : '<span class="badge" title="' +
        labels[i] +
        '" style="background:' +
        colors[i] +
        ';color:#16171a">' +
        symbols[i] +
        '</span>'
}
let home = true
let source = '',
  ratings = [0, 0],
  follow = false,
  liveScore = null
let moves = [],
  positions = [],
  names = ['White', 'Black'],
  at = 0,
  flip = false,
  summary = false,
  scores = [],
  grades = [],
  serial = 0,
  busy = false,
  result = ''
let preview = null,
  previewTimer = null,
  previewWorker = null,
  previewTick = 0,
  photos = ['', ''],
  photoSession = 0
const avatarCache = new Map()
let branch = null,
  selected = '',
  targets = [],
  response = null,
  trialError = '',
  trialId = 0,
  trialWorker,
  drag
function pathMoves() {
  if (preview) return preview.prefix.concat(preview.line.slice(0, preview.index))
  return branch ? moves.slice(0, branch.base).concat(branch.line) : moves.slice(0, at)
}
function currentFen() {
  if (puzzleMode && puzzle?.cursor != null)
    return puzzle.cursor === -1 ? puzzle.intro.before : positions[puzzle.cursor]
  if (preview) return preview.line[preview.index - 1]?.after || preview.line[0].before
  return branch ? branch.line.at(-1)?.after || positions[branch.base] : positions[at]
}
