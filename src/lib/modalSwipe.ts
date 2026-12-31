export function modalSwipeStep(
  startX: number,
  startY: number,
  endX: number,
  endY: number
) {
  const dx = endX - startX
  const dy = endY - startY
  if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return 0
  return dx < 0 ? 1 : -1
}
