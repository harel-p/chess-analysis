const savedKey = 'chess-analysis:reviews:1'
function readReviews() {
  const items = JSON.parse(localStorage.getItem(savedKey) || '[]')
  return Array.isArray(items) ? items : []
}
function saveReview() {
  if (!currentReview) return true
  try {
    let entry = {
      ...currentReview,
      names,
      result,
      scores,
      fen: positions.at(-1),
      plies: moves.length,
      opening: openingFor(moves) || currentReview.game?.opening,
      depth: gameDepth,
      engine: by('engine').textContent,
      date: Date.now(),
    }
    let items = [
      entry,
      ...readReviews().filter(
        (r) =>
          r.pgn !== entry.pgn ||
          r.origin !== entry.origin ||
          r.game?.white.username !== entry.game?.white.username ||
          r.game?.black.username !== entry.game?.black.username,
      ),
    ].slice(0, 50)
    while (items.length) {
      try {
        localStorage.setItem(savedKey, JSON.stringify(items))
        return true
      } catch (err) {
        if (err.name !== 'QuotaExceededError') throw err
        items.pop()
      }
    }
  } catch {}
  return false
}
const playerKey = 'chess-analysis:players:1'
function recentPlayers() {
  try {
    return JSON.parse(localStorage.getItem(playerKey) || '[]')
  } catch {
    return []
  }
}
const searchInput = by('user'),
  recentMenu = by('recentMenu')
let highlighted = -1
function hideRecent() {
  recentMenu.hidden = true
  highlighted = -1
  searchInput.setAttribute('aria-expanded', 'false')
  searchInput.removeAttribute('aria-activedescendant')
}
function showRecent(query = '') {
  hideRecent()
  const matches = recentPlayers().filter((p) =>
    p.u.toLowerCase().includes(query.trim().toLowerCase()),
  )
  if (!matches.length) return
  recentMenu.replaceChildren()
  matches.forEach(({ site, u }, i) => {
    let option = document.createElement('div')
    option.id = 'recentOption' + i
    option.setAttribute('role', 'option')
    option.setAttribute('aria-selected', 'false')
    option.innerHTML = '<span>' + esc(u) + '</span><small>' + esc(site) + '</small>'
    option.onclick = () => {
      hideRecent()
      by('platform').value = site
      searchInput.value = u
      by('search').requestSubmit()
    }
    recentMenu.append(option)
  })
  recentMenu.hidden = false
  searchInput.setAttribute('aria-expanded', 'true')
}
searchInput.onfocus = searchInput.onclick = () => showRecent()
searchInput.oninput = () => showRecent(searchInput.value)
recentMenu.onmousedown = (e) => e.preventDefault()
document.addEventListener(
  'pointerdown',
  (e) => {
    if (e.target !== searchInput && !recentMenu.contains(e.target)) hideRecent()
  },
  true,
)
searchInput.onblur = hideRecent
searchInput.onkeydown = (e) => {
  if (e.key === 'Escape') {
    hideRecent()
    e.stopPropagation()
    return
  }
  if (e.key === 'Enter' && highlighted >= 0) {
    e.preventDefault()
    recentMenu.children[highlighted].click()
    return
  }
  if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return
  if (recentMenu.hidden) showRecent()
  if (recentMenu.hidden) return
  e.preventDefault()
  let options = recentMenu.children,
    n = options.length
  options[highlighted]?.setAttribute('aria-selected', 'false')
  highlighted =
    e.key === 'ArrowDown' ? (highlighted + 1) % n : highlighted <= 0 ? n - 1 : highlighted - 1
  let active = options[highlighted]
  active.setAttribute('aria-selected', 'true')
  searchInput.setAttribute('aria-activedescendant', active.id)
  active.scrollIntoView({ block: 'nearest' })
}
function rememberPlayer(site, u) {
  let items = recentPlayers().filter(
    (p) => p.site !== site || p.u.toLowerCase() !== u.toLowerCase(),
  )
  try {
    localStorage.setItem(playerKey, JSON.stringify([{ site, u }, ...items].slice(0, 16)))
  } catch {}
}
function openingFor(line) {
  let san = line.slice(0, 32).map((m) => m.san)
  while (san.length) {
    let match = openings.get(san.join(' '))
    if (match) return match.replace(/^[A-E]\d\d /, '')
    san.pop()
  }
  return ''
}
function pgnField(pgn, key) {
  return pgn.match(new RegExp('\\[' + key + '\\s+"([^"]*)"\\]', 'i'))?.[1] || ''
}
function gameInfo(item) {
  let g = item.game || {},
    pgn = item.pgn,
    tc = g.time_control || pgnField(pgn, 'TimeControl'),
    type = g.time_class || ''
  let clock = '',
    parts = tc.match(/^(\d+)(?:\+(\d+))?$/)
  if (parts) {
    let base = +parts[1],
      inc = +parts[2] || 0,
      t = base + 40 * inc
    clock = (base % 60 ? timeLabel(base) : base / 60 + ' min') + (inc ? ' + ' + inc + 's' : '')
    if (!type) type = t < 180 ? 'bullet' : t < 600 ? 'blitz' : t < 1800 ? 'rapid' : 'classical'
  }
  let date = pgnField(pgn, 'UTCDate') || pgnField(pgn, 'Date'),
    time = pgnField(pgn, 'UTCTime') || '00:00:00'
  let stamp =
    g.end_time * 1000 || Date.parse(date.replaceAll('.', '-') + 'T' + time + 'Z') || item.date
  let reason = [g.status, g.white?.result, g.black?.result, pgnField(pgn, 'Termination')].join(' ')
  let end =
    /checkmated?|\bmate\b/i.test(reason) || /#\s*(1-0|0-1)?\s*$/.test(pgn)
      ? 'Checkmate'
      : /timeout|outoftime|on time|time forfeit|out of time/i.test(reason)
        ? 'Time'
        : /resign/i.test(reason)
          ? 'Resignation'
          : /stalemate/i.test(reason)
            ? 'Stalemate'
            : /abandon/i.test(reason)
              ? 'Abandoned'
              : ''
  return { item, stamp, type: type ? type[0].toUpperCase() + type.slice(1) : 'Other', clock, end }
}
function miniature(fen, black) {
  let cells = (fen || '')
    .split(' ')[0]
    .replaceAll('/', '')
    .replace(/\d/g, (n) => '.'.repeat(+n))
    .split('')
  if (cells.length !== 64 || cells.some((c) => !/[kqrbnp.]/i.test(c))) return ''
  if (black) cells.reverse()
  return cells.map((c) => '<i>' + (c === '.' ? '' : piece(c)) + '</i>').join('')
}
function gameCard(info, forget) {
  let { item: r, stamp, type, clock, end } = info,
    g = r.game,
    side = r.black ? 1 : 0
  let result = r.result,
    won = result === (side ? '0-1' : '1-0'),
    draw = result === '1/2-1/2',
    decisive = ['1-0', '0-1'].includes(result)
  let verdict = draw
    ? 'Draw'
    : !decisive
      ? '—'
      : !g
        ? won
          ? 'White wins'
          : 'Black wins'
        : won
          ? 'Win'
          : 'Loss'
  let row = document.createElement('article')
  row.className = 'matchCard'
  let players = [side, 1 - side]
    .map((i) => {
      let user = (i ? g?.black : g?.white)?.username || pgnField(r.pgn, i ? 'Black' : 'White')
      return (
        '<div class="matchPlayer"><i class="token ' +
        (i ? 'dark' : '') +
        '"></i><span class="name">' +
        profileLink(r.origin, user, r.names[i]) +
        '</span><b>' +
        (draw ? '½' : decisive ? (i === side ? +won : +!won) : '–') +
        '</b></div>'
      )
    })
    .join('')
  let date = stamp
    ? new Date(stamp).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : ''
  row.innerHTML =
    '<div class="mini" aria-hidden="true"></div><div class="matchBody"><div class="matchMeta"><span>' +
    esc([r.origin || 'PGN', type === 'Other' ? '' : type, clock].filter(Boolean).join(' · ')) +
    '</span><time>' +
    esc(date) +
    '</time></div>' +
    players +
    '<small class="matchNotes"></small></div><div class="matchAction"><b class="' +
    (decisive && g ? (won ? 'won' : 'lost') : '') +
    '">' +
    verdict +
    '</b><button class="go">' +
    (r.scores ? 'Review' : 'Analyze') +
    '</button></div>'
  function previewCard() {
    let fen = r.fen || g?.fen,
      n = r.plies,
      opening = r.opening || g?.opening || pgnField(r.pgn, 'Opening')
    if (!fen || !n) {
      try {
        let c = new Chess()
        c.loadPgn(r.pgn)
        fen = c.fen()
        let line = c.history()
        n = line.length
        opening = opening || openingFor(line.map((san) => ({ san })))
      } catch {}
    }
    row.querySelector('.mini').innerHTML = miniature(fen, r.black)
    let note = row.querySelector('.matchNotes')
    note.textContent = [n ? Math.ceil(n / 2) + ' moves' : '', end, opening]
      .filter(Boolean)
      .join(' · ')
    note.title = note.textContent
  }
  row._preview = previewCard
  row.querySelector('.go').onclick = () => {
    try {
      load(r.pgn, r.players, r.black, false, r.origin, r.elos, g, r.scores ? r : null)
    } catch {
      by('error').textContent = 'Could not open this game. Try a different game.'
    }
  }
  if (forget) {
    let remove = document.createElement('button')
    remove.className = 'forget'
    remove.textContent = '×'
    remove.title = 'Remove review'
    remove.setAttribute('aria-label', 'Remove review of ' + r.names.join(' vs '))
    remove.onclick = () => forget(r)
    row.querySelector('.matchAction').append(remove)
  }
  return row
}
let cardObserver
function catalog(box, items, forget) {
  cardObserver?.disconnect()
  let entries = items.map(gameInfo),
    limit = 12
  let oldSort = box.querySelector('.sortGames')?.value,
    oldType = box.querySelector('.gameType')?.value
  box.innerHTML =
    '<div class="gameFilters"><select class="sortGames" aria-label="Sort games"><option value="new">Newest first</option><option value="old">Oldest first</option><option value="type">Game type</option></select><select class="gameType" aria-label="Filter by game type"><option value="">All types</option></select><small class="total"></small></div><div class="results"></div><button class="moreGames">Show more games</button>'
  let sort = box.querySelector('.sortGames'),
    filter = box.querySelector('.gameType'),
    list = box.querySelector('.results'),
    more = box.querySelector('.moreGames')
  for (let type of [...new Set(entries.map((e) => e.type))].sort())
    filter.add(new Option(type, type))
  if (oldSort) sort.value = oldSort
  if (oldType && entries.some((e) => e.type === oldType)) filter.value = oldType
  if (typeof IntersectionObserver !== 'undefined')
    cardObserver = new IntersectionObserver(
      (rows, observer) => {
        for (let entry of rows)
          if (entry.isIntersecting) {
            observer.unobserve(entry.target)
            entry.target._preview()
          }
      },
      { rootMargin: '120px' },
    )
  function paint() {
    cardObserver?.disconnect()
    let matches = entries.filter((e) => !filter.value || e.type === filter.value)
    matches.sort(
      (a, b) =>
        (sort.value === 'type' ? a.type.localeCompare(b.type) : 0) ||
        (sort.value === 'old' ? a.stamp - b.stamp : b.stamp - a.stamp),
    )
    box.querySelector('.total').textContent =
      matches.length + (matches.length === 1 ? ' game' : ' games')
    list.replaceChildren()
    for (let entry of matches.slice(0, limit)) {
      let row = gameCard(entry, forget)
      list.append(row)
      if (cardObserver) cardObserver.observe(row)
      else row._preview()
    }
    more.hidden = limit >= matches.length
  }
  sort.onchange = filter.onchange = () => {
    limit = 12
    paint()
  }
  more.onclick = () => {
    limit += 12
    paint()
  }
  paint()
}
function showReviews() {
  let box = by('content'),
    items = []
  try {
    items.push(...readReviews())
  } catch {
    by('error').textContent = 'Saved reviews are unavailable in this browser.'
  }
  box.innerHTML =
    '<h3>Recent players</h3><div class="recent"></div><h3>Saved games</h3><div id="savedGames"></div><small>Up to 50 reviews in this browser. Results are shown for the first player listed.</small>'
  let people = recentPlayers()
  for (let r of items) {
    let u = (r.black ? r.game?.black : r.game?.white)?.username
    if (u && !people.some((p) => p.site === r.origin && p.u.toLowerCase() === u.toLowerCase()))
      people.push({ site: r.origin, u })
  }
  let recent = box.querySelector('.recent')
  for (let { site, u } of people.slice(0, 16)) {
    let btn = document.createElement('button')
    btn.innerHTML = esc(u) + ' <small>' + esc(site) + '</small>'
    btn.onclick = () => {
      by('platform').value = site
      by('user').value = u
      by('search').requestSubmit()
    }
    recent.append(btn)
  }
  if (!people.length) recent.textContent = 'Search for a player to see them here.'
  if (!items.length) {
    by('savedGames').textContent = 'Your completed reviews will appear here.'
    return
  }
  catalog(by('savedGames'), items, (r) => {
    try {
      localStorage.setItem(
        savedKey,
        JSON.stringify(readReviews().filter((item) => item.date !== r.date)),
      )
      showReviews()
    } catch {
      by('error').textContent = 'Could not update history.'
    }
  })
}
by('historyBtn').onclick = () => {
  modal('Review history', '')
  showReviews()
}
