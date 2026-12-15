// Shared signal clock for the two east-west streets and the streetcar.
// Timings represent a busy afternoon, not a PBOT operating plan.
export const cycle = 68
export const scrambleStart = 50
export function phase(time, eastWest, scramble = false) {
  const t = ((time % cycle) + cycle) % cycle
  if (eastWest) {
    const stop = scramble ? scrambleStart - 5 : cycle - 3
    return t < 23 || t >= stop ? 'red' : t < stop - 3 ? 'green' : 'amber'
  }
  return t >= 20 ? 'red' : t < 17 ? 'green' : 'amber'
}

const paths = {
  Burnside: [
    [-388, 95],
    [-317.61, 93.33],
    [-237.991, 90.905],
    [-215.707, 90.243],
    [-159.387, 89.268],
    [-79.41, 87.308],
    [0.4, 85.43],
    [48.91, 84.67],
  ],
  Couch: [
    [-370, 15.33],
    [-319.73, 13.93],
    [-239.624, 12.309],
    [-161.471, 10.44],
    [-81.28, 8.44],
    [-1.99, 6.38],
    [45, 5.69],
  ],
}

export function lanePosition(street, x, lane) {
  const path = paths[street]
  let i = 1
  while (i < path.length - 1 && path[i][0] < x) i++
  const [u, v] = path[i - 1],
    [b, c] = path[i]
  const m = (c - v) / (b - u)
  const z = v + m * (x - u) + lane
  return { x, z, a: Math.atan(m) + (lane < 0 ? Math.PI : 0) }
}

// Outer stop lines precede the paired crosswalks at 11th and 10th.
// The bodies stop behind the line, not over the first row of stripes.
const west = -349,
  east = -16
const lines = {
  Burnside: [
    [-246.8, -228.7],
    [-171.24, -149.4],
  ],
  Couch: [
    [-248.3, -231.7],
    [-170.5, -152.9],
  ],
}
export function motorTraffic() {
  const lanes = [],
    all = []
  function add(street, offset, speed, starts) {
    const dir = Math.sign(offset)
    const row = starts.map((x, i) => {
      const car = {
        street,
        offset,
        dir,
        roll: 0,
        v: i === 0 ? 0 : speed,
        speed: speed + ((i % 3) - 1) * 0.8,
        ...lanePosition(street, x, offset),
      }
      all.push(car)
      return car
    })
    lanes.push(row)
  }
  add('Burnside', -4.59, 8.4, [-146.2, -120, -65, -211, -299])
  add('Burnside', -1.56, 9.8, [-224.8, -138, -104, -38, -322])
  add('Burnside', 1.56, 9.7, [-175.1, -197, -254, -298, -83])
  add('Burnside', 4.59, 8.2, [-250, -322, -181, -101, -52])
  add('Couch', -1.39, 5.45, [-149, -59, -207, -290])
  add('Couch', 1.39, 5.6, [-173.9, -255, -334, -114])
  const clearance = 2.51
  function inside(car, x, z) {
    if (Math.abs(x - car.x) > 2.72 || Math.abs(z - car.z) > 1.52) return false
    const u = Math.cos(car.a),
      v = Math.sin(car.a)
    return (
      Math.abs(u * (x - car.x) + v * (z - car.z)) < clearance &&
      Math.abs(u * (z - car.z) - v * (x - car.x)) < 1.306
    )
  }
  function step(dt, time, x, z, streetcars = []) {
    for (const row of lanes) {
      for (const car of row) {
        const { dir, street } = car
        // A map jump or a switch from the massing view can land directly
        // inside a car. Re-enter in a clear slot outside the visible block.
        if (inside(car, x, z)) {
          const sign = x < (east + west) * 0.5 ? -1 : 1
          let start = sign < 0 ? east - 6 : west + 6
          while (row.some((other) => other !== car && Math.abs(other.x - start) < 6.1)) start += sign * 6.25
          Object.assign(car, lanePosition(street, start, car.offset))
          car.v = car.speed
        }
        let gap = Infinity
        for (const other of row) {
          if (car === other) continue
          const room = (other.x - car.x) * dir
          gap = Math.min(gap, (room > 0 ? room : room + east - west) - 5.97)
        }
        // If a tram had to yield mid-crossing it keeps priority until its
        // tail clears. Do not enter a junction from the next red phase.
        for (const pair of lines[street]) {
          const stop = pair[dir > 0 ? 0 : 1],
            front = (stop - car.x) * dir - 2.45
          if (front < -0.02 || front > 30) continue
          const lamp = phase(time, true, street === 'Couch' && pair === lines.Couch[0])
          const red = lamp === 'red' || (lamp === 'amber' && front > (car.v * car.v) / 6.54)
          const crossing = streetcars.some(
            (t) => t.x >= pair[0] && t.x <= pair[1] && Math.abs(t.z - car.z) < 12.25,
          )
          if (red || crossing) gap = Math.min(gap, front)
        }
        // A pedestrian beside the doors must let the remainder of the car clear.
        // Use the same oriented front plane as the walker's collision check.
        const dx = x - car.x,
          dz = z - car.z,
          cos = Math.cos(car.a),
          sin = Math.sin(car.a)
        const room = dx * cos + dz * sin
        if (room >= clearance && room < 24 && Math.abs(dz * cos - dx * sin) < 1.51) {
          gap = Math.min(gap, room - 3.13)
        }
        gap = Math.max(0, gap)
        car.nextV = Math.min(
          car.speed,
          car.v + 2.1 * dt,
          Math.sqrt(2 * 3.27 * gap),
          gap / Math.max(dt, 0.0001),
        )
      }
      for (const car of row) {
        let next = car.x + car.nextV * dt * car.dir
        if (next > east) next -= east - west
        if (next < west) next += east - west
        Object.assign(car, lanePosition(car.street, next, car.offset))
        car.v = car.nextV
        car.roll = (car.roll - (car.v * dt) / 0.335) % (2 * Math.PI)
      }
    }
  }
  return { cars: all, step, occupied: (x, z) => all.some((car) => inside(car, x, z)) }
}
