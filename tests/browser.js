import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  page.on('console', (m) => {
    if (m.type() === 'warning') console.warn(m.text().slice(0, 180))
  })
  page.setDefaultTimeout(7000)
  const root = 'http://localhost:4173/chess-analysis/'
  await page.route('**/*', (route) => {
    const url = route.request().url()
    if (url.startsWith(root)) return route.fulfill({ path: 'index.html', contentType: 'text/html' })
    const headers = { 'access-control-allow-origin': '*' }

    const sf = url.match(/\/(stockfish-19-lite-single\.(js|wasm))$/)
    if (sf)
      return route.fulfill({
        headers,
        path: 'node_modules/stockfish/bin/' + sf[1],
        contentType: sf[2] === 'js' ? 'application/javascript' : 'application/wasm',
      })
    return route.fulfill({ headers, status: 404, body: '' })
  })
  await page.goto(root)
  const click = (s) => page.locator(s).click()
  await page.waitForSelector('#beginPosition:enabled')
  assert.equal(await page.locator('#board [data-square]').count(), 64)
  await click('#studyLink')
  const studyClick = async (name) =>
    page.locator('#study button').filter({ hasText: name }).first().click()
  const studyMove = async (lan) => {
    await page
      .locator('#study h3')
      .filter({ hasText: /Play |to move$/ })
      .waitFor()
    for (const sq of [lan.slice(0, 2), lan.slice(2, 4)])
      await click('#board [data-square="' + sq + '"]')
  }
  assert.equal(await page.locator('#study .mini').count(), 4)
  await studyClick('Italian Game')
  assert.match(await page.innerText('#study .planCoach'), /f7/)
  assert.equal(await page.locator('#board [data-square="c4"] svg').count(), 1)
  assert((await page.locator('#annotations path').count()) > 0)
  await studyClick('Replay setup')
  await studyClick('Show final position')
  await studyClick('Learn setup')
  assert.equal(await page.locator('#annotations path').count(), 0)
  await studyMove('d2d4')
  assert.match(await page.innerText('#study'), /is legal/)
  const italian = ['e2e4', 'g1f3', 'f1c4', 'd2d3', 'e1g1']
  for (const m of italian.slice(0, 3)) await studyMove(m)
  const setupAnswer = async () =>
    (await page.locator('#board [data-square="e2"] svg').count())
      ? 'e2e4'
      : (await page.locator('#board [data-square="g1"] svg').count())
        ? 'g1f3'
        : 'f1c4'
  await studyClick('Practice positions')
  await studyClick('Hint')
  assert(await page.locator('#annotations path').count())
  const first = await setupAnswer()
  for (let i = 0; i < 4; i++) {
    const answer = await setupAnswer()
    if (i === 3) assert.equal(answer, first)
    await studyMove(answer)
    await studyClick(i === 3 ? 'Continue' : 'Next position')
  }
  const plans = {
    'Quiet center': ['d2d3', 'e1g1'],
    'Central break': ['c2c3', 'd2d4'],
    'Steady development': ['d2d3', 'e1g1'],
    'Attack f7': ['f3g5', 'e4d5'],
  }
  const seen = new Set()
  for (const label of ['Face first reply', 'Face second reply']) {
    await studyClick(label)
    const [reply, plan] = (await page.textContent('#study .studyKicker')).split(' · ')
    seen.add(reply)
    for (const m of plans[plan]) await studyMove(m)
  }
  assert.equal(seen.size, 2)
  await studyClick('Practice positions')
  for (let i = 0; i < 7; i++) {
    const topic = await page.locator('#study h3').first().textContent()
    if (topic === 'Setup') await studyMove(await setupAnswer())
    else {
      const [a, b] = plans[topic]
      const start = await page.locator('#board [data-square="' + a.slice(0, 2) + '"] svg').count()
      await studyMove(start ? a : b)
    }
    await studyClick(i === 6 ? 'Continue' : 'Next position')
  }
  assert.match(await page.innerText('#study'), /Both replies covered/)
  const completed = () => JSON.parse(localStorage.getItem('chess-analysis:openings:1')).length
  assert.equal(await page.evaluate(completed), 2)
  await studyClick('Explore lines')
  await studyClick('Bc5')
  await studyClick('Quiet center')
  for (const m of italian.slice(3)) await studyMove(m)
  await studyClick('Play from memory')
  assert.equal(await page.locator('#annotations path').count(), 0)
  for (const m of italian) await studyMove(m)
  assert.match(await page.innerText('#study'), /Played from memory/)
  await page.reload()
  assert.match(await page.innerText('#study'), /[23] \/ 4/)
  await studyClick('Black')
  await studyClick('Caro-Kann')
  assert.equal(await page.locator('#annotations path').count(), 0)
  assert.match(await page.innerText('#study .planCoach'), /c6/)
  await studyClick('Learn setup')
  await studyMove('c7c6')
  await studyMove('d7d5')
  await studyClick('Explore lines')
  await studyClick('Advance')
  await studyClick('Bishop first')
  await studyMove('c8f5')
  await studyMove('e7e6')
  await studyClick('Play from memory')
  await studyClick('Hint')
  assert((await page.locator('#annotations path').count()) > 0)
  await click('#analysisLink')
  await page.goBack()
  await page.locator('#study .studyTabs').waitFor()
  await click('#analysisLink')
  await click('#beginPosition')
  await page.waitForSelector('#choices button:nth-child(3):visible', { timeout: 20000 })
  await click('#suggest')
  await page.waitForSelector('#playedLine button')
  await click('#positionHome')
  await click('#paste')
  await page.fill('#pgn', '[White "Ada"]\n[Black "Ben"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1')
  const start = performance.now()
  await click('#import')
  await page.waitForSelector('#start:enabled', { timeout: 30000 })
  console.log(
    'Review ready in',
    Math.round(performance.now() - start),
    'ms',
    await page.textContent('#engine'),
  )
  assert.match(await page.textContent('#acc0'), /%/)
  const cached = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('chess-analysis:reviews:1')),
  )
  assert.equal(cached[0].scores.length, 5)
  assert.equal(cached[0].scores.at(-1).mate, 0)
  await click('#start')
  assert.equal(await page.locator('#annotations path').count(), 0)
  await click('[data-nav="next"]')
  await click('[data-nav="last"]')
  for (const [result, winner, loser] of [
    ['1-0', 'e1', 'e8'],
    ['0-1', 'e8', 'e1'],
  ]) {
    await click('#paste')
    await page.fill(
      '#pgn',
      `[Result "${result}"]\n[Termination "Won by resignation"]\n\n1. e4 e5 ${result}`,
    )
    await click('#import')
    await page.waitForSelector('#start:enabled', { timeout: 30000 })
    const win = page.locator(`#board [data-square="${winner}"].victor [aria-label="Winner"] svg`)
    const loss = page.locator(
      `#board [data-square="${loser}"].defeated [aria-label="Resigned"] svg`,
    )
    assert((await win.isVisible()) && (await loss.isVisible()))
    await click('#flip')
    assert((await win.isVisible()) && (await loss.isVisible()))
    await click('#start')
    assert.equal(await page.locator('#board .seal').count(), 0)
    await click('[data-nav="last"]')
    await loss.waitFor({ state: 'visible' })
    await click('[data-nav="prev"]')
    assert.equal(await page.locator('#board .seal').count(), 0)
  }
  await click('#puzzleLink')
  await page.waitForSelector('#terrain .mapHit')
  await page.locator('#terrain').evaluate((el) => (el.scrollTop -= 780))
  await page.waitForSelector('#returnLevel')
  assert(await page.isVisible('#startPuzzles'))
  const arrow = await page.locator('#returnLevel').boundingBox()
  const glyph = await page.locator('#returnLevel svg').boundingBox()
  for (const [axis, size] of [
    ['x', 'width'],
    ['y', 'height'],
  ])
    assert(Math.abs(arrow[axis] + arrow[size] / 2 - glyph[axis] - glyph[size] / 2) < 1)
  await click('#returnLevel')
  await page.waitForSelector('#returnLevel', { state: 'hidden' })
  await click('#startPuzzles')
  await page.waitForSelector('#pHint:enabled')
  await click('#pHint')
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 })
    const board = await page.locator('#board').boundingBox()
    assert(board.x >= 0 && board.x + board.width <= width + 1)
    for (const id of ['flip', 'sound']) {
      const rect = await page.locator('#' + id).boundingBox()
      assert(rect.y + rect.height <= board.y + 1)
    }
  }
  const progress = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('chess-analysis:puzzles:1')))
  const attempt = (await progress()).pending.world
  assert.equal(attempt.hints, 1)
  await page.reload()
  await click('#startPuzzles:enabled')
  await page.waitForSelector('#pHint:enabled')
  assert.equal((await progress()).pending.world.data.id, attempt.data.id)
  for (const move of attempt.data.solution.filter((_, i) => i % 2 === 0)) {
    await page.waitForSelector('#pHint:enabled')
    for (const sq of [move.slice(0, 2), move.slice(2, 4)])
      await click('#board [data-square="' + sq + '"]')
  }
  await page.waitForSelector('#pNext')
  assert.equal((await progress()).solved, 1)
  assert.deepEqual(errors, [])
  console.log('Passed review, navigation, map, fallback puzzle, hint and responsive controls')
} finally {
  await browser.close()
}
