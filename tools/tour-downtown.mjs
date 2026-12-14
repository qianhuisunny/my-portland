// Real-time 108-second tour. Metres east and south of 45.507, -122.677.
// Each framing key is [x, z, compass bearing, elevation]. Angles here are
// degrees, continuous through north. Eye height follows the scene's terrain.
export const cuts = [20, 33, 47, 61, 76, 92]

const shots = [
  // Pioneer Square. Enter the brick circle and follow the colonnade round
  // from the stepped fountains to the courthouse cupola.
  [
    [-161, -1315, 291, 6],
    [-165.7, -1316.1, 280, 3],
    [-169.5, -1316.4, 246, 2],
    [-171.4, -1313.4, 202, 5],
    [-169.2, -1309.6, 156, 6],
    [-165, -1307.2, 117, 9],
    [-159.8, -1306, 103, 15],
    [-155.9, -1305.6, 101, 12],
  ],
  // Yamhill. Track west so the display tables cross the back wall.
  [
    [-22.8, -1221.1, 231, 6],
    [-27, -1222.4, 225, 10],
    [-31, -1225, 210, 6],
    [-35.5, -1226.3, 192, 2],
    [-40, -1227.4, 174, 4],
    [-44, -1228.5, 166, 6],
  ],
  // Broadway. Approach from the north to see the broad face of the blade.
  [
    [-288, -1129, 211, 5],
    [-289.6, -1124.7, 222, 11],
    [-291.5, -1120.5, 230, 18],
    [-293.4, -1116, 235, 23],
    [-295.2, -1111.6, 239, 18],
    [-297, -1107, 245, 11],
  ],
  // South Park Blocks. Ease between the fruit stalls, stopping just
  // before the yellow information tent.
  [
    [-610.6, -595.1, 203, 6],
    [-611.7, -592.1, 196, 0],
    [-612.85, -589.2, 179, -6],
    [-613.8, -586.6, 182, -9],
    [-614.6, -584.6, 207, -3],
    [-615.4, -582.5, 226, -7],
    [-616.1, -580.7, 206, -1],
  ],
  // PSU. Leave Montgomery, pass the business school on the left and turn
  // towards Smith before looking down Broadway to the Harrison skybridge.
  [
    [-513.8, -556, 159, 15],
    [-515.4, -551, 151, 11],
    [-517.6, -546.1, 167, 6],
    [-520.1, -541.3, 196, 8],
    [-522.1, -536.5, 222, 12],
    [-524.3, -531.6, 231, 8],
    [-526.3, -526.7, 207, 9],
  ],
  // RiverPlace. Round the cafe windows towards the masts on the Willamette.
  [
    [242, -405.5, 223, 4],
    [242.1, -401.5, 234, 2],
    [243, -397.8, 216, 3],
    [243.6, -394.1, 183, 6],
    [244, -390.5, 146, 4],
    [244.9, -386.9, 111, 2],
    [245.8, -383.2, 91, 1],
  ],
  // South Waterfront. Follow Moody under the wires, tilt up to the
  // silver cabin and frame it with the lower terminal in the last shot.
  [
    [420, 824, 184, 5],
    [420, 828.2, 174, 10],
    [420, 832.5, 154, 17],
    [420, 836.8, 137, 23],
    [419.9, 840.9, 122, 24],
    [419.6, 844.6, 109, 18],
    [419.4, 847.9, 101, 12],
    [419.6, 849.9, 99, 9],
  ],
]

// Catmull–Rom with mirrored end tangents. One clock for the camera
// position and its aim keeps the movement smooth at each framing key.
function sample(keys, phase) {
  const at = phase * (keys.length - 1)
  const i = Math.min(keys.length - 2, Math.floor(at))
  const t = at - i
  const a = keys[i],
    b = keys[i + 1]
  return a.map((x, axis) => {
    const y = b[axis]
    const m = (y - (keys[i - 1]?.[axis] ?? 2 * x - y)) * 0.5
    const n = ((keys[i + 2]?.[axis] ?? 2 * y - x) - x) * 0.5
    return x + t * (m + t * (3 * (y - x) - 2 * m - n + t * (2 * (x - y) + m + n)))
  })
}

export function downtown(t) {
  t = Math.max(0, Math.min(108, t))
  const shot = cuts.filter((cut) => cut <= t).length
  const start = cuts[shot - 1] ?? 0,
    end = cuts[shot] ?? 108
  const [x, z, bearing, tilt] = sample(shots[shot], (t - start) / (end - start))
  return { x, z, yaw: (-bearing * Math.PI) / 180, pitch: (tilt * Math.PI) / 180 }
}
