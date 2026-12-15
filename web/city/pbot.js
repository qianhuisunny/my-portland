import { ROAD } from '../terrain.js'

const white = 0xece6d7,
  yellow = 0xe6b34a,
  green = 0x5eaa83

// PBOT line codes specify a paint style, not the width of a road.
// Carry dash phase across every bend in the same mapped marking.
export function marking(strip, code, path) {
  const double = code === 'DSY4' || code === 'BPWDBL'
  const offsets = double ? [-0.106, 0.106] : [0]
  const color = code.includes('Y') ? yellow : white
  const width = code === 'SBS' ? 0.305 : code.endsWith('8') ? 0.203 : 0.102
  const skipped = code.startsWith('SK')
  const dotted = code.startsWith('SD') || code === 'DTBY4'
  const dash = skipped ? 3.048 : dotted ? 0.61 : Infinity
  const cycle = skipped ? 12.192 : dotted ? 1.83 : Infinity
  let phase = 0
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1]
    const dx = path[i][0] - x,
      dz = path[i][1] - z,
      length = Math.hypot(dx, dz)
    if (length < 0.002) continue
    const a = Math.atan2(dz, dx)
    for (let t = -phase; t < length; t += cycle) {
      const start = Math.max(0, t),
        end = Math.min(t + dash, length)
      if (end <= start) continue
      const f = (start + end) / (2 * length)
      for (const d of offsets)
        strip(
          x + f * dx,
          z + f * dz,
          a,
          end - start,
          width,
          d,
          color,
          ROAD + (code === 'SBS' ? 0.015 : 0.012),
        )
    }
    phase = (phase + length) % cycle
  }
}

// Standard 2 by 9 ft continental bars on 5 ft centres. Crossing length and
// angle come from the paint record, independent of the two actual curbs.
export function crosswalk(strip, [x, z, a, w, code]) {
  if (code === 'CWP') {
    for (const d of [-1.37, 1.37]) strip(x, z, a, w, 0.184, d, white, ROAD + 0.018)
    return
  }
  const bike = code === 'CB' || code === 'BLDG'
  const pitch = code === 'CWC' ? 1.524 : 1.83
  const n = Math.max(1, Math.floor((w - 0.73) / pitch) + 1)
  for (let i = 0; i < n; i++) {
    const t = (i - (n - 1) / 2) * pitch
    const u = x + Math.cos(a) * t,
      v = z + Math.sin(a) * t
    strip(u, v, a, 0.61, bike ? 1.83 : 2.743, 0, bike ? green : white, ROAD + 0.018)
    if (code === 'CB') for (const d of [-1.018, 1.018]) strip(u, v, a, 0.61, 0.197, d, white, ROAD + 0.019)
  }
}
