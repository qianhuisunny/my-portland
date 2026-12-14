import plan from '../../../../assets/shops/beaverton/1st-street-pocha/interactions.json' with { type: 'json' }
export { plan }

export const angle = Math.atan2(plan.front[1], plan.front[0])
const c = Math.cos(angle), s = Math.sin(angle)
const [ox, oz] = plan.origin
export const world = (x, d) => [ox + x * c + d * s, oz + x * s - d * c]
export const local = (x, z) => [(x - ox) * c + (z - oz) * s, (x - ox) * s - (z - oz) * c]
export const heading = (x, d) => -angle - Math.atan2(x, d)
export const start = () => [...world(...plan.arrival), s, -c]
export const byDoor = (x, d) => d >= -5.45 && d <= 0 && x > -1.85 && x < 4.35

// The narrow entrance is the whole mapped bay. Beyond it only admit the
// central aisle. The guided sit/stand transition handles the chair itself.
export function walkable(x, d) {
  if (d < -0.56 || d > plan.counter[1]) return false
  if (d < 2.9) return Math.abs(x) < 0.434
  return Math.abs(x) < 0.9 && Math.hypot(x + 0.94, d - 2.99) > 0.54
}

export function course([x, d], goal) {
  if (goal === 'leave') {
    return [...(d > 2.9 ? [[0, d]] : []), [0, 0.55], [0, -1.85], [0.34, -3.8]]
  }
  if (goal === 'sit') return [[0, Math.max(d, 2.15)], [0, 3.51], [-0.68, 3.51], plan.seat]
  return [[0, -2.08], [0, -0.55], plan.hall]
}
