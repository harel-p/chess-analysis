let preferred, engineScript
export async function startEngine(onlyBase) {
  let sources = preferred ? [preferred] : []
  for (let [version, major] of [
    ['19.0.2', 19],
    ['18.0.8', 18],
  ])
    for (let host of ['cdn.jsdelivr.net/npm', 'unpkg.com'])
      sources.push(
        'https://' + host + '/stockfish@' + version + '/bin/stockfish-' + major + '-lite-single',
      )
  for (let base of onlyBase ? [onlyBase] : new Set(sources)) {
    let w, url
    try {
      let code = engineScript?.base === base ? engineScript.code : null,
        wasm = base + '.wasm'
      if (!code) {
        let r = await fetch(base + '.js', { signal: AbortSignal.timeout(16000) })
        if (!r.ok) continue
        code = await r.text()
      }
      let pre =
        '(()=>{const f=self.fetch.bind(self);self.fetch=(u,o)=>f(String(u.url||u).includes(".wasm")?' +
        JSON.stringify(wasm) +
        ':u,o)})();\n'
      url = URL.createObjectURL(new Blob([pre, code], { type: 'text/javascript' }))
      w = new Worker(url + '#' + encodeURIComponent(wasm))
      await ask(w, ['uci'], 'uciok')
      await ask(w, ['setoption name MultiPV value 2', 'isready'], 'readyok')
      preferred = base
      engineScript = { base, code }
      return {
        w,
        base,
        name: base.includes('@19.') ? 'Stockfish 19 Lite' : 'Stockfish 18 Lite · fallback',
      }
    } catch {
      w?.terminate()
    } finally {
      if (url) URL.revokeObjectURL(url)
    }
  }
  throw Error('Engine unavailable')
}

const waiting = new WeakMap()
export function dispose(w) {
  if (!w) return
  waiting.get(w)?.()
  w.terminate()
}
export function ask(w, commands, end, sign = 1, update, stream) {
  return new Promise((resolve, reject) => {
    if (waiting.has(w)) return reject(Error('Worker already busy'))
    const lines = {}
    function settle(error, result) {
      clearTimeout(timer)
      waiting.delete(w)
      w.onmessage = w.onerror = null
      if (error) reject(error)
      else resolve(result)
    }
    const timer = setTimeout(() => settle(Error('Engine timed out')), 60000)
    waiting.set(w, () => settle(Error('Search cancelled')))
    w.onerror = () => settle(Error('Worker unavailable'))
    w.onmessage = (e) => {
      try {
        for (const msg of String(e.data).split(/\r?\n/)) {
          if (msg.startsWith(end)) {
            const first = lines[1]
            return settle(null, {
              ...first,
              ...(stream ? { choices: Object.values(lines) } : {}),
              alt: lines[2]?.cp,
              best: msg.split(' ')[1],
            })
          }
          const z = msg.match(/score (cp|mate) (-?\d+)/),
            pv = msg.split(' pv ')[1]
          if (!z || !pv || /\b(?:upperbound|lowerbound)\b/.test(msg)) continue
          const v = +z[2],
            mate = z[1] === 'mate' ? v : null,
            slot = Number(msg.match(/multipv (\d+)/)?.[1] || 1)
          lines[slot] = {
            depth: +(msg.match(/depth (\d+)/)?.[1] || 0),
            nodes: +(msg.match(/nodes (\d+)/)?.[1] || 0),
            cp: sign * (mate == null ? v : Math.sign(v) * (10000 - Math.abs(v))),
            mate,
            pv: pv.trim().split(/ +/),
          }
          if (stream && lines[1]) stream(Object.values(lines))
          if (update && slot === 1) update(lines[1])
        }
      } catch (error) {
        settle(error)
      }
    }
    try {
      commands.forEach((cmd) => w.postMessage(cmd))
    } catch (error) {
      settle(error)
    }
  })
}
