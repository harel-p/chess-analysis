function icon() {
  if (!source) return ''
  let li = source === 'Lichess',
    url = li
      ? 'https://lichess.org/favicon.ico'
      : 'https://www.chess.com/bundles/web/favicons/favicon-32x32.png'
  return (
    '<span class="source" title="' +
    source +
    '">' +
    (li ? '♞' : '♟') +
    '<img src="' +
    url +
    '" alt="' +
    source +
    '" referrerpolicy="no-referrer" onerror="this.remove()"></span>'
  )
}
function portrait(i) {
  let url = photos[i],
    initial = esc(names[i].trim().slice(0, 1).toUpperCase())
  return (
    '<span class="portrait">' +
    initial +
    (url
      ? '<img class="face" src="' +
        esc(url).replaceAll('"', '&quot;') +
        '" referrerpolicy="no-referrer" alt="" onerror="this.remove()">'
      : '') +
    icon() +
    '</span>'
  )
}
async function avatars(game) {
  let id = ++photoSession
  photos = ['', '']
  if (!game || source !== 'Chess.com') return
  for (let [i, p] of [game.white, game.black].entries()) {
    let user = p.username.toLowerCase()
    if (!/^[a-z0-9_-]+$/.test(user)) continue
    try {
      if (!avatarCache.has(user)) {
        let profile = await api(encodeURIComponent(user)),
          url = profile.avatar ? new URL(profile.avatar) : null
        avatarCache.set(
          user,
          url?.protocol === 'https:' && /(^|\.)(chess\.com|chesscomfiles\.com)$/.test(url.hostname)
            ? url.href
            : '',
        )
      }
      if (id !== photoSession) return
      photos[i] = avatarCache.get(user)
      if (photos[i]) {
        people()
        if (!drag) board()
        if (summary) report()
      }
    } catch {
      if (id !== photoSession) return
    }
  }
}
function people() {
  by('cards').innerHTML = names
    .map(
      (n, i) =>
        '<div><div class="row"><span class="token ' +
        (i ? 'dark' : '') +
        '"></span>' +
        portrait(i) +
        '<b class="name" title="' +
        esc(n).replaceAll('"', '&quot;') +
        '">' +
        profileLink(source, users[i], n) +
        '</b></div><strong id="acc' +
        i +
        '">—</strong><small>Accuracy</small></div>',
    )
    .join('')
}
function report() {
  let data = [0, 1].map((side) => {
    let rows = grades.filter((g, j) => j % 2 === side),
      n = rows.length,
      normal = rows.filter((g) => g.cpLoss != null)
    const acc = accuracy(rows)
    by('acc' + side).textContent = acc == null ? '—' : acc.toFixed(1) + '%'
    let worst = normal.reduce((a, b) => (!a || a.cpLoss < b.cpLoss ? b : a), null)
    return {
      rows,
      n,
      acc,
      avg: normal.length
        ? Math.round(normal.reduce((t, g) => t + g.cpLoss, 0) / normal.length)
        : '—',
      best: n ? Math.round((100 * rows.filter((g) => g.best).length) / n) + '%' : '—',
      worst,
    }
  })
  function row(title, fn) {
    return (
      '<div class="summary"><div>' +
      fn(data[0], 0) +
      '</div><span>' +
      title +
      '</span><div>' +
      fn(data[1], 1) +
      '</div></div>'
    )
  }
  let h =
    '<div class="rankRow rankHead"><span>Moves analyzed</span><span title="White"><i class="token"></i>' +
    data[0].n +
    '</span><span></span><span title="Black"><i class="token dark"></i>' +
    data[1].n +
    '</span></div>'
  const tones = [
    '#24aece',
    '#769fc2',
    '#88b74a',
    '#91bc57',
    '#81ad83',
    '#ba9165',
    '#8994a2',
    '#d3a238',
    '#f7a052',
    '#f56c60',
    '#f04a40',
  ]
  const day = [
    '#006c84',
    '#305f90',
    '#477218',
    '#4b701e',
    '#406943',
    '#795127',
    '#505966',
    '#836010',
    '#99460a',
    '#a1362c',
    '#b12820',
  ]
  const thumb =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 10h4v12H2zm6 0 4-5 1-4c3 0 4 2 3 5l-1 3h5c2 0 3 1 2 4l-2 7q-.5 2-3 2h-6l-3-1Z"/></svg>'
  let extra = ''
  labels.forEach((label, r) => {
    let count = data.map((d) => d.rows.filter((g) => g.rank === r).length)
    let symbol = r === 3 ? thumb : r === 9 ? '✕' : symbols[r]
    let markup =
      '<button class="rankRow" style="--tone:' +
      tones[r] +
      ';--day:' +
      day[r] +
      '" aria-label="' +
      label +
      ', White ' +
      count[0] +
      ', Black ' +
      count[1] +
      '" data-rank="' +
      r +
      '" ' +
      (count[0] + count[1] ? '' : 'disabled') +
      '><span>' +
      label +
      '</span><b>' +
      count[0] +
      '</b><span aria-hidden="true" class="rankIcon ' +
      ([0, 7, 10].includes(r) ? 'double' : '') +
      '">' +
      symbol +
      '</span><b>' +
      count[1] +
      '</b></button>'
    if ([1, 2, 3, 8, 9, 10].includes(r) || (r === 0 && count[0] + count[1])) h += markup
    else extra += markup
  })
  let breakdown = by('breakdown'),
    expanded = by('moreRanks')?.open
  breakdown.innerHTML =
    h +
    '<details id="moreRanks" ' +
    (expanded ? 'open' : '') +
    '><summary>More move types</summary>' +
    extra +
    '</details>'
  function estimate(d, i) {
    let elo = ratings[i]
    if (
      !Number.isFinite(elo) ||
      elo <= 0 ||
      d.n < 5 ||
      d.acc == null ||
      grades.length !== moves.length
    )
      return '—'
    let baseline = Math.min(95, 61 + 0.012 * elo)
    let delta = Math.max(-700, Math.min(700, (32 * (d.acc - baseline) * d.n) / (d.n + 8)))
    return Math.max(100, 50 * Math.round((elo + delta) / 50))
  }
  by('rating').innerHTML = row('Est. game rating', estimate)
  by('rating').title =
    'Single-game estimate based on starting rating and move quality. Requires a rating and at least five moves.'
  by('metrics').innerHTML =
    row('Avg. loss (cp)', (d) => d.avg) +
    row('Engine match', (d) => d.best) +
    row('Largest drop (cp)', (d) =>
      d.worst?.cpLoss
        ? '<button data-review="' + (d.worst.index + 1) + '">' + d.worst.cpLoss + '</button>'
        : d.worst
          ? '0'
          : '—',
    ) +
    row('Checks', (d) => d.rows.filter((g) => /[+#]/.test(moves[g.index].san)).length) +
    row('Captures', (d) => d.rows.filter((g) => moves[g.index].captured).length)
}
