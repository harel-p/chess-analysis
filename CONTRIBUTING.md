# Contributing

[Open an issue](https://github.com/harel-p/chess-analysis/issues/new) with your browser, device, engine depth, steps to reproduce and expected result. For a move-specific problem, include the move number and a short public PGN. Remove personal details and private game links.

## Testing a change

Follow the [local setup](README.md#run-locally). Describe what changed and how you tested it. For a layout change, include narrow and wide screenshots.

- Let the sample finish. Check for 17 white moves, 16 black moves and a checkmate on the board.
- Select a nonzero category. Verify the highlighted move matches its label. Try **Best** and return to the played move.
- Test both themes, a flipped board and the arrow keys.
- Import the game below. White should have the winner crown and Black should have the timeout clock. Reload and reopen the review from History.

```pgn
[White "White"]
[Black "Black"]
[Result "1-0"]
[Termination "White won on time"]

1. e4 e5 2. Nf3 1-0
```

Keep credentials, browser data and private games out of commits. Include attribution and reuse terms with any new third-party assets.
