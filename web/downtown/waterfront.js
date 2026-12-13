import { cream, glass, half, iron } from '../city/kit.js'

// West bank scenery, in district metres. OSM ways 392704404, 5528057,
// 30474374, 682179096 and 123374695 give plan axes, not deck elevations.
// Truss bays, clearances, pylons and profiles are visual approximations.
const concrete = 0xc4c0af,
  silver = 0xc7d2d2,
  steel = 0x596465,
  sides = [-1, 1]

// Local +X follows the span. Tilt the long dimension of a box so that
// adjoining decks meet at their *actual* endpoint heights, including ramps.
function girder(f, color, x0, y0, x1, y1, z, width, depth) {
  const angle = Math.atan2(y0 - y1, x1 - x0)
  f.box(color, (x0 + x1) / 2, (y0 + y1) / 2, z, width, depth, Math.hypot(x1 - x0, y1 - y0), -half, angle)
}

// TriMet lists 1,720 ft overall, 75.5 ft across (110.5 at the overlooks)
// and two 180 ft towers. OSM widens at the two pairs of viewing platforms.
function tilikum(index, rect, rise) {
  const x = 581,
    z = 413,
    a = Math.atan2(-355, 387),
    length = 525
  const base = rise(x, z)
  const ground = (t) => rise(x + t * Math.cos(a), z + t * Math.sin(a)) - base
  const deck = (t) => 0.22 + 0.063 * Math.min(t, length - t, 223)
  const place = (t, draw) =>
    index(x + t * Math.cos(a), z + t * Math.sin(a), (_, near, batch) =>
      draw(batch.frame(x, z, a, base), near),
    )

  // Preserve the at-grade street approach. The west abutment fills the
  // low-clearance portion of the ramp, before the deck clears a walking camera.
  rect(x + 22 * Math.cos(a), z + 22 * Math.sin(a), a, 42, 23, 2.16)
  place(22, (f) => {
    girder(f, 0xb1aa98, 1, deck(1) - 2.8, 43, deck(43) - 2.8, 0, 22.91, 4.43)
    for (const side of sides) {
      f.box(concrete, 1.67, 1.87, side * 7, 1.28, 3.41, 3.07)
      f.box(steel, 1.67, 3.62, side * 7, 1.35, 0.12, 3.17)
      f.sign('TILIKUM CROSSING', 1.02, 2.24, side * 7, 2.89, 0.42, '#b9b4a8', '#313e3e', half)
      f.sign('Bridge of the People', 1.02, 1.84, side * 7, 2.63, 0.28, '#b9b4a8', '#313e3e', half)
    }
  })

  const stations = [0, 48, 96, 143, 187, 223, 262, 302, 338, 382, 429, 477, length]
  for (let i = 1; i < stations.length; i++) {
    const l = stations[i - 1],
      r = stations[i],
      m = (l + r) / 2
    place(m, (f, near) => {
      const strip = (c, h, s, w, d) => girder(f, c, l, deck(l) + h, r, deck(r) + h, s, w, d)
      strip(0x939692, -0.38, 0, 23, 0.76)
      strip(0x656968, -1.28, 0, 11, 1.11)
      for (const side of sides) {
        strip(concrete, 0.07, side * 9.32, 4.29, 0.14)
        strip(silver, -0.37, side * 11.49, 0.12, 0.94)
        strip(steel, 1.27, side * 11.39, 0.073, 0.094)
        strip(0xb1b6b3, -1.14, side * 6.56, 0.79, 1.28)
        strip(iron, 0.58, side * 7.07, 0.22, 1.16)
        for (const rail of sides) strip(iron, 0.033, side * 1.9 + rail * 0.718, 0.084, 0.069)
        const count = near ? 14 : 6
        for (let j = 0; j < count; j++) {
          const t = l + ((r - l) * j) / count
          f.box(steel, t, deck(t) + 0.7, side * 11.39, 0.083, 1.16, 0.082)
          if (j % 2 === 0)
            f.link(concrete, 0.29, [t, deck(t) - 1.57, side * 6.5], [t, deck(t) - 0.5, side * 11])
        }
        // Trolley wire, travelling the full length of the span.
        f.link(iron, 0.051, [l, deck(l) + 5.77, 1.9 * side], [r, deck(r) + 5.77, 1.9 * side])
        f.rod(steel, l, deck(l) + 3.51, side * 6.13, 0.2, 7.02)
        f.link(steel, 0.113, [l, deck(l) + 6.62, 6.13 * side], [l, deck(l) + 5.77, 1.9 * side])
      }
    })
  }

  for (const t of [143, 382]) {
    place(t, (f) => {
      const y = deck(t),
        water = ground(t),
        peak = water + 54.86
      f.box(0x8f9187, t, water + 0.55, 0, 9.6, 2.7, 28)
      f.box(concrete, t, y - 2.26, 0, 4.7, 1.86, 23)
      for (const side of sides) {
        f.box(concrete, t, (y + water) / 2, 10.4 * side, 4.3, y - water, 3.6)
        f.box(cream, t, y - 0.46, 13.97 * side, 18, 1.04, 5.64)
        for (const end of sides) {
          f.box(concrete, t + 12.2 * end, y - 0.39, 12.41 * side, 10.56, 0.78, 2.99, -0.46 * side * end)
        }
        // Slight inward rake and a recessed vertical strip on the upriver
        // and downriver faces. Each cable fan lands inside the path railing.
        const height = peak - y
        const rake = -side * Math.atan(4.7 / height)
        f.box(0xe1dfd2, t, y + height / 2, 8.05 * side, 2.55, height + 0.31, 1.98, 0, rake)
        f.box(0xb9c3bc, t, y + height / 2, 9.03 * side, 1.51, height, 0.22, 0, rake)
        f.part('lit', 0xff8a64, t, peak + 0.13, 5.7 * side, 0.33, 0.16, 0.35)
        for (let k = 0; k < 10; k++) {
          const high = peak - 1.14 - k * 2.17
          for (const dir of sides) {
            const low = t + dir * (111 - k * 10.2)
            const offset = 5.7 + (4.7 * (peak - high)) / height
            f.link(0xe7e3d5, 0.182, [t, high, offset * side], [low, deck(low) + 0.72, 7.09 * side])
          }
        }
      }
    })
  }
  for (const t of [48, 477]) {
    const h = deck(t) - ground(t)
    for (const side of sides) {
      const px = x + t * Math.cos(a) - side * 5.2 * Math.sin(a)
      const pz = z + t * Math.sin(a) + side * 5.2 * Math.cos(a)
      rect(px, pz, a, 2.5, 2.5, h)
    }
    place(t, (f) => {
      for (const side of sides) f.rod(concrete, t, deck(t) - h, side * 5.2, 2.5, h * 2)
    })
  }
}

// The Marquam carries a second deck above its through truss. Ross Island’s
// blue steel arches instead sit below a single narrow roadway.
function viaduct(index, rect, rise, path, double) {
  const c = double ? steel : 0x547c91
  const width = double ? 19 : 17
  const top = double ? rise(485, 8) + 40 : rise(581, 685) + 37
  for (let i = 1; i < path.length; i++) {
    const [x, z, pier] = path[i - 1],
      [x2, z2] = path[i]
    const a = Math.atan2(z2 - z, x2 - x),
      len = Math.hypot(x2 - x, z2 - z)
    const n = Math.ceil(len / 12)
    const bottom = (u) => (double ? -8.9 : -13.3 + 39 * u * (1 - u))
    if (pier)
      for (const side of sides) {
        const px = x - side * 5.3 * Math.sin(a),
          pz = z + side * 5.3 * Math.cos(a)
        rect(px, pz, a, 3.33, 3.19, top + bottom(0) - rise(px, pz) - 1)
      }
    index((x + x2) / 2, (z + z2) / 2, (_, near, batch) => {
      const f = batch.frame(x, z, a, top)
      for (const h of double ? [0, -8.9] : [0]) {
        f.box(0xa09e94, len / 2, h, 0, len + 0.72, 0.98, width)
        for (const side of sides) {
          f.box(concrete, len / 2, h + 0.87, side * (width / 2 - 0.21), len + 0.74, 0.83, 0.37)
          f.box(c, len / 2, h - 0.71, side * 6.8, len + 0.82, 0.91, 0.68)
        }
      }
      for (let j = 0; j < n; j++) {
        const l = (len * j) / n,
          r = (len * (j + 1)) / n
        const y0 = bottom(j / n),
          y1 = bottom((j + 1) / n)
        for (const side of sides) {
          const s = side * 6.8
          if (!double) girder(f, c, l, y0, r, y1, s, 0.75, 0.94)
          f.box(c, l, y0 / 2, s, 0.51, -y0, 0.48)
          girder(f, c, l, j % 2 ? y0 : 0, r, j % 2 ? 0 : y1, s, 0.42, 0.49)
          if (near) f.link(c, 0.22, [l, y0, s], [r, y1, -s])
        }
        f.box(c, l, y0 - 0.46, 0, 0.45, 0.66, 14.6)
      }
      // Land-side supports are omitted at pavement crossings.
      if (pier) {
        f.box(concrete, 0, bottom(0) - 1.52, 0, 4.1, 1.6, 17.1)
        const h = top + bottom(0) - rise(x, z) + 1
        for (const side of sides) f.box(0xa49f90, 0, bottom(0) - 1 - h / 2, side * 5.3, 3.33, h, 3.19)
      }
    })
  }
}

// Station 75733977, aerialways 180623086 and 919299953. Local +X points
// along the pair of cables towards the lower terminal. Fixed display cabin.
function tram(index, rect, rise) {
  const a = 0.0244,
    x = 463.41,
    z = 856.47
  const height = rise(x, z)
  const mast = 51.82 + rise(343.45, 853.55) - height
  const rail = (t) => 9.2 - (t / 120) * (mast - 9.2) + ((3.9 * t) / 120) * (1 + t / 120)
  rect(466.93, 857.69, a, 22.8, 17.56, 11.4)
  rect(343.45, 853.55, a, 3.74, 4.5, 51.82)
  index(x, z, (_, near, batch) => {
    const f = batch.frame(x, z, a, height)
    // Open-sided steel boarding hall. Keep the plaza between Moody and
    // the station, and the public walkway south of the building, clear.
    f.box(concrete, 3.45, -0.49, 1.15, 22.85, 1.93, 17.54)
    f.box(glass, 11.8, 2.95, 1.15, 5.5, 5.1, 16.82)
    f.box(silver, 3.39, 10.66, 0.99, 23.46, 0.47, 18.41)
    f.box(0xb4bfc1, 11.63, 8.52, 1.14, 5.86, 5.91, 17.6)
    f.box(0xd9ad26, 7.87, 8.67, 0, 3, 3.58, 14.99)
    f.box(steel, 1.44, 0.54, 0, 15.74, 0.39, 5.61)
    for (const side of sides) {
      const s = 1.12 + side * 8.51
      f.box(0x8b989a, 3.46, 8.05, s, 23.12, 5.1, 0.18)
      f.box(steel, 3.39, 5.48, s, 23.6, 0.31, 0.47)
      f.box(iron, 1, 9.18, 5.1 * side, 14.25, 0.54, 0.72)
      for (const t of [-5.1, 2.6, 10.3]) {
        f.link(silver, 0.47, [t, 0.4, s], [t - 2.68, 5.47, s])
        f.link(silver, 0.39, [t, 0.4, s], [t + 3.54, 5.47, s])
      }
      if (near) {
        for (let i = 0; i < 36; i++) f.box(silver, -7.84 + i * 0.64, 8.01, s + side * 0.15, 0.16, 4.96, 0.16)
        for (let t = -6; t < 8; t += 2.25) {
          f.box(steel, t, 1.09, side * 2.71, 0.088, 1.12, 0.09)
          f.box(0xe7a328, t, 0.74, side * 2.48, 2.26, 0.024, 0.09)
        }
        f.box(silver, 0.58, 1.64, side * 2.71, 13.34, 0.068, 0.069)
        f.part('lit', 0xffe9ba, 0, 5.34, s, 15, 0.064, 0.15)
      }
    }
    f.box(0x26383d, -8.36, 5.36, 0, 0.33, 0.97, 15.72)
    f.sign('PORTLAND AERIAL TRAM', -8.55, 5.36, 0, 9.58, 0.85, '#26383d', '#f6f2da', half)
    f.sign('Portland Aerial Tram', 3.7, 6.19, 9.99, 7.85, 0.87)
    f.box(0x334546, 3.7, 6.17, 9.86, 8, 1, 0.22)
  })

  index(343.45, 853.55, (_, near, batch) => {
    const f = batch.frame(x, z, a, height)
    f.box(silver, -120, mast - 1.1, 0, 5.52, 2.41, 14.41)
    f.box(steel, -120, mast - 2.95, 0, 4.21, 1.34, 9.58)
    for (const side of sides) {
      f.link(silver, 2.07, [-120, mast - 53, side], [-120, mast - 2.5, 3.63 * side])
      f.link(silver, 1.22, [-120, mast - 16, 3 * side], [-120, mast - 1.8, 6.28 * side])
      f.part('lit', 0xff8366, -120, mast + 0.26, 5.84 * side, 0.31, 0.32, 0.32)
      if (near)
        for (let t = -123; t <= -117; t += 1.2)
          f.part('tire', steel, t, mast - 0.41, 5.1 * side, 0.74, 0.74, 1.22)
    }
  })

  const along = (t) => [x + t * Math.cos(a), z + t * Math.sin(a)]
  for (const [l, r] of [
    [-320, -220],
    [-220, -120],
    [-120, -60],
    [-60, 0],
  ]) {
    index(...along((l + r) / 2), (_, near, batch) => {
      const f = batch.frame(x, z, a, height)
      const cable = (t) => (t < -120 ? mast + 0.069 * (-120 - t) : rail(t))
      for (const side of sides) {
        for (const offset of near ? [-0.36, 0.36] : [0]) {
          const s = 5.1 * side + offset
          for (let t = l; t < r; t += 10) f.link(iron, 0.091, [t, cable(t), s], [t + 10, cable(t + 10), s])
        }
      }
    })
  }
  index(...along(-30), (_, near, batch) => {
    const y = rail(-30) - 5.02,
      s = 5.1
    const f = batch.frame(...along(-30), a, height + y)
    f.box(steel, 0, 4.72, s, 3.62, 0.72, 1.16)
    f.box(silver, 0, 2.97, s, 0.67, 2.94, 0.8)
    // Rounded silver hull, dark wraparound window band, end caps and doors.
    f.part('wagon', 0xc2cdd0, 0, -0.2, s, 7.18, 2.75, 3.22)
    f.part('wagon', 0x243c4c, 0, 0.23, s, 7.34, 1.68, 3.34)
    f.box(silver, 0, 1.13, s, 6.35, 0.31, 3.28)
    f.box(silver, 0, -1.54, s, 6.23, 0.41, 2.81)
    for (const side of sides) {
      f.link(silver, 0.2, [0, 2.42, s], [side * 1.91, 1.19, s])
      if (near) {
        for (const t of [-2.42, -0.97, 0, 0.97, 2.42])
          f.box(silver, t, 0.23, s + 1.68 * side, 0.081, 1.69, 0.058)
        f.box(0xebad35, 0, -0.63, s + 1.65 * side, 6.47, 0.069, 0.06)
        f.part('lit', 0xffdba3, 0, 1.01, s + 1.68 * side, 5.95, 0.066, 0.053)
      }
    }
  })
}

function boat(f, n, near) {
  const trim = [0x23556b, 0x405c4d, 0x9a4531, 0x21384e, 0xd0b99c][n % 5]
  const length = 8.3 + (n % 3) * 0.72
  f.part('wagon', cream, 0, 0.46, 0, length, 1.1, 2.82, 0, Math.PI)
  f.box(trim, 0, 0.41, 0, length * 0.935, 0.17, 2.88)
  f.box(0xe6ded0, 0, 1.17, 0, length * 0.81, 0.29, 2.74)
  f.part('coupe', glass, 0, 1.65, 0, length * 0.53, 0.73, 2.31)
  f.box(cream, 0.17, 2.06, 0, length * 0.41, 0.15, 2.54)
  if (n % 3 === 0) {
    f.part('wagon', silver, -0.51, 2.53, 0, 2.42, 0.88, 1.77)
    f.box(trim, -0.48, 3, 0, 2.86, 0.14, 1.98)
    return
  }
  const mast = 11 + (n % 4)
  f.rod(silver, 0.38, mast / 2 + 1, 0, 0.128, mast - 2)
  f.box(trim, -1.6, 3.05, 0, 4.13, 0.27, 0.22)
  f.box(silver, 0.38, 7.23, 0, 0.085, 0.094, 2.96)
  if (near) {
    for (const side of sides) {
      f.link(steel, 0.029, [0.38, mast, 0], [side * 3.85, 1.08, 0])
      f.link(steel, 0.024, [0.38, mast - 0.64, 0], [0.38, 1.28, side * 1.42])
      f.rod(concrete, -1.94, 0.81, 1.49 * side, 0.24, 0.91)
    }
    f.part('bulb', 0xffe8b6, 0.38, mast + 0.05, 0, 0.13, 0.16, 0.13)
  }
}

// RiverPlace floating docks A–D, H and the outer breakwater (OSM ways
// 421577035/39/44/48/54 and 58122652). Boats and berth occupancy are illustrative.
function marina(index, rise) {
  function dock(x, z, u, v, width, berths = 0) {
    const a = Math.atan2(v - z, u - x),
      length = Math.hypot(u - x, v - z)
    const steps = Math.ceil(length / 10)
    for (let i = 0; i < steps; i++) {
      const at = (p) => [x + ((u - x) * p) / steps, z + ((v - z) * p) / steps]
      const [l, r] = at(i),
        [m, n] = at(i + 1)
      const [cx, cz] = at(i + 0.5)
      index(cx, cz, (_, near, batch) => {
        const f = batch.frame(l, r, a, rise(l, r))
        const delta = rise(m, n) - rise(l, r),
          h = length / steps
        girder(f, 0x695441, 0, 0.28, h, delta + 0.28, 0, width, 0.59)
        girder(f, 0xb9936b, 0, 0.61, h, delta + 0.61, 0, width, 0.12)
        f.rod(iron, 0, 1.37, 0, 0.32, 3.27)
        f.rod(cream, 0, 3.08, 0, 0.34, 0.18)
        if (near && i % 3 === 0) f.part('bulb', 0xffdd95, 0, 3.24, 0, 0.25, 0.24, 0.25)
        if (berths && i) {
          f.box(0x976e49, 0, 0.38, -5.97, 1.1, 0.55, 11.21)
          if (berths > 1 || i % 3 !== 1) {
            const bx = cx + 6.62 * Math.sin(a),
              bz = cz - 6.62 * Math.cos(a)
            boat(batch.frame(bx, bz, a - half, rise(bx, bz)), berths * 7 + i, near)
          }
        }
      })
    }
  }
  dock(287, -455, 294, -412, 2.1)
  dock(294, -412, 303, -367, 2.1)
  dock(303, -367, 322, -322, 2.1)
  dock(322, -322, 382, -346, 2.2, 1)
  dock(303, -367, 364, -392, 2.2, 2)
  dock(294, -412, 350, -435, 2.2, 3)
  dock(287, -455, 321, -469, 2.2)
  dock(301, -491, 370, -462, 4.1)
  dock(370, -462, 419, -345, 4.1)
  dock(419, -345, 416, -322, 4.1)
}

export function waterfront(index, { rect }, rise) {
  marina(index, rise)
  viaduct(
    index,
    rect,
    rise,
    [
      [261, 230],
      [297, 160, true],
      [327, 128],
      [380, 84, true],
      [485, 8, true],
      [621, -108, true],
      [731, -202],
      [773, -248],
    ],
    true,
  )
  tilikum(index, rect, rise)
  viaduct(
    index,
    rect,
    rise,
    [
      [212, 724],
      [302, 715],
      [381, 706, true],
      [503, 693, true],
      [581, 685, true],
      [722, 669, true],
      [873, 653, true],
      [961, 643],
    ],
    false,
  )
  tram(index, rect, rise)
}
