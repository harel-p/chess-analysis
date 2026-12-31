import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { runInNewContext } from 'node:vm'

// Exercise the same shared UI scope used by the static build, without a browser.
const source = ['coach', 'lessons']
  .map((name) => readFileSync(new URL('../src/app/' + name + '.js', import.meta.url), 'utf8'))
  .join('\n;\n')
const { repertoire, openingIdea, lesson, diagram, reach, lineKey } = runInNewContext(
  source + ';({repertoire,openingIdea,lesson,diagram,reach,lineKey})',
  { Chess, files: 'abcdefgh', viewSide: null },
)
const notation = /\b(?:[KQRBN]?[a-h]x?[a-h]?[1-8]|[KQRBN]x[a-h][1-8]|O-O)\b/
for (const opening of repertoire) {
  test(opening.title + ' uses plain coaching and unobstructed arrows', () => {
    function checkRay(fen, ray) {
      const board = diagram(fen)
      assert(
        reach(board, ray.slice(0, 2)).includes(ray.slice(2)),
        opening.title + ' ' + fen + ' ' + ray,
      )
    }
    assert.doesNotMatch(opening.plan.text, notation)
    if (opening.plan.ray) checkRay(opening.fen, opening.plan.ray)
    for (const branch of opening.branches)
      for (const line of branch.slice(2)) {
        const game = new Chess()
        let prev
        for (const san of lineKey(opening, branch, line).split(' ')) {
          const m = game.move(san)
          const { text, ray } = openingIdea(m)
          assert.doesNotMatch(text, notation)
          assert.doesNotMatch(lesson(m, prev, { rank: 5 }), notation)
          // A move arrow illustrates the move just played. Other arrows explain the new position.
          if (ray !== m.lan && !(m.san === 'O-O' && ray === 'h1f1')) checkRay(m.after, ray)
          prev = m
        }
      }
  })
}
