import plan from '../../../../assets/shops/tigard/symposium-coffee-main-street/interactions.json' with { type: 'json' }

export { plan }

// Front bay and rear extension share one exterior. The shared seam is internal.
// x points right as seen from Main Street. +z points out toward the street.
const walls = [
  [5.02,0],[-5.02,0],[-4.88,-4.61],[-7.47,-4.73],[-7.32,-8.38],
  [-6.79,-21.16],[-1.50,-20.93],[-1.43,-22.70],[1.25,-22.58],[1.17,-20.73],
  [5.95,-20.42],[5.42,-7.78],
]

export function interior(x,z) {
  return (z<.45 && z> -4.69 && Math.abs(x)<(z> -1.3 ? .59 : .93))
    || (z< -1.98 && z> -2.46 && x>0 && x<2.8)
}

export function walkable(x,z,room=true) {
  if (x < -34 || x > 23 || z < -24 || z > 20) return false
  if (room && interior(x,z)) return true
  let inside = false
  for (let i=0;i<walls.length;i++) {
    const [a,b]=walls[i], [c,d]=walls[(i+1)%walls.length]
    if ((b>z)!==(d>z) && x<a+(z-b)*(c-a)/(d-b)) inside=!inside
    const u=c-a,v=d-b
    const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
    if ((x-a-u*t)**2+(z-b-v*t)**2<.34**2) return false
  }
  return !inside
}

// The chair is reachable only during the guided sit / stand transition.
export function route(x,z,goal) {
  const {door,aisle,chair,seat,counter,exit}=plan
  if (goal==='seat') return [aisle,chair,seat]
  if (goal==='stand') return [chair,aisle,door,exit]
  if (goal==='leave') return [[0,z],door,exit]
  if (interior(x,z)) return [[0,z],counter]
  return [[0,Math.max(.8,z)],door,counter]
}

export const byDoor = (x,z) => z>=.34 && z<=11 && Math.abs(x)<=1.95
