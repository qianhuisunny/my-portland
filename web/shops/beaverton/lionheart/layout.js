import plan from '../../../../assets/shops/beaverton/lionheart/interactions.json' with { type: 'json' }

export { plan }
export const angle = Math.atan2(plan.front[1], plan.front[0])
const c = Math.cos(angle),
  s = Math.sin(angle),
  [ox, oz] = plan.origin
// Same convention as build.py. Increasing depth walks from 1st into the shop.
export const world = (x, d) => [ox + x * c + d * s, oz + x * s - d * c]
export const local = (x, z) => [(x - ox) * c + (z - oz) * s, (x - ox) * s - (z - oz) * c]
export const heading = (x, d) => -angle - Math.atan2(x, d)
export const distance = ([x, d], [u, v]) => Math.hypot(x - u, d - v)
export const isCafeEdge = (b, i) => b.id === plan.building && i >= plan.edges[0] && i <= plan.edges[1]
export const doorstep = [0.96, -3.58]
export const foyer = [0.96, 2.62]
export const inside = ([x, d]) => d > 1.59 || (d > 0 && x > 2.08)
// Only a positive clearance in this footprint may override the street collider.
// Distances already include the player radius. Keep staff circulation private.
export function walkable(x, d) {
  if (d < -0.44 || d > 9.92 || x < -2.64 || x > 9.45) return false
  if (d < 2.12 && x < 2.42) return x > 0.61 && x < 1.31
  if (d < 0.48) return false
  if ((x < -0.12 && d < 2.38) || (x < -1.89 && d < 3.76)) return false
  if ((x < -1.96 && d < 8.64) || (x < -0.11 && d > 3.84 && d < 7.48)) return false
  if (Math.hypot(x + 1.49, d - 3.46) < 0.46 || Math.hypot(x + 1.6, d - 2.34) < 0.52) return false
  if ((x < 0.99 && d > 7.98) || (x < 1.93 && d > 9.32)) return false
  if (x > 0.78 && d > 4.44 && d < 9.05 && x < 1.71) return false
  if (x > 8.61) return d < 6.84
  if ((d >= 3.04 && x >= 3.35) || (x >= 1.23 && d >= 5.15)) return false
  if (d > 3.04 && x < 3.35 && Math.hypot(x - 3.35, d - 5.15) < 2.11) return false
  if (d > 8.9 && x > 1.17) return false
  return true
}

const corners = [
  foyer,
  [0.96, -0.59],
  [0.96, -1.74],
  [-0.56, -1.75],
  [2.53, -1.75],
  [-0.33, 2.8],
  [0.31, 3.72],
  [0.345, 7.86],
  [2.64, 2.62],
  [2.62, 0.86],
  [8.98, 0.94],
  [8.96, 2.48],
  [8.96, 5.85],
  [8.96, 6.62],
  ...plan.seats.map((s) => s.approach),
]
// Small visibility graph. Test every connector, including the pavement approach,
// against the same clearances as a manual step.
export function route(start, end, free) {
  const nodes = [start, end, ...corners]
  const best = nodes.map(() => Infinity),
    prev = [],
    seen = new Set()
  best[0] = 0
  while (true) {
    let i = -1
    for (let j = 0; j < nodes.length; j++) if (!seen.has(j) && best[j] < (best[i] ?? Infinity)) i = j
    if (i < 0) return null
    if (i === 1) {
      const path = []
      for (; i !== 0; i = prev[i]) path.unshift(nodes[i])
      return path
    }
    seen.add(i)
    const [x, d] = nodes[i]
    nodes.forEach(([u, v], j) => {
      const r = distance(nodes[i], nodes[j])
      if (seen.has(j) || best[j] <= best[i] + r) return
      const n = Math.max(1, Math.ceil(r / 0.055))
      for (let k = 1; k <= n; k++) if (!free(x + ((u - x) * k) / n, d + ((v - d) * k) / n)) return
      best[j] = best[i] + r
      prev[j] = i
    })
  }
}

// The recessed porch is already outdoors. Keep the tray and the player's
// hands on the cafe side of the hinge, including diagonal manual steps.
export function atReturnPoint(x, d) {
  return Math.abs(x - plan.door[0]) < 0.63 && d <= plan.door[1] + 1.04
}
export function mealBoundary(x, d) {
  return !inside([x, d]) || (atReturnPoint(x, d) && d < plan.door[1] + 0.79)
}

// The leaf swings inward through the space occupied by the tray.
export function doorTarget([x, d], mealActive) {
  if (mealActive) return 0
  return Math.abs(x - plan.door[0]) < 1.12 && Math.abs(d - plan.door[1]) < 1.79 ? 1.568 : 0
}
