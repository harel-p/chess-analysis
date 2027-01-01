import { chromium } from 'playwright'
import { Chess } from 'chess.js'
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

  const panel = page.locator('#study')
  const waitStudy = async (text) => panel.getByText(text, { exact: true }).first().waitFor()
  const step = async (key = 'ArrowRight') => page.keyboard.press(key)
  const occupied = async (sq) =>
    (await page.locator('#board [data-square="' + sq + '"] svg').count()) > 0
  const studyMove = async (lan, side = 'White') => {
    await waitStudy(side + ' to move')
    for (const sq of [lan.slice(0, 2), lan.slice(2)])
      await click('#board [data-square="' + sq + '"]')
  }
  assert.equal(await panel.locator('.openingCard').count(), 10)
  await studyClick('Gambits')
  assert.equal(await panel.locator('.openingCard').count(), 5)
  await studyClick('Black')
  assert.equal(await panel.locator('.openingCard').count(), 3)
  assert.match(await panel.innerText(), /Benko Gambit/)
  await studyClick('All openings')
  assert.equal(await panel.locator('.openingCard').count(), 10)
  await studyClick('White')
  await drawKnight()
  await page.locator('#board [data-square="c3"]').click({ button: 'right' })
  assert.equal(await page.locator('#annotations g, #board .redMark').count(), 0)
  await studyClick('Italian Game')
  assert(await occupied('c4'))
  const activeOpening = panel.locator('.openingCard[aria-pressed="true"]')
  assert.equal(await panel.locator('.openingCard').count(), 10)
  assert.match(await activeOpening.innerText(), /Italian Game/)
  await studyClick('London System')
  assert.match(await activeOpening.innerText(), /London System/)
  assert(await occupied('f4'))
  assert(!(await occupied('c4')))
  await drawKnight()
  assert.equal(await page.locator('#annotations g').count(), 0)
  await studyClick('Italian Game')
  assert.match(await panel.innerText(), /quick attacks/)
  assert.equal(await panel.locator('.studySteps').count(), 0)
  assert.doesNotMatch(await panel.innerText(), /\b[a-h][1-8]\b/)
  await waitStudy('Learn')
  const mode = (name) => panel.getByRole('button', { name, exact: true }).click()
  const exitMode = () => panel.locator('.studyTop button').click()
  await mode('Learn')
  assert.equal(await panel.locator('button').filter({ hasText: 'Hint' }).count(), 0)
  assert.equal(await page.locator('#annotations g').count(), 1)
  await waitStudy('Your move')
  const guideMove = async (lan) => {
    for (const sq of [lan.slice(0, 2), lan.slice(2)])
      await click('#board [data-square="' + sq + '"]')
  }
  await guideMove('d2d4')
  const miss = page.locator('#board [data-square="d4"]:has(.studyMiss)')
  await miss.waitFor()
  assert.equal(
    await miss.evaluate((el) => getComputedStyle(el).backgroundColor),
    'rgb(169, 175, 179)',
  )
  assert.equal(await panel.getByRole('button', { name: 'Try again' }).count(), 0)
  assert.equal(await panel.locator('.guideCount').count(), 0)
  assert.equal(await panel.getByRole('progressbar').count(), 1)
  assert.match(await panel.innerText(), /queen’s pawn/)
  await miss.waitFor({ state: 'detached' })
  assert(await occupied('d2'))
  await guideMove('e2e4')
  await waitStudy('Continue →')
  assert(!(await occupied('e5')))
  assert.match(await panel.innerText(), /open diagonal/)
  await exitMode()
  await mode('Continue learning')
  await mode('Continue →')
  await waitStudy('Your move')
  assert(await occupied('e5'))
  await exitMode()
  const historyKey = 'chess-analysis:reviews:1'
  await page.evaluate(
    (key) =>
      localStorage.setItem(
        key,
        JSON.stringify([
          {
            game: { white: { username: 'TestPlayer' } },
            black: false,
            origin: 'Lichess',
            pgn: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. a3 *',
            scores: [null, null, null, null, null, null, { best: 'c2c3', cp: 25 }, { cp: -175 }],
          },
        ]),
      ),
    historyKey,
  )
  await mode('Train')
  await mode('Hint')
  assert(await page.locator('#annotations path').count())
  const trainLine = async (lan) => {
    await waitStudy('Your move')
    await click('#board [data-square="' + lan.slice(0, 2) + '"]')
    await click('#board [data-square="' + lan.slice(2) + '"]')
  }
  await click('#board [data-square="e2"]')
  await click('#board [data-square="e4"]')
  const targets = {
    'Quiet center': ['d2d3', 'e1g1'],
    'Central break': ['c2c3', 'd2d4'],
    'Steady development': ['d2d3', 'e1g1'],
    'Double attack': ['f3g5', 'e4d5'],
  }
  const name = (await panel.locator('h3').innerText()).split(' · ')[1]
  for (const lan of ['g1f3', 'f1c4', ...targets[name]]) await trainLine(lan)
  await waitStudy('Good recovery')
  assert.match(await panel.innerText(), /Review in 10 min/)
  await studyClick('Practice mistakes')
  assert.match(await panel.innerText(), /TestPlayer/)
  await click('#board [data-square="c2"]')
  await click('#board [data-square="c3"]')
  await waitStudy('Nicely played')
  await exitMode()
  await mode('Play')
  const arena = new Chess()
  for (const m of ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4']) arena.move(m)
  for (let turn = 0; turn < 5; turn++) {
    await panel.getByText('Your move', { exact: true }).waitFor({ timeout: 20000 })
    if (!turn) assert.match(await panel.innerText(), /saved game/)
    const last = await page
      .locator('#board .last')
      .evaluateAll((nodes) => nodes.map((n) => n.dataset.square))
    const reply = arena
      .moves({ verbose: true })
      .find((m) => last.includes(m.from) && last.includes(m.to))
    arena.move(reply.lan)
    const choice = arena.moves({ verbose: true }).find((m) => !m.promotion && !m.san.endsWith('#'))
    await click('#board [data-square="' + choice.from + '"]')
    await click('#board [data-square="' + choice.to + '"]')
    arena.move(choice.lan)
  }
  await waitStudy('Round complete')
  await exitMode()
  await page.evaluate((key) => localStorage.removeItem(key), historyKey)
  await step()
  await waitStudy('White moves the pawn')
  assert(await occupied('e4'))
  const shaft = page.locator('#annotations path').first()
  const tailX = await shaft.evaluate((path) => path.getPointAtLength(0).x)
  assert(Math.abs(tailX - (550 - 40 / Math.sqrt(2))) < 0.01)
  async function drawKnight() {
    await page.locator('#board [data-square="b1"]').hover()
    await page.mouse.down({ button: 'right' })
    await page.locator('#board [data-square="c3"]').hover()
    await page.mouse.up({ button: 'right' })
  }
  await drawKnight()
  assert.equal(await page.locator('#annotations g').count(), 1)
  assert.match(await panel.innerText(), /path for the bishop/)
  await step('ArrowLeft')
  assert(await occupied('e2'))
  for (let i = 0; i < 5; i++) await step()
  assert(await occupied('c4'))
  await step()
  await waitStudy('White to move')
  await drawKnight()
  assert.match(await shaft.getAttribute('d'), /^M150 710 L150 550 L/)
  await studyMove('d2d4')
  await page.locator('#board .studyMiss').waitFor()
  assert.match(await panel.innerText(), /solid move/)
  assert(await occupied('d4'))
  await page.locator('#board .studyMiss').waitFor({ state: 'detached' })
  assert(await occupied('d2'))
  for (const m of ['e2e4', 'g1f3', 'f1c4']) await studyMove(m)
  for (let i = 0; i < 3; i++) {
    await waitStudy('Find the move you practiced.')
    await studyMove((await occupied('e2')) ? 'e2e4' : (await occupied('g1')) ? 'g1f3' : 'f1c4')
    await waitStudy(i === 2 ? 'Setup learned ✓' : 'Correct ✓')
  }
  await waitStudy('Next →')
  assert.match(await panel.innerText(), /variation 1 of 4/i)
  const plans = {
    'Quiet center': ['d2d3', 'e1g1'],
    'Central break': ['c2c3', 'd2d4'],
    'Steady development': ['d2d3', 'e1g1'],
    'Double attack': ['f3g5', 'e4d5'],
  }
  const title = await panel.locator('h3').first().textContent()
  const line = plans[title.split(' · ')[1]]
  await studyClick('Next')
  await step()
  await step()
  await studyClick('Your turn')
  for (const m of line) await studyMove(m)
  for (let i = 0; i < 2; i++) {
    await waitStudy('Find the move you practiced.')
    await studyMove((await occupied(line[0].slice(0, 2))) ? line[0] : line[1])
    await waitStudy(i === 1 ? 'Variation complete ✓' : 'Correct ✓')
  }
  await waitStudy('Next →')
  assert.match(await panel.innerText(), /variation 2 of 4/i)
  await page.reload()
  await studyClick('Gambits')
  await studyClick('All openings')
  assert.match(await panel.innerText(), /1 \/ 4/)
  await studyClick('Black')
  await studyClick('Caro-Kann')
  await waitStudy('Learn')
  await step()
  await waitStudy('White moves the pawn')
  for (let i = 0; i < 4; i++) await step()
  await studyMove('c7c6', 'Black')
  await studyMove('d7d5', 'Black')
  await waitStudy('Find the move you practiced.')
  await studyClick('Hint')
  assert((await page.locator('#annotations path').count()) > 0)
  await click('#analysisLink')
  await page.goBack()
  await page.locator('#study .openingFilter').waitFor()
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
