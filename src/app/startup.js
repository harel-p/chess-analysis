const learnOnLoad = new URLSearchParams(location.search).has('openings')
setSection(!learnOnLoad && puzzleMode, learnOnLoad)
positions = [initialFen]
render()
if (puzzleMode) showMapScreen()
openingNames()
by('beginPosition').disabled = by('loadFen').disabled = by('startPuzzles').disabled = false
if (studying) libraryView()
else if (!puzzleMode) {
  const fen = new URLSearchParams(location.search).get('fen')
  if (fen) setPosition(fen)
}
