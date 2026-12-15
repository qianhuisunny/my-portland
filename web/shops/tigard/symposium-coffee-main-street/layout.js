import plan from '../../../../assets/shops/tigard/symposium-coffee-main-street/interactions.json' with { type: 'json' }

export { plan }

// Front bay and rear extension share one exterior. The shared seam is internal.
// x points right as seen from Main Street. +z points out toward the street.
const walls = [
  [5.02,0],[-5.02,0],[-4.88,-4.61],[-7.47,-4.73],[-7.32,-8.38],
  [-6.79,-21.16],[-1.50,-20.93],[-1.43,-22.70],[1.25,-22.58],[1.17,-20.73],
  [5.95,-20.42],[5.42,-7.78],
]

// Clear floor around the ladder, window seats, glazed alcove and L-shaped bar.
// Limits include standing clearance. A seated player can enter the reserved chair.
const blockers = [
  [-4.59,-1.55,-1.995,0], [1.55,4.65,-1.995,0],
  [-4.59,-3.37,-5.32,-1.31], [-4.59,-2.518,-7.27,-5.161],
  [-2.89,-.558,-4.187,-2.829],
  [.365,5.42,-7.56,-4.17],
]
const outside = [
  [-4.97,-.339,.036,1.426], [-7.562,-4.97,-4.541,1.575],
  [1.456,2.712,.06,1.134], [3.88,5.47,.06,1.274],
]
const hits = (areas,x,z) => areas.some(([left,right,back,front]) =>
  x>left && x<right && z>back && z<front)

export function interior(x,z) {
  if (x>.069 && x<.605 && z> -1.37 && z<.45) return true
  if (x< -4.456 || x>4.631 || z< -7.146 || z> -.389) return false
  if (x>.553 && x<1.245 && z> -1.381) return false // open door leaf
  return !hits(blockers,x,z) && Math.hypot(x-.737,z+6.518)>.946
}

export function walkable(x,z,room=true) {
  if (x < -34 || x > 23 || z < -24 || z > 20) return false
  if (room && interior(x,z)) return true
  if (hits(outside,x,z)) return false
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

// Visibility graph over fixed, unobstructed aisle junctions. Test the direct
// line first. This also handles walking to the register from either side of
// the merchandise ladder or cancelling while carrying a drink.
const junctions = [
  plan.door, plan.aisle, [1.393,-2.258], [1.13,-2.29], [-1.24,-2.24], [-3.13,-2.445],
  [-3.118,-4.65], [-2.236,-4.75], [-1.238,-5.73], [-.331,-4.41],
  [.09,-3.996], [.088,-2.538], [-.536,-5.866], plan.chair,
]
export function clear(a,b) {
  const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.025)
  for (let i=1;i<=count;i++) {
    if (!walkable(a[0]+(b[0]-a[0])*i/count,a[1]+(b[1]-a[1])*i/count)) return false
  }
  return true
}
function path(from,to) {
  if (clear(from,to)) return [to]
  const points=[from,...junctions,to], last=points.length-1
  const cost=points.map(()=>Infinity), previous=[], visited=new Set()
  cost[0]=0
  while (true) {
    let next=-1
    for (let i=0;i<points.length;i++) {
      if (!visited.has(i) && cost[i]<(next<0?Infinity:cost[next])) next=i
    }
    if (next<0) return []
    if (next===last) break
    visited.add(next)
    const [x,z]=points[next]
    points.forEach(([u,v],i)=>{
      if (visited.has(i)) return
      const d=cost[next]+Math.hypot(u-x,v-z)
      if (d<cost[i] && clear(points[next],points[i])) {
        cost[i]=d
        previous[i]=next
      }
    })
  }
  const result=[]
  for (let i=last;i>0;i=previous[i]) result.unshift(points[i])
  return result
}
export function route(x,z,goal) {
  if (goal==='seat') {
    const steps=path([x,z],plan.chair)
    return steps.length?[...steps,plan.seat]:[]
  }
  if (goal==='stand') return [plan.chair,...path(plan.chair,plan.exit)]
  if (goal==='leave') return path([x,z],plan.exit)
  return path([x,z],goal==='pickup'?plan.pickup:plan.counter)
}
export const byDoor = (x,z) => z>=.34 && z<=11 && Math.abs(x-plan.door[0])<=1.95
