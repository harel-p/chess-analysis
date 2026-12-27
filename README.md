# free chess analysis

**[open the site ↗](https://harel-p.github.io/chess-analysis/)** · [report a bug](https://github.com/harel-p/chess-analysis/issues/new) · [what changed](CHANGELOG.md)

no sign in, i didn't want to pay for diamond membership so i created the analysis myself using the same engine that calculates evaluation in chess.com (stockfish 19 lite)

- im sure theres stronger evaluation with membership included? Unsure how to get into more 'depth' in the analysis.

Should work the same way as in chess.com, arrows show, board flip, what if moves, stuff like that

Added puzzles created with the puzzles provided by the lichess database

For your own games, pick Chess.com or Lichess, enter a username and choose a completed game. **Import PGN** accepts one standard game from the normal starting position.

history tab shows your previous games, and then the other games from that player

Move labels, accuracy and game ratings are this project’s estimates. See **Analysis method & sources** on the site for the formulas.

## Run locally

From the repository root, run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000). The app lives in [index.html](index.html). There is no build step.

Stockfish runs on your device using WebAssembly and web workers. An internet connection loads the engine and chess.js. Username searches contact the selected chess service. Opening notes use Wikibooks.

GitHub Pages publishes the root of `main`. Changes go live at the same address after the [Pages workflow](https://github.com/harel-p/chess-analysis/actions) succeeds.

## Credits

- [Stockfish.js](https://github.com/nmrugg/stockfish.js) for analysis and [chess.js](https://github.com/jhlywa/chess.js) for move validation and PGN parsing
- [Chess.com](https://www.chess.com/) and [Lichess](https://lichess.org/) for public games
- [Lichess openings](https://github.com/lichess-org/chess-openings) and [Wikibooks contributors](https://en.wikibooks.org/wiki/Chess_Opening_Theory) for opening information
- [simone_ds](https://pixabay.com/sound-effects/film-special-effects-chess-pieces-60890/) for piece sounds and [Pete Souza](https://commons.wikimedia.org/wiki/File:President_Barack_Obama_(cropped)_4.jpg) for the portrait

Made by [visualzombie](https://github.com/harel-p). [Contributing](CONTRIBUTING.md)
