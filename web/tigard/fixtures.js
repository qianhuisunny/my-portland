// Fine fittings use room coordinates: across, depth, and a turn in radians.
// Positive turns put the front of a fixture on the left as seen from the mall.
export const turn = Math.PI / 2
export const sides = [-1, 1]
export function at(batch, room, t, d, angle = 0) {
  const [x, z] = room.point(t, d)
  return batch.frame(x, z, room.unit.a + angle, 0)
}

export function contact(f, t, y, s, w, d) {
  f.detail('shade', 0x1f140f, t, y + 0.0006, s, w * 1.47, 1, d * 1.52)
}

// Each side has the correct optical normal. The second face also makes a
// walk back out through the doorway read as glass from inside the shop.
export function glass(f, t, y, s, w, h, b = 0) {
  for (const a of [b, b + Math.PI]) f.part('pane', 0xecf4f1, t, y, s, w, h, 1, a)
}

export function glassCase(f, t, y, s, w, d, h, metal = 0xc7b693) {
  for (const k of sides) {
    glass(f, t, y + h / 2, s + (k * d) / 2, w, h)
    glass(f, t + (k * w) / 2, y + h / 2, s, d, h, turn)
    for (const j of sides) f.box(metal, t + (k * w) / 2, y + h / 2, s + (j * d) / 2, 0.012, h, 0.012)
    f.box(metal, t, y + h, s + (k * d) / 2, w, 0.012, 0.012)
    f.box(metal, t + (k * w) / 2, y + h, s, 0.012, 0.012, d)
  }
  f.detail('wingPane', 0xe4f3f1, t, y + h, s, w, 1, d)
  f.part('lit', 0xfff8e7, t, y + h - 0.011, s + d / 2 - 0.009, w - 0.011, 0.006, 0.006)
}
