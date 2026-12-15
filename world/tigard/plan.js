import site from './site.json' with { type: 'json' }
export { site }
export const angle = 0.01845,
  upper = 5.15
export function globalMetres(x, z) {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  return [2024.03 + x * c + z * s, 3978.22 - x * s + z * c]
}
export * from './layout.js'
export const lights = [
  [-75, -84, 1, 1],
  [-75, -62, 1, 1],
  [-75, -40, 1, 2],
  [-75, -19, 1, 1],
  [-75, 0, 1, 2],
  [-75, 29, 1, 1],
  [-75, 48, 1, 1],
  [-42, 0, 1, 1],
  [0, -108, 2, 3],
  [0, -53.2, 1, 1],
  [0, 0, 2, 3],
  [0, 49, 1, 1],
  [0, 109.8, 2, 3],
  [0, 184, 2, 2],
  [89, -116.5, 3, 2],
  [140, -116.5, 2, 3],
  [38, 0, 2, 1],
]

// Visitor directory beside the northern column. Placement is an in-game
// wayfinding choice, not a surveyed mall fixture.
export const courtIndex = { x: -2.871, z: -4.798, w: 1.17, d: 0.516, a: Math.PI / 2 - 0.218 }
export const seats = [
  [-75.1, 23],
  [-75.1, -55],
  [-75.1, -20],
  [0, -71],
  [0, 50],
  [0, 75],
  [0, 135],
  [28, -116.5, Math.PI / 2],
  [127, -116.5, Math.PI / 2],
]
export const armchairs = [
  [-19.8, 106.7],
  [-19.8, 112.9],
]
export const escalatorZ = (x) => 9.25 - x * 0.225
export const columns = [13.2, 21.6, 30.7, 39.8, 48.9, 58]
// Local construction limits shared by the scene, walking, inset map and Cycles.
// These are visual estimates. Leave a route on the atrium side of the hoarding.
export const hoarding = { start: 11.05, end: 66.9, side: 8.3, height: 2.84, clearance: 0.47 }
export const platforms = [
  [181, -272],
  [181, -255],
  [181, -237],
]
export const buses = [
  [176.9, -270],
  [189, -246],
]
export const decks = site.decks.map(([id, ring]) => {
  const x = ring.map((p) => p[0]),
    z = ring.map((p) => p[1]),
    columns = []
  for (let i = Math.min(...x) + 3; i < Math.max(...x) - 1; i += 15)
    for (let j = Math.min(...z) + 6; j < Math.max(...z) - 2; j += 15.65)
      if (inside(i, j, ring) && Math.abs(j) > 3) columns.push([i, j])
  return { id, ring, columns }
})
export function inside(x, z, ring) {
  let result = false
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1],
      [u, v] = ring[i]
    if (b > z !== v > z && x < a + ((u - a) * (z - b)) / (v - b)) result = !result
  }
  return result
}
