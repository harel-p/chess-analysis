pStats.practice ??= { solved: 0, streak: 0, best: 0, recent: [] }
// Local Elo estimate against the published puzzle rating, one result per puzzle.
pStats.skill ??= { value: 1200, count: 0, seen: [] }
function motifOf(p) {
  return motifs.find((m) => p.themes?.includes(m)) || ''
}
let learner = pStats.skill
learner.patterns ??= {}
learner.form ??= []
function rateWorld(won) {
  if (practiceMode || !puzzle || puzzle.previouslyRated || !Number.isFinite(puzzle.rating)) return
  let skill = pStats.skill
  if (skill.seen.includes(puzzle.id)) return
  puzzle.difference = puzzle.rating - skill.value
  let motif = motifOf(puzzle)
  let independent = Number(won && !puzzle.hints)
  skill.form = [...skill.form, independent].slice(-6)
  if (motif) {
    let track = (skill.patterns[motif] ??= { recent: [], last: 0 })
    track.recent = [...track.recent, independent].slice(-5)
    track.last = skill.count + 1
  }
  skill.value = puzzleRating(skill, puzzle.rating, won, puzzle.hints)
  skill.count++
  skill.seen.push(puzzle.id)
  savePuzzleStats()
}
function worldPlan() {
  return planPuzzle(pStats)
}
function displaySkill() {
  let skill = pStats.skill
  by('myRating').textContent = skill.count
    ? (skill.count < 8 ? 'Provisional · ' : 'Estimated · ') + Math.round(skill.value) + ' Elo'
    : 'Play a world puzzle to begin.'
  by('myCalibration').textContent =
    skill.count < 8 ? skill.count + ' / 8 calibration puzzles' : skill.count + ' rated puzzles'
}
function sessionStats() {
  return practiceMode ? pStats.practice : pStats
}
function showStats() {
  displaySkill()
  let stats = sessionStats()
  by('pSolved').textContent = stats.solved
  by('pBest').textContent = stats.best
}
function savePuzzleStats() {
  showStats()
  try {
    localStorage.setItem(progressKey, JSON.stringify(pStats))
    by('saveWarning').hidden = true
  } catch {
    by('saveWarning').hidden = false
  }
}
