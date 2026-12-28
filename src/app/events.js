by('closeDialog').onclick = () => by('modal').close()
document.querySelector('.controls').addEventListener('click', (event) => {
  const action = event.target.closest('[data-nav]')?.dataset.nav
  if (action === 'first') jump(0)
  if (action === 'last') jump(moves.length)
  if (action === 'prev') step(-1)
  if (action === 'next') step(1)
})
document.addEventListener('click', (event) => {
  const button = event.target.closest('button')
  if (!button || button.disabled) return
  const { rank, review, previewPly: ply, jump: target } = button.dataset
  if (rank != null) findRank(+rank)
  if (review != null) reviewAt(+review)
  if (ply != null) showPly(+ply, false)
  if (target != null) jump(+target)
})
