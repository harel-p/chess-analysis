# Maintaining chess analysis

[Website](https://harel-p.github.io/chess-analysis/) · [Repository](https://github.com/harel-p/chess-analysis)

The browser runs the app. Node is only needed to build and test releases. GitHub Pages can serve the checked-in index.html directly from the repository root.

## Make a change

Use Node 24, then run these commands in the project directory.

~~~sh
npm ci
npm run build
npm run check
npx playwright install chromium
npm run browser
~~~

Edit files under src, then repeat the build and checks. Use npm run format to format JavaScript and CSS. To preview, run python -m http.server 8000 --bind 127.0.0.1 and open http://127.0.0.1:8000/. Never put secrets in the project. The source and generated page are public.

Commit the source and generated page together. The checks workflow on pushes and pull requests rejects a stale page and runs the browser tests. The workflow does not change Pages settings or gate deployment on its own. Use a branch and wait for checks before merging. To roll back a release, revert the whole commit.

## Project layout

| Location | Responsibility |
| --- | --- |
| src/core/engine.js | Stockfish loading, worker lifecycle, UCI messages and cancellation |
| src/core/ratings.js | Move classes, game accuracy and puzzle rating changes |
| src/core/planner.js | Adaptive selection and level thresholds |
| src/core/metrics.js | Optional event reporting |
| src/app | UI, replay, storage, game imports, openings and puzzle interactions |
| src/order.json | Initialization order for UI files sharing a private scope |
| src/template.html, src/styles, src/assets | Markup, cascading styles, portrait and audio |
| scripts/build.js | Bundling and release consistency checks |
| tests | Unit and browser tests |

The UI files still share mutable state. Keep new calculations in core modules with explicit inputs. If adding a UI file, list it in the initialization order. The build checks that every UI file is included once.

## What the grades mean

Stockfish scores are converted to White's perspective, then evaluated from the mover's side for grading. A logistic estimate with scale clamped to 165–330 centipawns converts scores into expected points. Loss is the positive drop in expected points, or zero for an engine match. The move accuracy is 100 × exp(−4.5 × loss). Game accuracy combines weighted arithmetic and geometric means at 75% and 25%. Forced moves carry zero weight and recognized book moves carry 0.4.

Classification prioritizes forced moves, book moves, strong sacrifices, standout moves, engine matches and missed wins. Otherwise the loss thresholds for good, inaccuracy, mistake and blunder are 2%, 5%, 10% and 20%. The estimates depend on depth and use independent heuristics. The tests check those rules, not agreement with any commercial site.

Puzzle difficulty uses local Elo, recent performance by motif and streak length. Rating updates use a larger step for the first eight rated puzzles. Solutions after misses and assisted solves have separate weights. Puzzle points and rating are separate. Progress and game history use the existing browser storage keys.

## Testing and performance

The browser test intercepts network requests and supplies the pinned Stockfish 19 Lite worker and WebAssembly from the local npm package. It exercises three live lines, a best move, a four-ply checkmate, saved scores, navigation, map scrolling, the arrow center, fallback puzzles, hints, reload, solving and board controls at 390 and 1280 CSS pixels.

The reported time covers import through review readiness for that short game after live analysis. Use repeated runs on the same hardware for comparisons. It excludes real CDN latency and is not a typical full-game benchmark. Before a public release, manually check both player search services, an online puzzle, a longer game and a phone. The automated suite intentionally makes no live API requests.

## External services and credits

The build embeds chess.js 1.4.0 with its license. Stockfish.js 19 Lite loads on demand with an 18 Lite fallback. The deployed page still needs internet access for the engine, online games, puzzles and opening references. The footer contains sources and asset credits.

GoatCounter is off with the default empty code in src/config.js. Use only a public site code and rebuild. Reporting is restricted to the production GitHub Pages origin and path. Feedback opens a public GitHub issue. Do not include private game data in bug reports.

Keep the existing repository README, contribution guidelines and changelog. Update any older README references to chess.js loading remotely and document the build commands above. No repository-wide license is added by this update.
