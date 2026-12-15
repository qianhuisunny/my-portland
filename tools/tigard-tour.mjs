import { stepHeight } from '../web/tigard/navigation.js'
import { upper } from '../world/tigard/plan.js'

// Each key is [second, x, z, targetX, targetZ, targetHeight, verticalFov].
// All translations stay at walking height. Hold the real UI during a visit.
const scenes = [
  [
    'court',
    [
      [0, -9.6, 1.06, 12, 0, 4.87, 60],
      [2.1, -7.35, 0.3, 11, 0, 5.79, 58],
      [3.5, -6.15, -0.85, 8, -3.9, 4.37, 57],
      [5.6, -5.27, -3.18, -2.87, -4.798, 1.58, 57],
      [7.4, -4.987, -4.238, -2.871, -4.798, 1.363, 57],
    ],
  ],
  [
    'directory',
    7.4,
    10.5,
    [
      [7.57, 'E'],
      [8.68, 'find'],
      [10.47, 'Enter'],
    ],
  ],
  [
    'apple',
    [
      [10.5, -0.036, -47.25, 4.9, -53.2, 2.16, 65],
      [12.6, 1.81, -49.15, 4.9, -53.2, 2.52, 63],
      [14.1, 2.323, -50.91, 4.96, -53.2, 2.843, 61],
      [15.52, 2.746, -52.457, 6.34, -53.6, 2.36, 62],
      [17.68, 4.849, -53.18, 14.3, -54.285, 1.45, 65],
      [19, 6.36, -53.2, 13, -54, 1.49, 65],
    ],
  ],
  [
    'choose-mac',
    19,
    28,
    [
      [19.17, 'E'],
      [20.02, 'mac'],
      [20.94, 'walk'],
      [24.77, 'E'],
      [25.69, 'green'],
      [26.72, 'keep'],
      [27.85, 'Escape'],
    ],
  ],
  [
    'mac',
    [
      [28, 7.929, -56.612, 8.062, -57.734, 0.986, 65],
      [29.28, 7.533, -56.929, 8.09, -57.729, 1.008, 50],
      [30.85, 7.1, -56.78, 8.529, -58.061, 1.044, 49],
    ],
  ],
  [
    'phones',
    [
      [30.85, 7.162, -53.38, 8.04, -54.55, 1.046, 45],
      [32.8, 7.946, -53.663, 8.245, -54.55, 0.949, 43],
      [34.8, 8.82, -53.461, 9.12, -54.555, 0.98, 49],
    ],
  ],
  [
    'studio',
    [
      [34.8, 11.066, -52.866, 11.854, -51.84, 1.08, 55],
      [36.53, 12.28, -52.89, 13.2, -51.23, 1.252, 58],
      [38.1, 13.813, -53.146, 20.34, -51.481, 1.581, 63],
      [40, 16.532, -53.253, 21.864, -55.83, 1.827, 62],
    ],
  ],
  [
    'crystals',
    [
      [40, 1.167, 96.695, -4.9, 92.21, 2.29, 61],
      [41.97, 0.904, 94.04, -4.9, 91.87, 2.622, 61],
      [43.55, -0.05, 92.327, -4.96, 91.851, 2.349, 61],
      [45.9, -2.949, 91.815, -6.381, 93.794, 1.78, 63],
      [47.57, -4.934, 91.704, -10.237, 92.838, 1.52, 65],
      [49.19, -6.831, 92.288, -8.217, 93.009, 1.014, 53],
      [50.5, -7.061, 92.874, -8.17, 93.295, 0.904, 39],
    ],
  ],
  [
    'choose-crystal',
    50.5,
    53.5,
    [
      [50.62, 'E'],
      [51.45, 'pendant'],
      [52.35, 'keep'],
      [53.32, 'Escape'],
    ],
  ],
  [
    'atelier',
    [
      [53.5, -7.061, 92.874, -8.17, 93.295, 0.904, 39],
      [54.91, -7.055, 92.592, -8.236, 92.735, 1.099, 45],
      [56.5, -6.889, 91.737, -10.102, 92.531, 1.97, 61],
    ],
  ],
  [
    'bakery',
    [
      [56.5, 4.21, 121.925, 10, 119.35, 2.45, 62],
      [58.6, 5.906, 119.632, 10, 119.35, 2.834, 61],
      [60.5, 8.268, 119.318, 15.146, 118.891, 1.524, 65],
      [62.5, 10.972, 119.212, 13.18, 118.051, 1.439, 65],
      [63.56, 11.879, 118.08, 16.21, 118.43, 1.455, 64],
      [65, 13.92, 117.231, 15.841, 118.46, 1.131, 59],
      [66.5, 15.966, 117.418, 17.368, 118.511, 1.196, 55],
      [67.84, 17.548, 117.495, 17.678, 118.595, 1.251, 54],
    ],
  ],
  [
    'tray',
    67.84,
    71.17,
    [
      [67.94, 'E'],
      [68.48, 'keep'],
      [69.14, 'sea-salt'],
      [69.91, 'keep'],
      [71.02, 'Escape'],
    ],
  ],
  [
    'pastry',
    [
      [71.17, 19.654, 117.441, 21.269, 118.555, 1.219, 56],
      [73.05, 21.893, 117.564, 22.942, 118.822, 1.145, 52],
      [74.8, 23.875, 117.48, 24.672, 118.728, 1.188, 56],
      [76.07, 25.21, 117.395, 26.833, 119.189, 1.664, 61],
      [77.94, 27.036, 116.94, 28.247, 119.974, 1.737, 62],
    ],
  ],
  [
    'east-door',
    [
      [77.94, 30.132, 110.138, 26.447, 115.446, 2.1, 63],
      [79.9, 27.86, 109.413, 26.203, 115.513, 2.334, 63],
      [82.5, 24.738, 109.627, 25.618, 115.541, 2.19, 64],
    ],
  ],
  [
    'oregon',
    [
      [82.5, -0.338, -91.457, 4.9, -89.1, 2.291, 60],
      [84.19, 1.718, -91.49, 4.95, -89.584, 2.249, 61],
      [86.1, 2.67, -89.406, 5.56, -89.624, 1.996, 64],
      [88.53, 5.45, -89.102, 10.71, -88.12, 1.334, 65],
      [90.12, 7.281, -89.246, 8.368, -90.323, 1.43, 62],
      [91.5, 8.255, -89.388, 8.347, -90.377, 1.433, 60],
    ],
  ],
  [
    'souvenir',
    91.5,
    94.96,
    [
      [91.61, 'E'],
      [92.42, 'next'],
      [93.03, 'next'],
      [93.74, 'keep'],
      [94.83, 'Escape'],
    ],
  ],
  [
    'pantry',
    [
      [94.96, 10.373, -86.825, 11.13, -85.584, 1.52, 56],
      [96.93, 12.214, -86.621, 12.82, -85.824, 1.298, 54],
      [99.5, 14.398, -86.741, 17.057, -85.59, 1.535, 60],
    ],
  ],
  [
    'mezzanine',
    [
      [99.5, 5.7, -7.968, 12.3, -7.4, 6.455, 61],
      [102.14, 9.134, -7.191, 13.978, -6.83, 6.8, 62],
      [104.37, 11.71, -6.405, 17.54, -7.03, 6.69, 61],
      [106.25, 14.076, -5.571, 16.184, -8.3, 6.787, 59],
      [108, 14.791, -4.225, 15.591, -8.3, 6.776, 55],
    ],
  ],
]

// Interpolate each measured coordinate and the unwrapped sightline separately.
// Monotone slopes prevent overshoot at glass and table edges.
function track(keys, index) {
  const intervals = keys.slice(1).map((k, i) => (k[index] - keys[i][index]) / (k[0] - keys[i][0]))
  const slope = keys.map((_, i) => {
    const a = intervals[i - 1] ?? intervals[0],
      b = intervals[i] ?? intervals.at(-1)
    return a * b > 0 ? (2 * a * b) / (a + b) : 0
  })
  return (t) => {
    const i = keys.findLastIndex((q, j) => q[0] <= t && j < keys.length - 1)
    const a = keys[i],
      b = keys[i + 1],
      span = b[0] - a[0],
      u = (t - a[0]) / span,
      r = 1 - u
    return (
      a[index] * r * r * (3 - 2 * r) +
      b[index] * u * u * (3 - 2 * u) +
      span * u * r * (slope[i] * r - slope[i + 1] * u)
    )
  }
}
export const fps = 30
export const duration = 108
const tick = (t) => Math.round(t * fps)
export const shots = scenes.map(([name, data, end, commands]) => {
  if (commands)
    return {
      name,
      start: tick(data),
      end: tick(end),
      commands: new Map(commands.map(([s, action]) => [tick(s), action])),
    }
  const height = (x) => (name === 'mezzanine' ? Math.min(upper, (x * upper) / 11) : 0)
  let yaw
  const keys = data.map(([t, x, z, u, v, y, fov]) => {
    const a = Math.atan2(x - u, z - v)
    yaw = yaw === undefined ? a : yaw + Math.atan2(Math.sin(a - yaw), Math.cos(a - yaw))
    const pitch = Math.atan2(y - 1.65 - height(x), Math.hypot(x - u, z - v))
    return [t, x, z, yaw, pitch, fov]
  })
  const curves = [1, 2, 3, 4, 5].map((i) => track(keys, i))
  return {
    name,
    start: tick(keys[0][0]),
    end: tick(keys.at(-1)[0]),
    pose(frame) {
      const t = Math.max(keys[0][0], frame / fps)
      const [x, z, bearing, tilt, fov] = curves.map((f) => f(t))
      return { x, z, h: height(x), bearing, tilt, fov }
    },
  }
})
export function inspect() {
  let next = 0
  const warnings = []
  for (const shot of shots) {
    if (shot.start !== next) throw Error('Cut at ' + shot.name)
    next = shot.end
    if (!shot.pose) continue
    let prior,
      blocked = false,
      peak = 0,
      spin = 0
    for (let f = shot.start; f < shot.end; f += 0.5) {
      const p = shot.pose(f)
      const h = stepHeight(p.x, p.z, p.h)
      if (h === null || Math.abs(h - p.h) > 0.02) {
        if (!blocked) warnings.push([shot.name, 'blocked', f, Number(p.x.toFixed(3)), Number(p.z.toFixed(3))])
        blocked = true
      } else blocked = false
      if (prior) {
        peak = Math.max(peak, Math.hypot(p.x - prior.x, p.z - prior.z, p.h - prior.h) * fps * 2)
        spin = Math.max(spin, (180 * Math.abs(p.bearing - prior.bearing) * fps * 2) / Math.PI)
      }
      prior = p
    }
    if (peak > 1.9 || spin > 64) warnings.push([shot.name, 'speed', peak.toFixed(3), spin.toFixed(1)])
  }
  if (next !== duration * fps) throw Error('Incomplete route')
  if (warnings.length) throw Error(JSON.stringify(warnings))
}
