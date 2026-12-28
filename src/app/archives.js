let lookup = 0
function modal(title, html) {
  stopPlayback()
  by('refreshGames').hidden = true
  lookup++
  by('heading').textContent = title
  by('error').textContent = ''
  by('content').innerHTML = html
  if (!by('modal').open) by('modal').showModal()
  by('modal').scrollTop = 0
}
by('paste').onclick = () => {
  modal(
    'Import a game',
    '<textarea id="pgn" rows="10" placeholder="Paste one completed game in PGN format"></textarea><button class="go" id="import">Analyze PGN</button>',
  )
  by('import').onclick = () => {
    try {
      load(by('pgn').value)
    } catch (e) {
      by('error').textContent =
        'Check your PGN and connection. Use one standard game from the starting position.'
    }
  }
}
async function api(path, fresh = false) {
  let r = await fetch(
    'https://api.chess.com/pub/player/' + path + (fresh ? '?refresh=' + Date.now() : ''),
    {
      cache: path.includes('/games/') ? 'no-store' : 'default',
      signal: AbortSignal.timeout(30000),
    },
  )
  if (!r.ok)
    throw Error(
      r.status === 404
        ? 'Username not found.'
        : r.status === 429
          ? 'Please wait a minute before searching again.'
          : 'Chess.com is unavailable.',
    )
  return r.json()
}
function showGames(games, u, box) {
  let origin = by('platform').value,
    saved = []
  try {
    saved = readReviews()
  } catch {}
  let rows = games.map((g) => {
    let black = (g.black.id || g.black.username).toLowerCase() === u,
      players = [g.white, g.black].map(displayPlayer)
    let result = g.white.result === 'win' ? '1-0' : g.black.result === 'win' ? '0-1' : '1/2-1/2'
    let match = saved.find(
      (r) =>
        r.origin === origin &&
        r.pgn === g.pgn &&
        r.game?.white.username === g.white.username &&
        r.game?.black.username === g.black.username,
    )
    return {
      ...match,
      game: g,
      origin,
      pgn: g.pgn,
      black,
      players,
      names: players,
      elos: [g.white.rating, g.black.rating],
      result,
    }
  })
  if (rows.length) catalog(box, rows)
}
function displayPlayer(p) {
  return p.username + (p.rating ? ' (' + p.rating + ')' : '')
}
function lichessGame(g) {
  if (
    g.variant !== 'standard' ||
    !g.moves ||
    ['created', 'started', 'aborted', 'noStart'].includes(g.status)
  )
    return null
  function side(color) {
    let p = g.players[color]
    return {
      username:
        p.user?.name || p.user?.id || (p.aiLevel ? 'Stockfish level ' + p.aiLevel : 'Anonymous'),
      id: p.user?.id,
      rating: p.rating,
      result: g.winner ? (g.winner === color ? 'win' : 'loss') : 'draw',
    }
  }
  let result = g.winner === 'white' ? '1-0' : g.winner === 'black' ? '0-1' : '1/2-1/2'
  let san = g.moves
    .trim()
    .split(/\s+/)
    .map((m, i) => (i % 2 ? m : i / 2 + 1 + '. ' + m))
    .join(' ')
  return {
    status: g.status,
    opening: g.opening?.name,
    white: side('white'),
    black: side('black'),
    pgn: '[Result "' + result + '"]\n\n' + san + ' ' + result,
    end_time: (g.lastMoveAt || g.createdAt) / 1000,
    time_class: g.speed,
    clocks: g.clocks,
    time_control: g.clock ? g.clock.initial + '+' + g.clock.increment : null,
  }
}
function refreshControl(id, fetchLatest) {
  let btn = by('refreshGames'),
    notice = by('refreshNote')
  btn.hidden = false
  btn.disabled = false
  btn.onclick = async () => {
    if (id !== lookup || btn.disabled) return
    btn.disabled = true
    by('error').textContent = ''
    notice.textContent = 'Checking for new games…'
    try {
      await fetchLatest()
      if (id !== lookup) return
      notice.textContent =
        'Checked ' +
        new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
          second: '2-digit',
        }) +
        ' · New games may take a moment to appear.'
      by('modal').scrollTop = 0
    } catch (e) {
      if (id === lookup)
        notice.textContent = e.name === 'Error' ? e.message : 'Could not refresh. Please try again.'
    } finally {
      if (id === lookup) btn.disabled = false
    }
  }
  return btn
}
async function lichessArchive(u, id) {
  by('content').innerHTML =
    '<small id="refreshNote" role="status">Completed standard games</small><div id="games"></div><button id="older">Load older games</button>'
  let box = by('games'),
    more = by('older'),
    until = null,
    seen = new Set(),
    loaded = []
  let refresh = refreshControl(id, () => nextPage(true))
  async function nextPage(fresh = false) {
    refresh.disabled = more.disabled = true
    more.textContent = 'Loading games…'
    by('error').textContent = ''
    try {
      let params = new URLSearchParams({
        max: 30,
        sort: 'dateDesc',
        moves: true,
        ongoing: false,
        finished: true,
        clocks: true,
        evals: false,
        opening: true,
        perfType: 'ultraBullet,bullet,blitz,rapid,classical,correspondence',
      })
      if (fresh) params.set('until', Date.now())
      else if (until) params.set('until', until)
      let r = await fetch(
        'https://lichess.org/api/games/user/' + encodeURIComponent(u) + '?' + params,
        {
          cache: 'no-store',
          headers: { Accept: 'application/x-ndjson' },
          signal: AbortSignal.timeout(30000),
        },
      )
      if (!r.ok)
        throw Error(
          r.status === 404
            ? 'Lichess username not found.'
            : r.status === 429
              ? 'Please wait one minute before searching Lichess again.'
              : 'Lichess could not return games.',
        )
      let raw = await r.text()
      if (id !== lookup) return
      let batch = raw
        .split(/\r?\n/)
        .filter((t) => t.trim())
        .map((t) => JSON.parse(t))
      let games = []
      for (let g of batch) {
        if (seen.has(g.id)) continue
        let game = lichessGame(g)
        seen.add(g.id)
        if (game) games.push(game)
      }
      rememberPlayer('Lichess', u)
      loaded.push(...games)
      if (loaded.length) showGames(loaded, u, box)
      if (!fresh || !until) {
        until = batch.at(-1)?.createdAt - 1
        more.hidden = batch.length < 30 || !until
      }
      if (!loaded.length) box.textContent = 'No completed standard games found.'
    } catch (e) {
      if (fresh) throw e
      if (id === lookup) usage.send('search-error')
      if (id === lookup)
        by('error').textContent =
          e.name === 'Error' ? e.message : 'Could not reach Lichess. Retry or import a PGN.'
    } finally {
      if (id === lookup) {
        refresh.disabled = more.disabled = false
        more.textContent = loaded.length ? 'Load older games' : 'Try again'
      }
    }
  }
  more.onclick = () => nextPage()
  await nextPage()
}
by('search').onsubmit = async (e) => {
  hideRecent()
  e.preventDefault()
  let u = by('user').value.trim().toLowerCase()
  let platform = by('platform').value
  modal(platform + ' · ' + u, '<p>Finding game archives…</p>')
  let id = lookup
  function fail(e) {
    if (id !== lookup) return
    usage.send('search-error')
    by('content').innerHTML = ''
    by('error').textContent =
      (e.name === 'Error' ? e.message : 'Could not reach Chess.com. Check your connection.') +
      ' You can also import a PGN.'
  }
  try {
    if (!/^[a-z0-9_-]+$/.test(u)) throw Error('Enter a username only.')
    usage.send(platform === 'Lichess' ? 'search-lichess' : 'search-chesscom')
    if (platform === 'Lichess') return lichessArchive(u, id)
    by('content').innerHTML =
      '<div class="archiveTools"><select id="month" aria-label="Game month" hidden></select><small id="refreshNote" role="status">Finding games…</small></div><div id="games"></div>'
    let month = by('month'),
      box = by('games')
    let refresh = refreshControl(id, () => latest(true))
    async function latest(fresh) {
      month.disabled = refresh.disabled = true
      try {
        let data = await api(u + '/games/archives', fresh)
        if (id !== lookup) return
        rememberPlayer('Chess.com', u)
        let dates = data.archives
          .map((v) => v.slice(-7))
          .filter((v) => /^\d{4}\/\d{2}$/.test(v))
          .sort()
          .reverse()
        let now = new Date().toISOString().slice(0, 7).replace('-', '/')
        let date = dates[0],
          games = []
        if (fresh && date !== now) {
          try {
            games = await monthGames(now, true)
          } catch (e) {
            if (e.message !== 'Username not found.') throw e
          }
          if (games.length) {
            date = now
            dates.unshift(now)
          }
        }
        if (id !== lookup) return
        if (date && !games.length) games = await monthGames(date, fresh)
        if (id !== lookup) return
        month.replaceChildren(...dates.map((v) => new Option(v, v)))
        month.hidden = !date
        if (!fresh) by('refreshNote').textContent = 'Standard chess'
        display(games, date)
      } finally {
        if (id === lookup) month.disabled = refresh.disabled = false
      }
    }
    async function monthGames(date, fresh) {
      let d = await api(u + '/games/' + date, fresh)
      return d.games.filter((g) => g.rules === 'chess' && g.pgn).reverse()
    }
    function display(games, date) {
      if (games.length) showGames(games, u, box)
      else box.textContent = date ? 'No standard games this month.' : 'No archived games yet.'
      month.dataset.loaded = date || ''
    }
    month.onchange = async () => {
      month.disabled = refresh.disabled = true
      by('refreshNote').textContent = 'Loading games…'
      by('error').textContent = ''
      try {
        let games = await monthGames(month.value, false)
        if (id !== lookup) return
        display(games, month.value)
        by('refreshNote').textContent = 'Standard chess'
      } catch (e) {
        if (id === lookup) {
          month.value = month.dataset.loaded
          by('refreshNote').textContent = 'Could not load this month. Try again.'
        }
      } finally {
        if (id === lookup) month.disabled = refresh.disabled = false
      }
    }
    try {
      await latest(false)
    } catch (e) {
      if (id === lookup)
        by('refreshNote').textContent =
          e.name === 'Error' ? e.message : 'Could not reach Chess.com. Try refreshing.'
    }
  } catch (e) {
    fail(e)
  }
}
