const openings = new Map(
  Object.entries({
    e4: 'King’s Pawn Game',
    'e4 e5': 'Open Game',
    'e4 e5 Nf3': 'King’s Knight Opening',
    'e4 e5 Nf3 d6': 'Philidor Defense',
    'e4 e5 Nf3 Nc6 Bb5': 'Ruy Lopez',
    'e4 e5 Nf3 Nc6 Bc4': 'Italian Game',
    d4: 'Queen’s Pawn Game',
    'd4 d5 c4': 'Queen’s Gambit',
    'e4 c5': 'Sicilian Defense',
    'e4 c6': 'Caro-Kann Defense',
    'e4 e6': 'French Defense',
    Nf3: 'Zukertort Opening',
    c4: 'English Opening',
  }),
)
let openKey = null,
  wikiTask,
  wikiCache = new Map(),
  wikiAbort
const root = 'Chess Opening Theory',
  wiki = 'https://en.wikibooks.org'
function wikiLink(title) {
  return wiki + '/wiki/' + title.replaceAll(' ', '_').split('/').map(encodeURIComponent).join('/')
}
const guides = {
  '': [
    'White moves first. Try a central pawn move to open a diagonal for a bishop, or develop a knight to control the center.',
  ],
  e4: [
    'White’s pawn controls d5 and f5 and clears a path for the bishop on f1. White often plays Nf3 next, aiming to castle quickly. Black can meet White in the center with …e5 or challenge d4 from the flank with …c5.',
  ],
  'e4 e5': [
    'Both sides have opened a diagonal for their king’s bishop. Nf3 develops with a threat against e5. Black can defend with …Nc6 or counterattack with …Nf6.',
  ],
  'e4 c5': [
    'Black controls d4 from the side. If White plays Nf3 and d4, Black can trade a wing pawn for a central pawn and put a rook on the half-open c-file.',
  ],
  'e4 e6': [
    'Black prepares …d5. If White advances e5, Black can challenge the base of the pawn chain with …c5.',
  ],
  'e4 c6': [
    'Black prepares …d5 while leaving the c8 bishop a way out. White can take more space with d4.',
  ],
  'e4 d5': [
    'Black immediately attacks e4. After exd5 Qxd5, Nc3 develops a knight while attacking the queen.',
  ],
  'e4 e5 Nf3': [
    'The knight attacks e5 and helps White castle. Watch how Black answers the threat before choosing a square for the bishop.',
  ],
  'e4 e5 Nf3 Nc6': [
    'Black defends e5. White can attack its defender with Bb5 or put pressure on f7 with Bc4.',
  ],
  'e4 e5 Nf3 Nc6 Bb5': [
    'White puts pressure on the knight defending e5. Taking the knight immediately can let Black recover the pawn with a queen attack.',
  ],
  'e4 e5 Nf3 Nc6 Bc4': [
    'The bishop points at f7, a pawn defended only by the king. White can castle soon and prepare d4 with c3.',
  ],
  'e4 e5 Nf3 d6': [
    'The pawn protects e5 but limits the bishop on f8. White can challenge the center immediately with d4.',
  ],
  d4: [
    'The queen protects the pawn on d4. White controls e5 and can now develop the bishop on c1. Black often contests e5 with …Nf6 or plants a pawn on d5.',
  ],
  'd4 d5': [
    'White can use the c-pawn to challenge Black’s central pawn. Developing the dark-squared bishop first is another route.',
  ],
  'd4 d5 c4': [
    'White offers a flank pawn to draw the d5 pawn away from the center. Black can accept or reinforce d5 with …e6 or …c6.',
  ],
  'd4 Nf6': [
    'The knight stops White building a broad center with e4 right away. White can play c4 and Nc3 to support that advance.',
  ],
  c4: [
    'White controls d5 without committing either central pawn. A knight on c3 can increase that pressure.',
  ],
  Nf3: ['White develops a knight, covers e5 and keeps both central pawns flexible.'],
}
function guideHTML(san, key) {
  let prefix = san.slice()
  while (prefix.length && !guides[prefix.join(' ')]) prefix.pop()
  let line = prefix.map((m, i) => (i % 2 ? '' : i / 2 + 1 + '. ') + m).join(' ')
  let note = prefix.length || !san.length ? guides[prefix.join(' ')][0] : ''
  let replies = [
    ...new Set(
      book
        .map((row) => row.split(' '))
        .filter((row) => row.slice(0, san.length).join(' ') === key)
        .map((row) => row[san.length])
        .filter(Boolean),
    ),
  ]
  return (
    (line
      ? '<div class="lineName">' +
        (prefix.length < san.length ? 'Earlier in this line · ' : '') +
        esc(line) +
        '</div>'
      : '') +
    (note ? '<p>' + note + '</p>' : '') +
    (!preview && replies.length
      ? '<div class="lineName">Try a continuation</div>' +
        replies.map((m) => '<button class="reply" data-san="' + m + '">' + m + '</button>').join('')
      : '')
  )
}
by('reading').onclick = (e) => {
  let san = e.target.dataset.san
  if (!san || preview) return
  stopPlayback()
  let c = new Chess(currentFen())
  if (!c.moves().includes(san)) return
  let m = c.move(san)
  selectSquare(m.from)
  playSquare(m.to, m.promotion)
}
function opening() {
  if (puzzleMode || summary || (home && positions[0] !== initialFen)) return
  let san = pathMoves()
      .slice(0, 32)
      .map((m) => m.san),
    key = san.join(' ')
  if (key === openKey) return
  openKey = key
  clearTimeout(wikiTask)
  wikiAbort?.abort()
  let match = '',
    k = san.length
  for (; k; k--) {
    match = openings.get(san.slice(0, k).join(' '))
    if (match) break
  }
  let eco = match?.match(/^([A-E]\d\d) /)?.[1]
  by('eco').textContent = eco || 'Opening'
  by('opname').textContent = match
    ? match.replace(/^[A-E]\d\d /, '')
    : san.length
      ? 'Opening theory'
      : 'Starting position'
  by('openingName').textContent = (eco ? eco + ' · ' : '') + by('opname').textContent
  by('notes').title = 'Opening notes and Wikibooks'
  if (by('opening').hidden) return
  let titles = [root]
  san
    .slice(0, Math.min(22, Math.max(12, k + 2)))
    .forEach((m, i) =>
      titles.push(
        titles.at(-1) +
          '/' +
          (Math.floor(i / 2) + 1) +
          (i % 2 ? '...' : '. ') +
          m.replace(/[+#]+$/, ''),
      ),
    )
  let target = by('reading'),
    fallback = titles[k || 1] || titles[0]
  by('opening').scrollTop = 0
  target.innerHTML =
    guideHTML(san, key) +
    '<article id="wikiArticle"><a target="_blank" rel="noopener" href="' +
    wikiLink(fallback) +
    '">Read on Wikibooks ↗</a></article>'
  if (san.length) wikiTask = setTimeout(() => readBook(titles, key), 350)
}
async function readBook(titles, key) {
  let abort = (wikiAbort = new AbortController()),
    out = by('wikiArticle')
  let timeout = setTimeout(() => abort.abort(), 12000)
  async function query(params) {
    let r = await fetch(
      wiki +
        '/w/api.php?' +
        new URLSearchParams({ origin: '*', format: 'json', formatversion: 2, ...params }),
      { signal: abort.signal },
    )
    if (!r.ok) throw Error()
    return r.json()
  }
  try {
    if (titles.length === 2 && !wikiCache.has(titles[1]))
      wikiCache.set(titles[1], { title: titles[1] })
    let missing = titles.slice(1).filter((t) => !wikiCache.has(t))
    if (missing.length) {
      let { query: q } = await query({ action: 'query', titles: missing.join('|'), redirects: 1 })
      let pages = new Map(q.pages.map((p) => [p.title, p])),
        redir = new Map(
          [...(q.normalized || []), ...(q.redirects || [])].map((r) => [r.from, r.to]),
        )
      for (let title of missing) {
        let t = title
        for (let j = 0; j < 5 && redir.has(t); j++) t = redir.get(t)
        let p = pages.get(t)
        wikiCache.set(title, p?.pageid ? p : null)
      }
    }
    let pick = titles
      .slice(1)
      .reverse()
      .find((t) => wikiCache.get(t))
    if (!pick) return
    let page = wikiCache.get(pick)
    if (!page.paras) {
      let { parse } = await query({
        action: 'parse',
        ...(page.pageid ? { pageid: page.pageid } : { page: page.title, redirects: 1 }),
        prop: 'text',
        disableeditsection: 1,
      })
      let tpl = document.createElement('template')
      tpl.innerHTML = parse.text
      tpl.content
        .querySelectorAll(
          'table,nav,aside,footer,.navigation-not-searchable,.sistersitebox,script,style,sup,.navbox,.metadata,.mw-editsection,.noprint,figure,.thumb,.reflist',
        )
        .forEach((n) => n.remove())
      // Keep article prose and exclude navigation lists and link-only paragraphs.
      page.paras = [...tpl.content.querySelectorAll('p')]
        .filter((p) => {
          if (p.closest('li,dd,nav,aside,footer,[role="navigation"],.catlinks,.mw-references-wrap'))
            return false
          let prose = p.cloneNode(true)
          prose.querySelectorAll('a').forEach((n) => n.remove())
          return /[a-z]{3}/i.test(prose.textContent)
        })
        .map((p) => p.textContent.trim().replace(/\s+/g, ' '))
        .filter((t) => t.length > 22 && !t.startsWith('Position in Forsyth'))
    }
    if (key !== openKey) return
    let p = page.paras,
      link = wikiLink(page.title)
    if (!p.length) return
    out.innerHTML =
      '<div class="lineName">Wikibooks · ' +
      esc(pick.split('/').at(-1)) +
      '</div>' +
      p
        .slice(0, 2)
        .map((t) => '<p>' + esc(t) + '</p>')
        .join('') +
      (p.length > 2
        ? '<details><summary>Read more</summary>' +
          p
            .slice(2)
            .map((t) => '<p>' + esc(t) + '</p>')
            .join('') +
          '</details> '
        : '') +
      '<a target="_blank" rel="noopener" href="' +
      link +
      '">Wikibooks · ' +
      esc(pick.split('/').at(-1)) +
      ' ↗</a> <small> · <a target="_blank" rel="noopener" href="' +
      link +
      '?action=history">Contributors</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></small>'
    out.scrollTop = 0
  } catch {
  } finally {
    clearTimeout(timeout)
  }
}
async function openingNames() {
  await Promise.allSettled(
    [...'abcde'].map(async (letter) => {
      let r = await fetch(
        'https://cdn.jsdelivr.net/gh/lichess-org/chess-openings@master/' + letter + '.tsv',
        { signal: AbortSignal.timeout(12000) },
      )
      if (!r.ok) return
      for (let row of (await r.text()).trim().split('\n').slice(1)) {
        let [eco, name, pgn] = row.split('\t')
        if (pgn && /^[A-E]\d\d$/.test(eco))
          openings.set(pgn.replace(/\d+\.\s*/g, '').trim(), eco + ' ' + name)
      }
    }),
  )
  openKey = null
  opening()
}
