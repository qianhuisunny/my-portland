import { pedestrians } from './pedestrians.js'
import { rise } from './grade.js'
import { clear } from './clearance.js'
import path from '../../world/city/walk.json' with { type: 'json' }

// Pick short straight runs beside the walk. Keep both feet on paths and
// forecourts, out of traffic, stationary stalls and platform tracks.
export function footTraffic(root, terrain, obstacles, route = { path, clear, rise }) {
  function groundAt(x, z) {
    return terrain.height(x, z) + route.rise(x, z)
  }
  function clearWalk(x, z) {
    const h = terrain.height(x, z)
    return (
      h !== 0.045 &&
      h !== 0 &&
      h !== 0.018 &&
      h !== 0.35 &&
      route.clear(x, z) &&
      !terrain.blocked(x, z) &&
      !obstacles.blocked(x, z)
    )
  }
  return pedestrians(root, route.path, groundAt, clearWalk)
}
