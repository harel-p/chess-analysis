import test from 'node:test'
import assert from 'node:assert/strict'
import { createUsage } from '../src/core/metrics.js'
function fixture(code, privacy = false, origin = 'https://harel-p.github.io') {
  const sent = [],
    toggle = {},
    env = {
      location: { origin, pathname: '/chess-analysis/' },
      navigator: { globalPrivacyControl: privacy },
      document: {
        getElementById: (id) => (id === 'usageToggle' ? toggle : { addEventListener() {} }),
      },
      performance: { now: () => env.now },
      now: 0,
      localStorage: { getItem() {}, setItem() {} },
      fetch(url, init) {
        sent.push({ url: new URL(url), init })
        return Promise.reject(Error('blocked'))
      },
    }
  const usage = createUsage(code, env)
  usage.begin()
  env.now = 15000
  usage.end('analysis-complete')
  usage.end()
  usage.send('private username')
  if (toggle.onchange && !privacy) {
    toggle.checked = false
    toggle.onchange()
    usage.send('puzzle-start')
  }
  return sent
}
test('no metrics on local pages, empty config, invalid hosts or privacy requests', () => {
  for (const args of [
    [''],
    ['example', true],
    ['example', false, 'http://localhost'],
    ['example.com'],
  ])
    assert.deepEqual(fixture(...args), [])
})
test('allowlisted events, one terminal event, no referrer, opt out and network failure', () => {
  const sent = fixture('example')
  assert.deepEqual(
    sent.map((r) => r.url.searchParams.get('p')),
    ['/chess-analysis/', 'analysis-start', 'analysis-complete', 'duration-10-29s'],
  )
  for (const { url, init } of sent) {
    assert.equal(url.hostname, 'example.goatcounter.com')
    assert.equal(init.credentials, 'omit')
    assert.equal(init.referrerPolicy, 'no-referrer')
  }
})
