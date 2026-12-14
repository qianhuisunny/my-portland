import plan from '../../../../assets/shops/beaverton/coffee-cup-choban/interactions.json' with {type: 'json'}
export { plan }
export function walkable(x,z) {
  if (Math.abs(x)>10 || z < -8 || z>10) return false
  if (Math.abs(x)<2.42 && z>-3.94 && z<0.68) return false
  return Math.hypot(Math.abs(x)-1.86,z-0.36)>0.67
}

// Return to the front via the closest side without crossing the kiosk.
export function route(x,z) {
  const path = []
  if (z<1.28) {
    const side = x < 0 ? -2.94 : 2.94
    if (z < -3.9) path.push([x,-4.45],[side,-4.45])
    else if (Math.abs(x)>2.42) path.push([side,z])
    if (z<0.68 || Math.abs(x)>2.42) path.push([side,1.5])
    else path.push([x,1.5])
  }
  path.push([0.28,1.5],plan.window)
  return path
}
