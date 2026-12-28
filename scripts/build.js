import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { build } from 'esbuild'
const read = (file) => readFileSync('src/' + file, 'utf8')
const order = JSON.parse(read('order.json'))
if (
  order
    .map((n) => n + '.js')
    .sort()
    .join() !==
  readdirSync('src/app')
    .filter((n) => n.endsWith('.js'))
    .sort()
    .join()
)
  throw Error('Update src/order.json to match app files')
// UI files still share one private scope. The rules and worker protocol are independent modules.
const entry =
  `
import {Chess} from 'chess.js'
import {scoreMove,accuracy,puzzleRating} from './core/ratings.js'
import {motifs,planPuzzle,goal} from './core/planner.js'
import {createUsage} from './core/metrics.js'
import {GOATCOUNTER_CODE} from './config.js'
import {startEngine,ask,dispose} from './core/engine.js'
import takes from './assets/sounds.json'
const usage=createUsage(GOATCOUNTER_CODE)
` + order.map((n) => read('app/' + n + '.js')).join('\n;\n')
const result = await build({
  stdin: { contents: entry, resolveDir: 'src', sourcefile: 'ui.js' },
  banner: {
    js: '/* chess.js 1.4.0\n' + readFileSync('node_modules/chess.js/LICENSE', 'utf8') + '\n*/',
  },
  format: 'iife',
  bundle: true,
  write: false,
  charset: 'utf8',
  target: 'es2022',
})
const css = ['base', 'site', 'worlds', 'interactions']
  .map((n) => read('styles/' + n + '.css'))
  .join('\n')
const page = read('template.html')
  .replace('/* THEME */', () => read('theme.js'))
  .replace('/* STYLES */', () => css)
  .replace('{{PORTRAIT}}', readFileSync('src/assets/coach.png').toString('base64'))
  .replace('/* APP */', () => result.outputFiles[0].text)
if (process.argv.includes('--check')) {
  if (readFileSync('index.html', 'utf8') !== page)
    throw Error('Rebuild with npm run build and commit index.html')
} else writeFileSync('index.html', page)
