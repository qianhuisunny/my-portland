import { cycle, scrambleStart } from './flow.js'
import { measure } from '../city/guide.js'

const PI = Math.PI
const smooth = (t) => t * t * (3 - 2 * t)
const turn = (a, b, t) =>
  a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * smooth(Math.min(1, Math.max(0, t)))
const angle = ([x, z], [u, v]) => Math.atan2(v - z, u - x)

// Routes are short pieces of continuous sidewalk. A trip finishes by
// turning to a window, a companion or a stop, never by teleporting.
function stroll(points, speed, offset, style, pause, endLook, waitFor) {
  const { lengths, metres } = measure(points)
  const travel = metres / speed + 0.48
  const duration = waitFor ? cycle : travel + pause
  const first = angle(points[0], points[1]),
    last = angle(points.at(-2), points.at(-1))
  function at(d) {
    let j = 1
    while (j < points.length - 1 && d > lengths[j]) j++
    const [x, z] = points[j - 1],
      [u, v] = points[j]
    const p = (d - lengths[j - 1]) / (lengths[j] - lengths[j - 1])
    return [x + (u - x) * p, z + (v - z) * p]
  }
  return {
    points,
    style,
    waitFor,
    travel,
    offset,
    sample(time) {
      const clock = time + offset + duration * 2
      const lap = Math.floor(clock / duration),
        back = lap % 2 === 1
      const t = clock - lap * duration
      const start = back ? last + PI : first,
        finish = back ? first + PI : last
      let d = Math.min(travel, t)
      const pace = Math.min(1, d / 0.48, (travel - d) / 0.48)
      const s =
        d < 0.48
          ? (speed * d * d) / 0.96
          : travel - d < 0.48
            ? metres - (speed * (travel - d) ** 2) / 0.96
            : speed * (d - 0.24)
      const dist = back ? metres - s : s
      const [x, z] = at(dist)
      const dir = angle(at(Math.max(0, dist - 0.62)), at(Math.min(metres, dist + 0.62))) + (back ? PI : 0)
      const look = endLook?.[back ? 0 : 1] ?? finish + (waitFor ? 0.16 : 1.44)
      let yaw = t < travel ? dir : turn(finish, look, (t - travel) / 0.8)
      if (t > duration - 1.17) yaw = turn(look, finish + PI, (t - duration + 1.17) / 1.17)
      return { x, z, yaw: t < 0.08 ? start : yaw, pace, metres: s }
    },
  }
}

function stop(x, z, yaw, style, seat = false) {
  return { style, seat, points: [[x, z]], sample: () => ({ x, z, yaw, pace: 0, metres: 0 }) }
}

// Continue up the sidewalk after crossing, turn to a display, then
// approach the curb in time for the next walk indication. With no long
// pile-up at the light the line of sight across the street stays clear.
function sidewalks({ points, waitFor }, i) {
  function path([x, z]) {
    const a = i % 3
    if (z > 89 && x > -172 && x < -160) {
      if (i === 1 || i === 2 || i === 14)
        return [
          [-166.68, 102.23],
          [-166.88, 106.35],
          [-167.58, 111.13],
          [-167.47, 116.58 + a],
        ]
      return [
        [-168.63, 99.73],
        [-171.72, 99.27],
        [-174.23, 98.84],
        [-179.36, 98.68],
        [-182.09, 99.74],
        [-185.19, 102.84],
        [-186.17 - (i % 5) * 0.854, 103.86 - (i % 5) * 0.29],
      ]
    }
    if (z > 77 && z < 89 && x > -172 && x < -160) {
      if (i === 1 || i === 2 || i === 16)
        return [
          [-167.2, 80.12],
          [-166.98, 73.21],
          [-167.25, 62.28 + a * 2],
        ]
      return [
        [-169.23, 81.64],
        [-179.71, 81.36],
        [-185.36 - a - i * 0.17, 81.87],
      ]
    }
    if (x > -154 && z > 78 && z < 86)
      return [
        [x < -151 ? -151.71 : -149.57, 80.25],
        [-149.16, 80.09],
        [-146.36, 80.42],
        [-139.57 + a, 80.2],
      ]
    if (x > -155 && z >= 96 && i < 6)
      return [
        [-150.09, 100.11],
        [-150.04, 102.63],
        [-149.76, 103.72 + (i - 4) * 1.183],
      ]
    if (x > -155 && z >= 96)
      return [
        [-149.58, 99.06],
        [-149.28, 97.87],
        [-148.61, 97.37],
        [-143.92, 97.19],
        [-143.07 + a * 1.21, 97.15],
      ]
    if (z > 80 && x < -210)
      return z < 88
        ? [
            [-224.84, 82.35],
            [-215.71 + a, 82.22],
          ]
        : [
            [-230.19, 100.47],
            [-230.34, 105.54],
            [-230.22, 110.13 + a],
          ]
    if (x < -230 && x > -236 && z < 10)
      return [
        [-231.47, 5.1],
        [-229.83, 4.15],
        [-221.29, 4.38],
        [-216.37 + a, 4.74],
      ]
    if (x < -230 && x > -236 && z > 16) {
      if (x < -232)
        return [
          [-233.36, 21.51],
          [-232.12, 23.57],
          [-232.08, 35.08 + a],
        ]
      return [
        [-229.22, 18.45],
        [-228.51, 19.29],
        [-226.22, 19.09],
        [-218.96 + a, 18.65],
      ]
    }
    if (x < -242 && z > 16)
      return [
        [-247.91, 19.68],
        [-247.42, 25.11],
        [-247.29, 33.67 + a],
      ]
    if (x < -242 && z < 10)
      return [
        [-247.94, 5.1],
        [-247.72, -3.04],
        [-247.87, -9.2 - a],
      ]
    if (x < -165 && z < 10)
      return [
        [-169.63, 3.53],
        [-175.46, 3.51],
        [-186.66 + a, 3.16],
      ]
    if (x < -165 && z > 13)
      return [
        [-168.8, 17.79],
        [-176.71, 17.89],
        [-185.91 + a, 18.13],
      ]
    return []
  }
  return waitFor ? [path(points[0]), path(points.at(-1))] : []
}
function throughTrip(actor, i) {
  const sides = sidewalks(actor, i)
  if (!sides.length) return actor
  const points = actor.points
  const paths = sides.map((more, j) => {
    if (!more.length) return
    const path = [points.at(j ? -1 : 0), ...more]
    const speed = 1.19 + (i % 5) * 0.047
    const remaining = cycle - actor.travel
    const pause = remaining - 2 * (measure(path).metres / speed + 0.48) - 2.06
    if (pause < 1.45) throw Error('Short return ' + i)
    return stroll(path, speed, 0, actor.style, pause)
  })
  const original = actor.sample
  actor.points = [...sides[0]].reverse().concat(points, sides[1])
  actor.crossing = points
  actor.sample = (time) => {
    const t = time + actor.offset + cycle * 2
    const back = Math.floor(t / cycle) % 2
    const next = paths[1 - back],
      walk = t % cycle
    if (!next || walk < actor.travel) return original(time)
    const dt = walk - actor.travel
    const step = next.sample(dt)
    const facing = back ? angle(points[1], points[0]) : angle(points.at(-2), points.at(-1))
    const end = cycle - walk
    if (dt < 0.57) step.yaw = turn(facing, step.yaw, dt / 0.57)
    if (end < 2.06) step.yaw = turn(angle(next.points[1], next.points[0]), facing + PI, 1 - end / 2.06)
    return step
  }
  return actor
}

export function neighbours() {
  const actors = []
  function walk(points, speed, offset, style = 'coat', pause = 5, look) {
    actors.push(stroll(points, speed, offset, style, pause, look))
  }
  function wait(x, z, deg, style = 'coffee', seat = false) {
    actors.push(stop(x, z, (deg * PI) / 180, style, seat))
  }
  function cross(points, delay, style, speed = 1.38) {
    actors.push(stroll(points, speed, -delay, style, 0, null, 'ns'))
  }
  // A pair from the marquee, an oncoming reader and a shopper using
  // the far crossing. Stagger the departures, then wait on the pavement.
  cross(
    [
      [-167.58, 81.47],
      [-167.22, 84.42],
      [-166.99, 95.93],
      [-167.55, 99.83],
    ],
    1.72,
    'tote',
  )
  cross(
    [
      [-166.66, 81.35],
      [-166.39, 84.57],
      [-166.15, 95.78],
      [-166.59, 100.11],
    ],
    1.95,
    'coat',
    1.37,
  )
  cross(
    [
      [-165.44, 100.27],
      [-165.26, 96.32],
      [-165.61, 84.23],
      [-165.05, 81.53],
    ],
    2.92,
    'books',
    1.51,
  )
  cross(
    [
      [-166.32, 80.49],
      [-166.68, 83.53],
      [-166.51, 96.78],
      [-168.08, 98.37],
    ],
    4.82,
    'coffee',
    1.45,
  )
  cross(
    [
      [-151.46, 80.22],
      [-150.01, 96.38],
      [-149.81, 99.37],
    ],
    2.11,
    'pack',
  )
  cross(
    [
      [-150.99, 99.42],
      [-151.97, 79.69],
    ],
    3.49,
    'tote',
    1.48,
  )
  cross(
    [
      [-231.26, 82.91],
      [-230.61, 99.76],
    ],
    3.18,
    'coat',
  )
  cross(
    [
      [-229.57, 99.43],
      [-230.07, 82.87],
    ],
    4.74,
    'coffee',
  )
  cross(
    [
      [-169.19, 4.63],
      [-169.09, 15.92],
      [-168.98, 17.34],
    ],
    2.63,
    'bag',
  )
  cross(
    [
      [-168.11, 17.46],
      [-168.3, 4.32],
    ],
    4.15,
    'coat',
  )
  cross(
    [
      [-232.76, 6.34],
      [-231.51, 18.19],
    ],
    1.51,
    'pack',
  )
  cross(
    [
      [-230.62, 18.31],
      [-231.54, 17.91],
      [-233.53, 14.81],
      [-233.89, 6.36],
    ],
    3.33,
    'coffee',
  )
  function over(points, delta, style, speed = 1.39) {
    actors.push(stroll(points, speed, -23.68 - delta, style, 0, null, 'ew'))
  }
  over(
    [
      [-165.28, 99.45],
      [-153.3, 98.49],
      [-149.47, 98.71],
    ],
    1.1,
    'coffee',
  )
  over(
    [
      [-166.53, 99.11],
      [-151.4, 98.61],
    ],
    1.28,
    'coat',
  )
  over(
    [
      [-150.51, 99.33],
      [-153.24, 99.51],
      [-165.96, 99.77],
    ],
    2.7,
    'umbrella',
  )
  over(
    [
      [-165.23, 82.48],
      [-149.55, 82.26],
    ],
    1.2,
    'pack',
  )
  over(
    [
      [-152.15, 78.98],
      [-164.4, 80.26],
    ],
    2.2,
    'books',
  )
  over(
    [
      [-166.63, 18.1],
      [-163.11, 17.23],
      [-157.02, 16.86],
      [-154.91, 17.77],
    ],
    1.7,
    'coat',
  )
  over(
    [
      [-154.83, 16.85],
      [-157.49, 16.04],
      [-163, 16.42],
      [-166.87, 17.2],
    ],
    3.8,
    'coffee',
  )
  over(
    [
      [-166.74, 2.83],
      [-154.53, 2.38],
    ],
    1.24,
    'bag',
  )

  // 11th & Couch. After the vehicles have cleared, four corners get
  // a pedestrian-only phase, including both marked diagonal crossings.
  const northEdge = [
    [-246.36, 6.58],
    [-239.74, 4.602],
    [-232.91, 6.44],
  ]
  over(northEdge, 1.76, 'coat', 1.44)
  function diagonal(points, delay, style, speed = 1.43) {
    actors.push(stroll(points, speed, -scrambleStart - delay, style, 0, null, 'scramble'))
  }
  diagonal(
    [
      [-245.83, 18.82],
      [-244.72, 17.34],
      [-235.12, 8.41],
      [-233.68, 6.64],
    ],
    0.75,
    'tote',
  )
  diagonal(
    [
      [-245.11, 19.4],
      [-243.99, 17.87],
      [-234.46, 8.96],
      [-232.54, 7.16],
    ],
    1.04,
    'umbrella',
    1.44,
  )
  diagonal(
    [
      [-233.79, 20.43],
      [-239.45, 12.81],
      [-244.12, 7.86],
      [-245.68, 6.94],
    ],
    1.29,
    'books',
    1.38,
  )
  diagonal(
    [
      [-244.92, 6.16],
      [-243.51, 7.54],
      [-237.86, 13.42],
      [-233.47, 19.77],
    ],
    0.41,
    'pack',
    1.49,
  )
  diagonal(
    [
      [-246.72, 18.38],
      [-246.97, 8.25],
      [-247.11, 6.21],
    ],
    1.74,
    'coat',
    1.13,
  )
  diagonal(
    [
      [-232.93, 19.25],
      [-240.53, 19.77],
      [-245.92, 19.96],
    ],
    2.92,
    'bag',
    1.17,
  )
  // North sidewalk of Couch. Pairs share a pace but keep separate strides.
  walk(
    [
      [-228.42, 4.79],
      [-207.84, 4.04],
      [-196.94, 3.68],
      [-191.76, 2.83],
      [-174.41, 2.62],
    ],
    1.19,
    12.67,
    'coffee',
    7,
  )
  walk(
    [
      [-228.73, 3.78],
      [-207.67, 3.06],
      [-197.82, 2.81],
      [-191.85, 2.04],
      [-174.36, 1.87],
    ],
    1.19,
    12.62,
    'bag',
    7,
  )
  walk(
    [
      [-172.54, 3.58],
      [-188.37, 3.42],
      [-191.51, 4.8],
      [-205.12, 3.9],
      [-217.1, 4.52],
      [-229.65, 4.66],
    ],
    1.46,
    4.3,
    'pack',
    8,
  )
  walk(
    [
      [-214.13, 2.81],
      [-207.17, 2.71],
      [-201.63, 2.28],
    ],
    0.97,
    9.7,
    'tote',
    6.8,
    [-1.57, -1.57],
  )
  walk(
    [
      [-189.72, 2.98],
      [-178.64, 2.57],
      [-172.11, 2.7],
    ],
    1.06,
    3.1,
    'coat',
    4.6,
    [-1.57, -1.57],
  )
  wait(-216.88, 2.92, -78, 'bag')
  wait(-224.49, 3.19, 24, 'coffee')
  wait(-223.53, 3.55, 200, 'talk')
  wait(-219.41, 5.51, 80, 'phone')
  wait(-187.22, 1.96, -70, 'tote')
  wait(-186.47, 1.99, -130, 'phone')
  // The bookshop side of this block has a much narrower walking strip.
  const bookWalk = [
    [-229.36, 19.33],
    [-214.57, 18.94],
    [-206.35, 18.82],
    [-196.22, 18.42],
    [-172.48, 17.72],
  ]
  walk(bookWalk, 1.27, 15, 'umbrella', 7.1)
  walk(bookWalk, 1.27, 27.4, 'pack', 7.1)
  walk([[-226.19, 19.13], ...bookWalk.slice(1)], 1.27, 35.9, 'books', 7.1)
  // The long Burnside display and 10th Avenue streetcar stop.
  const frontage = [
    [-228.67, 82.46],
    [-205.65, 82.07],
    [-191.32, 81.59],
    [-178.05, 81.28],
    [-169.01, 81.24],
  ]
  walk(frontage, 1.29, 41, 'tote', 6)
  walk(frontage, 1.29, 26, 'books', 6)
  walk(frontage, 1.29, 56, 'coat', 6)
  walk(
    [
      [-228.04, 83.07],
      [-205.87, 82.98],
      [-182.57, 82.34],
      [-170.93, 82.15],
    ],
    1.49,
    57,
    'pack',
    4.3,
  )
  walk(
    [
      [-175.95, 80.05],
      [-176.84, 81.08],
      [-186.76, 80.92],
      [-191.43, 80.79],
    ],
    1.07,
    2.4,
    'books',
    5.5,
    [-1.57, -1.57],
  )
  wait(-174.35, 80.18, -84, 'pack')
  wait(-173.52, 80.42, -149, 'talk')
  wait(-172.55, 80.31, 204, 'tote')
  wait(-170.95, 80.06, -98, 'phone')
  wait(-178.93, 80.09, -97, 'books')
  wait(-185.48, 80.48, -69, 'tote')
  wait(-184.75, 80.64, -120, 'coffee')
  wait(-192.28, 80.66, -95, 'phone')
  walk(
    [
      [-167.78, 80.61],
      [-167.58, 67.03],
      [-168.08, 47.41],
      [-168.39, 25.43],
    ],
    1.31,
    7.7,
    'bag',
    4.6,
  )
  walk(
    [
      [-167.78, 80.61],
      [-167.58, 67.03],
      [-168.08, 47.41],
      [-168.39, 25.43],
    ],
    1.31,
    23,
    'umbrella',
    4.6,
  )
  walk(
    [
      [-168.27, 23.95],
      [-167.74, 46.35],
      [-167.07, 66.48],
      [-166.98, 77.54],
    ],
    1.08,
    37.4,
    'coat',
  )
  wait(-168.07, 73.77, 165, 'books')
  wait(-168.29, 66.76, 192, 'coffee')
  wait(-167.61, 58.68, 184, 'phone')
  wait(-167.86, 53.37, 182, 'pack')
  wait(-155.61, 22.83, 181, 'pack')
  wait(-155.81, 33.1, 165, 'phone')
  wait(-155.77, 34.25, 221, 'coffee')
  walk(
    [
      [-151.82, 79.48],
      [-151.97, 69.21],
      [-152.16, 61.48],
      [-152.83, 51.82],
      [-153.68, 47.61],
      [-153.82, 35.57],
    ],
    1.24,
    3.46,
    'tote',
  )
  walk(
    [
      [-151.82, 79.48],
      [-151.97, 69.21],
      [-152.16, 61.48],
      [-152.83, 51.82],
      [-153.68, 47.61],
      [-153.82, 35.57],
    ],
    1.24,
    17.8,
    'coat',
  )
  // The closed slip is pedestrian space. Keep walkers on the low bed
  // or on the storefront sidewalk, clear of the tables and the sculpture.
  walk(
    [
      [-205.97, 99.23],
      [-204.96, 99.48],
      [-201.27, 101.03],
      [-198.58, 102.61],
      [-196.17, 103.62],
      [-188.67, 105.97],
      [-181.3, 108.91],
    ],
    1.23,
    15.8,
    'bag',
    4.36,
  )
  walk(
    [
      [-184.44, 107.76],
      [-191.19, 105.17],
      [-198.64, 102.39],
      [-202.65, 100.26],
      [-205.61, 99.38],
    ],
    1.28,
    4.43,
    'coat',
  )
  walk(
    [
      [-169.04, 99.91],
      [-171.42, 99.32],
      [-174.67, 98.62],
      [-177.42, 98.88],
      [-181.28, 99.16],
    ],
    1.18,
    3.71,
    'books',
  )
  wait(-168.93, 102.02, 148, 'coffee')
  wait(-169.75, 102.6, -43, 'talk')
  wait(-176.75, 102.15, 143, 'phone')
  wait(-192.82, 105.44, -83, 'bag')
  wait(-194.56, 104.92, 16, 'coat')
  wait(-184.47, 113.73, 71, 'phone')
  wait(-184.03, 114.79, 234, 'bag')
  wait(-184.88, 114.78, 321, 'coffee')
  wait(-175.74, 118.93, 30, 'talk')
  wait(-177.52, 117.26, -87, 'coffee', true)
  wait(-178.51, 115.71, 85, 'talk', true)
  wait(-174.76, 117.05, 74, 'coffee', true)
  wait(-173.74, 118.56, -92, 'phone', true)
  wait(-178.39, 124.16, 88, 'books', true)
  wait(-177.83, 125.5, -87, 'talk', true)
  wait(-171.08, 128.75, -86, 'coffee', true)
  // Friends share the public tables in the former Oak slip lane.
  wait(-183.06, 103.04, 71, 'talk', true)
  wait(-183.34, 104.23, -86, 'coffee', true)
  wait(-176.63, 105.4, 98, 'phone', true)
  wait(-176.4, 106.78, -90, 'talk', true)
  wait(-189.96, 101.61, -80, 'coffee', true)
  return actors.map(throughTrip)
}

// Keep the path schedule independent of frame rate. Between constrained
// points choose a passing side in local coordinates, with short lookahead.
// No candidate may leave a sidewalk for a live lane or pass through a prop.
export function walkers() {
  const actors = neighbours().map((item, id) => ({ ...item, id, shift: 0 }))
  const current = []
  return (time, dt, x, z, open, height, occupied) => {
    current.length = 0
    for (const actor of actors) {
      const pose = actor.sample(time)
      if (Math.hypot(pose.x - x, pose.z - z) > 76) continue
      Object.assign(actor, pose)
      actor.u = Math.cos(pose.yaw)
      actor.v = Math.sin(pose.yaw)
      current.push(actor)
    }
    for (const p of current) {
      const qx = p.x,
        qz = p.z
      if (p.seat || p.points.length === 1) continue
      let shift = 0
      function pass(u, v, r, fraction) {
        const dx = u - qx,
          dz = v - qz
        const along = dx * p.u + dz * p.v,
          side = dz * p.u - dx * p.v
        if (along < -0.65 || along > 2.3 || Math.abs(side) >= r) return
        const sign = Math.abs(side) < 0.07 ? (p.shift < 0 ? -1 : 1) : Math.sign(-side)
        const span = along > 0 ? Math.max(0, 1 - (along / 2.3) ** 2) : 1 + along / 0.65
        const choice = sign * (r - Math.abs(side)) * fraction * span
        if (Math.abs(choice) > Math.abs(shift)) shift = choice
      }
      pass(x, z, 0.89, 1)
      for (const other of current) {
        if (p === other) continue
        if (Math.abs(p.x - other.x) > 2.6 || Math.abs(p.z - other.z) > 2.6) continue
        pass(other.x, other.z, 0.654, other.points.length === 1 || !other.pace ? 1 : 0.62)
      }
      const base = height(qx, qz)
      const clear = (s) => {
        const u = qx - s * p.v,
          v = qz + s * p.u
        return open(u, v) && !occupied(u, v) && (!p.waitFor ? Math.abs(height(u, v) - base) < 0.105 : true)
      }
      if (shift && !clear(shift)) shift = clear(-shift) ? -shift : 0
      const next = p.shift + (shift * p.pace - p.shift) * (1 - Math.exp(-dt * 7.1))
      p.shift = Math.abs(next) > 0.003 ? next : 0
      // Ease a lateral step back into the clear corridor at a pinch point.
      while (Math.abs(p.shift) > 0.01 && !clear(p.shift)) p.shift *= 0.78
      if (Math.abs(p.shift) <= 0.01) p.shift = 0
      p.x = qx - p.shift * p.v
      p.z = qz + p.shift * p.u
    }

    // Resolve residual shoulder contact after a tight doorway or a turn.
    // Let a moving walker yield to a reader or a queue, and keep the old
    // displacement for a few steps so a companion doesn't snap back.
    function displace(p, dx, dz) {
      if (p.seat || p.points.length === 1) return false
      const x = p.x + dx,
        z = p.z + dz
      if (
        Math.hypot(x - p.baseX, z - p.baseZ) > 1.09 ||
        !open(x, z) ||
        occupied(x, z) ||
        (!p.waitFor && Math.abs(height(x, z) - height(p.baseX, p.baseZ)) > 0.105)
      )
        return false
      p.x = x
      p.z = z
      return true
    }
    const decay = Math.exp(-dt * 5.4)
    for (const p of current) {
      p.baseX = p.x
      p.baseZ = p.z
      if (Math.abs(p.dx) + Math.abs(p.dz) > 0.004) displace(p, p.dx * decay, p.dz * decay)
    }
    for (let k = 0; k < 4; k++) {
      let moved = false
      for (let i = 0; i < current.length; i++) {
        const p = current[i]
        for (let j = -1; j < i; j++) {
          const q = current[j]
          const dx = p.x - (q ? q.x : x),
            dz = p.z - (q ? q.z : z)
          const r = q ? 0.554 : 0.751
          if (Math.abs(dx) >= r || Math.abs(dz) >= r) continue
          const d = Math.hypot(dx, dz)
          if (d >= r - 0.001) continue
          const h = (r - d) / (d || 1),
            u = d ? h * dx : -r * p.v,
            v = d ? h * dz : r * p.u
          const both = q?.pace && p.pace
          let w = both ? 0.5 : !q?.pace ? 1 : 0
          if (w && !displace(p, w * u, w * v)) w = 0
          if (q && w < 1 && !displace(q, (w - 1) * u, (w - 1) * v)) displace(p, (1 - w) * u, (1 - w) * v)
          moved = true
        }
      }
      if (!moved) break
    }
    for (const p of current) {
      p.dx = p.x - p.baseX
      p.dz = p.z - p.baseZ
    }
    return current
  }
}
