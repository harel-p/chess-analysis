// Independent rating-adjusted expected points. More experienced players convert smaller edges.
export function expectedPoints(cp, rating) {
  let scale = Math.max(165, Math.min(330, 350 - 0.068 * (rating || 1500)))
  return 1 / (1 + Math.exp(-cp / scale))
}

export function accuracy(rows) {
  const total = rows.reduce((sum, g) => sum + g.weight, 0)
  if (!total) return null
  const mean = (fn) => rows.reduce((sum, g) => sum + g.weight * fn(g.acc), 0) / total
  return Math.min(100, 0.75 * mean((v) => v) + 0.25 * Math.exp(mean(Math.log)))
}
export function scoreMove({ before: a, after: b, sign, best, forced, known, sacrifice, rating }) {
  const expected = (cp) => expectedPoints(cp, rating)
  const p = expected(sign * a.cp),
    q = expected(sign * b.cp)
  const loss = best ? 0 : Math.max(0, p - q)
  // Indices match the labels shown in the review panel. Priority matters.
  function classify() {
    if (forced) return 6
    if (known && loss < 0.05) return 5
    if (best) {
      if (sacrifice && q > 0.52) return 0
      if (a.alt != null && p - expected(sign * a.alt) > 0.13 && p > 0.4) return 1
      return 2
    }
    const lostMate = a.mate != null && sign * a.cp > 0 && b.mate == null && q < 0.9
    if (lostMate || (p > 0.8 && q < 0.57 && q > 0.36)) return 9
    if (loss >= 0.2) return 10
    if (loss >= 0.1) return 8
    if (loss >= 0.05) return 7
    if (loss >= 0.02) return 4
    return loss === 0 ? 2 : 3
  }
  const rank = classify()
  return {
    rank,
    best,
    cpLoss: a.mate != null || b.mate != null ? null : best ? 0 : Math.max(0, sign * (a.cp - b.cp)),
    weight: forced ? 0 : rank === 5 ? 0.4 : Math.max(0.25, 4 * p * (1 - p), loss),
    acc: 100 * Math.exp(-4.5 * loss),
  }
}
export function puzzleRating(skill, rating, won, hints) {
  const expected = 1 / (1 + 10 ** ((rating - skill.value) / 400))
  const k = skill.count < 8 ? 115 : skill.count < 25 ? 64 : 36
  const delta = won ? (hints ? -0.22 * expected : 1 - expected) : -expected
  return Math.max(100, Math.min(3500, skill.value + k * delta))
}
