setSection(puzzleMode)
positions = [initialFen]
render()
if (puzzleMode) showMapScreen()
openingNames()
by('beginPosition').disabled = by('loadFen').disabled = by('startPuzzles').disabled = false
if (!puzzleMode) {
  const fen = new URLSearchParams(location.search).get('fen')
  if (fen) setPosition(fen)
}
