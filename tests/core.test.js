import test from 'node:test'
import assert from 'node:assert/strict'
import { scoreMove, expectedPoints, accuracy, puzzleRating } from '../src/core/ratings.js'
import { planPuzzle, goal } from '../src/core/planner.js'
import { ask, dispose } from '../src/core/engine.js'
const grade = (cp, extra = {}) =>
  scoreMove({ before: { cp: 0 }, after: { cp }, sign: 1, best: false, ...extra })
test('equal position and mirrored score', () => {
  assert.equal(expectedPoints(0, 2000), 0.5)
  assert.deepEqual(grade(-250), grade(250, { sign: -1 }))
})
for (const [cp, rank] of [
  [0, 2],
  [-10, 3],
  [-30, 4],
  [-65, 7],
  [-120, 8],
  [-250, 10],
]) {
  test('classify cp ' + cp, () => assert.equal(grade(cp).rank, rank))
}
test('forced and opening moves take priority', () => {
  assert.equal(grade(0, { best: true, known: true }).rank, 5)
  assert.equal(accuracy([grade(0, { forced: true })]), null)
  assert.equal(accuracy([grade(-400, { forced: true }), grade(0)]), 100)
})
test('distinct great, brilliant and missed mate', () => {
  assert.equal(grade(0, { best: true, before: { cp: 0, alt: -200 } }).rank, 1)
  assert.equal(grade(100, { best: true, sacrifice: true }).rank, 0)
  const miss = grade(0, { before: { cp: 9997, mate: 3 } })
  assert.equal(miss.rank, 9)
  assert.equal(miss.cpLoss, null)
})
test('hint costs less than a miss and clean harder wins gain more', () => {
  const skill = { count: 3, value: 1200 }
  const rate = (won, hints, rating = 1200) => puzzleRating(skill, rating, won, hints)
  assert(rate(false, 0) < rate(true, 1) && rate(true, 1) < 1200)
  assert(rate(true, 0, 1650) > rate(true, 0))
})
test('recovery, calibration and streak selection', () => {
  const plan = (form, count) =>
    planPuzzle({ skill: { value: 1500, count, patterns: {}, form }, streak: 6 }).target
  assert(plan([0, 0], 6) < 1500)
  assert(plan([1, 1], 4) < 1500)
  assert(plan([1, 1], 6) > 1500)
  assert(goal(30) > goal(1))
})
test('multiple variations, black perspective, bounds and cleanup', async () => {
  const w = { postMessage() {} }
  const result = ask(w, [], 'bestmove', -1, null, () => {})
  w.onmessage({
    data: 'info depth 8 multipv 1 score cp 45 pv e7e5\ninfo depth 8 multipv 2 score cp 20 pv c7c5\ninfo depth 9 score cp 900 lowerbound pv d7d5\nbestmove e7e5',
  })
  const score = await result
  assert.deepEqual(
    score.choices.map((v) => v.cp),
    [-45, -20],
  )
  assert.equal(score.best, 'e7e5')
  assert.equal(w.onmessage, null)
})
test('cancel settles the pending search and does not overwrite a busy worker', async () => {
  const w = {
    postMessage() {},
    terminate() {
      this.done = true
    },
  }
  const first = ask(w, [], 'bestmove')
  await assert.rejects(ask(w, [], 'bestmove'), /busy/)
  dispose(w)
  await assert.rejects(first, /cancelled/)
  assert(w.done && !w.onerror && !w.onmessage)
})
test('failed post clears worker listeners', async () => {
  const w = {
    postMessage() {
      throw Error('offline')
    },
  }
  await assert.rejects(ask(w, ['uci'], 'uciok'), /offline/)
  assert.equal(w.onmessage, null)
})
