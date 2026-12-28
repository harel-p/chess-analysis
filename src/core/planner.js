// Track a short rolling history for each motif separately from overall Elo.
export const motifs = [
  'fork',
  'pin',
  'skewer',
  'discoveredAttack',
  'attraction',
  'deflection',
  'backRankMate',
  'hangingPiece',
  'doubleCheck',
  'sacrifice',
  'mateIn1',
  'mateIn2',
  'endgame',
]
export function planPuzzle(pStats) {
  let { value, count, patterns, form } = pStats.skill
  let miss = form.slice(-2).join('') === '00'
  let recovery = miss || (form.length >= 4 && form.slice(-4).reduce((a, b) => a + b, 0) <= 1)
  let check = count >= 4 && count % 5 === 4
  let streak = pStats.streak
  let theme = 'mix',
    bias = 0
  // Revisit a tactic after intervening puzzles. A single lucky solve never promotes it.
  let options = Object.entries(patterns).filter(
    ([key, t]) => motifs.includes(key) && count - t.last >= 1 && count - t.last <= 14,
  )
  let proven = options.filter(([, t]) => t.recent.length >= 2 && t.recent.slice(-2).every(Boolean))
  if (proven.length && !check && !recovery && count % 2 === 0) options = proven
  if (
    options.length &&
    (check || count % 3 === 2 || recovery || (proven.length && count % 2 === 0))
  ) {
    let [key, t] = options.sort((a, b) => a[1].last - b[1].last)[0]
    theme = key
    let recent = t.recent.slice(-2)
    if (recent.length >= 2 && recent.every(Boolean)) bias = 170
    else if (!recent.at(-1)) bias = -140
  }
  let offset = recovery
    ? -260
    : check
      ? -180
      : Math.min(280, bias + Math.min(210, Math.max(0, streak - 1) * 60))
  let target = value + offset
  let bucket = Math.min(4, Math.max(0, Math.round((target - 900) / 300)))
  return { theme, difficulty: ['easiest', 'easier', 'normal', 'harder', 'hardest'][bucket], target }
}
export const goal = (l) =>
  320 + Math.round(390 * (1 - Math.exp(-(l - 1) / 18))) + ((l - 1) % 6) * 21
