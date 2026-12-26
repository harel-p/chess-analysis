# chess analysis.

**[open the site ↗](https://harel-p.github.io/chess-analysis/)** · [report a bug](https://github.com/harel-p/chess-analysis/issues/new) · [what changed](CHANGELOG.md)

Find the move that turned a game, try the line you had in mind, and see what Stockfish would play. Free to use in your browser. No sign-in required.

## Try it in a minute

1. Open the site. The sample is Paul Morphy’s 1858 Opera Game.
2. Select **Start review**. Jump to **16. Qb8+** and see what happens after Black takes the queen.
3. Play a different move on the board to explore a variation. Choose **Return to game** to get back to the recorded line.

For your own games, pick Chess.com or Lichess, enter a username and choose a completed game. **Import PGN** accepts one standard game from the normal starting position.

## Reading a review

- **Summary** compares accuracy and move counts for White and Black. Select a category to review an example. **More move types** shows the remaining categories.
- **Graph** plots the evaluation from White’s perspective. Dots mark brilliant moves, great moves, mistakes, misses and blunders. Select a point to open that position.
- **Best** plays a suggested line and explains the idea. The depth selector trades speed for a longer search.
- **History** reopens up to 50 completed reviews in this browser. Clearing site data removes them. The sample game stays out of history.

Move labels, accuracy and game ratings are this project’s estimates. See **Analysis method & sources** on the site for the formulas.

## Controls

| Action | Control |
| --- | --- |
| Previous or next move | ← or → |
| Beginning or end | ↓ or ↑ |
| Highlight a square | Right-click |
| Draw an arrow | Right-drag and release |
| Change arrow color | Hold Shift for red, Ctrl for green or Alt for blue |
| Clear markings | Left-click or Esc |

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
