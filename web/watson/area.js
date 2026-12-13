export const views = [
  [58.9, -42.65, 1, -0.33],
  [66, -47.3, 0.51, -1],
  [88, -42, -1, -0.13],
]

export function inSample(pos) {
  return !!pos && Math.hypot(pos.x - 68, pos.z + 46) < 39
}
