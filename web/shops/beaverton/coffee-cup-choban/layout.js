import { route } from '../../path.js'
import { plan } from './order.js'

export const start = [-10.08, 7.8]
export function open(x, z) {
  return !(
    (x > -6.72 && x < 2.26 && z > -3.13 && z < 0.32) ||
    (x > -7.38 && x < -6.44 && z > -1.39 && z < 0.2) ||
    (Math.abs(x) < 0.95 && z > -0.1 && z < 0.73)
  )
}
export function toDoor(point, free) {
  return route(
    point,
    plan.meet,
    [
      [-7.1, 0.97],
      [-7.8, -1.9],
      [-7.25, -3.61],
      [2.85, -3.62],
      [2.78, 1.35],
      [-1.53, 1.25],
      [0.1, 1.3],
      [-3.5, 7],
      start,
      [-10, 1.3],
      [-10, 6],
    ],
    free,
  )
}
