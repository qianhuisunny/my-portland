import { at, contact, glass, glassCase, turn, sides } from '../../web/tigard/fixtures.js'
const champagne = 0xcba370,
  brass = 0x987349,
  shell = 0xf4dfd4,
  pale = 0xfbf3e9
const velvet = [0x352636, 0xd5a5a6, 0x174443, 0x28334d]
const gems = [0xec739b, 0xa2c6fa, 0x3ca993, 0xe8eaef]
const gold = [0xe8bd79, 0xfce8b9, 0xc1c7ca, 0xe6b7aa]
function fascia(f, near, side) {
  const w = side ? 5.097 : 7.5
  f.veneer('pearl', 0xefe1cf, 0, 3.74, 0.124, w, 1.034)
  f.box(champagne, 0, 3.237, 0.137, w, 0.028, 0.028)
  f.brand('SWAROVSKI', 0, 3.73, 0.143, side ? 3.164 : 4.263, 0.607, 0, near ? 0.068 : 0)
  if (side) {
    for (const k of sides) glass(f, k * 1.136, 1.666, -0.03, 2.26, 2.934)
    f.box(champagne, 0, 1.657, -0.03, 0.031, 2.982, 0.035)
  } else {
    for (const k of sides) {
      glass(f, k * 2.489, 1.656, -0.018, 1.942, 2.955)
      f.veneer('bronze', champagne, k * 3.606, 1.663, 0.093, 0.276, 2.991)
      f.box(0xf9dfab, k * 3.436, 1.669, 0.048, 0.031, 2.924, 0.039)
      if (near) {
        f.box(brass, k * 1.487, 1.697, 0.044, 0.012, 2.962, 0.02)
        f.box(0xe2c79b, k * 2.507, 0.204, 0.001, 1.952, 0.019, 0.041)
      }
    }
  }
}
function oct(f, c, t, y, s, w, h, depth) {
  f.detail('octagon', c, t, y, s, w, h, depth)
}
function riser(f, c, t, y, s, size, h) {
  f.detail('octagon', c, t, y + h / 2, s, size, size, h, 0, -turn)
  f.detail('octagon', champagne, t, y + h - 0.009, s, size + 0.009, size + 0.009, 0.018, 0, -turn)
}
function pendant(f, x, y, z, i, size = 1) {
  const stone = gems[i % 4],
    metal = gold[i % 4]
  const k = size
  contact(f, x, y, z, 0.315 * k, 0.159 * k)
  f.detail('bust', i % 2 ? velvet[i % 4] : pale, x, y + 0.159 * k, z, 0.358 * k, 0.311 * k, 0.168 * k)
  f.detail('bezel', champagne, x, y + 0.019 * k, z, 0.296 * k, 0.025 * k, 0.139 * k)
  // The necklace follows the shoulders then falls to a single pendant.
  const p = (side, t, h, s) => [x + side * t * k, y + h * k, z + s * k]
  for (const side of sides) {
    const steps = [
      [0.083, 0.308, 0.034],
      [0.082, 0.268, 0.046],
      [0.061, 0.211, 0.079],
      [0.035, 0.175, 0.089],
      [0.001, 0.142, 0.092],
    ]
    for (let j = 1; j < steps.length; j++) {
      const a = p(side, ...steps[j - 1]),
        b = p(side, ...steps[j])
      f.link(metal, 0.0041 * k, a, b)
      f.detail('jewel', j % 2 ? 0xd6e4ed : metal, ...b, 0.009 * k, 0.011 * k, 0.008 * k)
    }
  }
  f.detail('band', metal, x, y + 0.113 * k, z + 0.098 * k, 0.054 * k, 0.066 * k, 0.024 * k)
  f.detail('jewel', stone, x, y + 0.113 * k, z + 0.102 * k, 0.046 * k, 0.058 * k, 0.039 * k)
  f.detail('jewel', pale, x, y + 0.149 * k, z + 0.096 * k, 0.013 * k, 0.014 * k, 0.012 * k)
}
function drops(f, x, y, z, i, k = 1) {
  const metal = gold[i % 4]
  contact(f, x, y, z, 0.207 * k, 0.146 * k)
  f.detail('cushion', velvet[i % 4], x, y + 0.015 * k, z, 0.196 * k, 0.03 * k, 0.136 * k)
  f.rod(metal, x, y + 0.112 * k, z, 0.009 * k, 0.194 * k)
  f.box(metal, x, y + 0.204 * k, z, 0.159 * k, 0.008 * k, 0.007 * k)
  for (const side of sides) {
    const t = x + side * 0.057 * k
    f.detail('band', metal, t, y + 0.187 * k, z + 0.004 * k, 0.024 * k, 0.044 * k, 0.009 * k)
    f.detail('jewel', gems[(i + 3) % 4], t, y + 0.167 * k, z + 0.007 * k, 0.018 * k, 0.023 * k, 0.012 * k)
    f.link(metal, 0.003 * k, [t, y + 0.169 * k, z + 0.003 * k], [t, y + 0.14 * k, z + 0.003 * k])
    f.detail('jewel', gems[i % 4], t, y + 0.124 * k, z + 0.007 * k, 0.029 * k, 0.041 * k, 0.023 * k)
  }
}
function rings(f, x, y, z, i) {
  contact(f, x, y, z, 0.265, 0.13)
  f.detail('bezel', i % 2 ? velvet[0] : pale, x, y + 0.028, z, 0.265, 0.056, 0.13)
  for (let j = -1; j <= 1; j++) {
    const t = x + j * 0.076
    f.box(0x9a8571, t, y + 0.056, z, 0.042, 0.001, 0.004)
    f.detail('band', gold[i % 4], t, y + 0.071, z, 0.041, 0.04, 0.043, 0, -0.247)
    f.detail('jewel', gems[(i + j + 4) % 4], t, y + 0.094, z - 0.004, 0.017, 0.016, 0.016)
  }
}
function collection(f, width, height, depth, seed) {
  const n = Math.floor(width / 0.502)
  for (let i = 0; i < n; i++) {
    const t = width * ((i + 0.5) / n - 0.5)
    const idx = (seed + i) % 4
    if (i % 3 === 0) pendant(f, t, height, depth - 0.064, idx, 0.884)
    else if (i % 3 === 1) drops(f, t, height, depth - 0.061, idx)
    else {
      contact(f, t, height, depth - 0.064, 0.236, 0.126)
      f.detail('bezel', velvet[idx], t, height + 0.052, depth - 0.064, 0.236, 0.104, 0.126)
      f.detail('band', gold[idx], t, height + 0.122, depth - 0.066, 0.127, 0.128, 0.051, 0, -0.29)
      f.detail('jewel', gems[idx], t, height + 0.062, depth - 0.026, 0.022, 0.02, 0.017)
    }
    rings(f, t, height, depth + 0.109, idx)
  }
}

function windowSet(f, k) {
  const i = k > 0 ? 1 : 2
  const back = k > 0 ? 0x48617b : 0xb26275
  oct(f, champagne, 0, 1.655, -0.559, 1.657, 2.364, 0.088)
  oct(f, back, 0, 1.655, -0.509, 1.626, 2.323, 0.034)
  oct(f, 0xe1b9b4, 0, 1.682, -0.487, 1.483, 2.154, 0.018)
  oct(f, brass, k * 0.164, 1.903, -0.461, 1.068, 1.29, 0.031)
  f.print('gem-' + i, k * 0.164, 1.903, -0.443, 1.013, 1.224, 0, 1.031)
  // Both the plinth steps and jewellery are in front of the campaign.
  for (const a of [-1, 0, 1]) {
    const y = [0.482, 0.781, 0.326][a + 1],
      t = k * a * 0.489
    const s = a === 0 ? -0.153 : 0.031
    riser(f, a === 0 ? back : shell, t, 0.392, s, 0.43, y)
    if (a === 0) pendant(f, t, 0.392 + y, s, i, 1.08)
    else drops(f, t, 0.392 + y, s, i + a, 1.221)
  }
  f.veneer('reeds', 0xd19585, 0, 0.586, 0.383, 1.652, 0.358)
  f.box(0xe1ad9f, 0, 0.586, 0.359, 1.659, 0.365, 0.043)
  f.box(champagne, 0, 0.771, 0.349, 1.666, 0.025, 0.101)
  f.brand('Swan insignia', 0, 0.586, 0.392, 0.306, 0.279, 0, 0.011)
  rings(f, -0.355, 0.786, 0.349, i)
  rings(f, 0.355, 0.786, 0.349, i + 1)
  f.box(0xe3b3a6, 0, 1.653, -0.611, 1.521, 2.261, 0.02)
  f.print('gem-' + (k > 0 ? 3 : 0), 0, 1.646, -0.626, 1.359, 1.631, Math.PI)
}

function salonWall(f, width, y, span, i) {
  f.veneer('linen', 0xd6a3a4, 0, 2.809, width / 2 + 0.002, span - 0.036, 1.519)
  f.box(champagne, 0, 2.151, width / 2 + 0.006, span - 0.052, 0.024, 0.041)
  f.box(champagne, 0, 3.416, width / 2 + 0.006, span - 0.052, 0.02, 0.041)
  for (const k of sides) {
    const t = k * span * 0.359
    oct(f, champagne, t, 2.792, width / 2 + 0.013, 0.85, 1.016, 0.036)
    f.print('gem-' + ((i + (k === 1 ? 2 : 1)) % 4), t, 2.791, width / 2 + 0.036, 0.791, 0.962)
  }
  f.brand('Swan insignia', 0, 2.851, width / 2 + 0.02, 0.442, 0.408, 0, 0.019)
  for (const u of [y, 1.399]) {
    f.part('lit', 0xffeacb, 0, u + 0.583, width * 0.364, span - 0.042, 0.015, 0.017)
    collection(f, span - 0.07, u + 0.023, 0.013, i + (u > 1 ? 1 : 0))
    glass(f, 0, u + 0.313, width * 0.476, span - 0.054, 0.55)
  }
  for (let j = -2; j <= 2; j++) f.box(champagne, (j * span) / 5, 1.411, width * 0.47, 0.011, 1.26, 0.031)
}

function light(f) {
  // Suspended concentric rings. Facets catch narrow, moving high lights.
  f.rod(champagne, 0, 3.567, 0, 0.488, 0.072)
  for (let tier = 0; tier < 3; tier++) {
    const n = 20 - tier * 5,
      r = 0.483 - 0.129 * tier,
      y = 3.272 - 0.122 * tier
    f.detail('band', champagne, 0, y, 0, r * 2.09, r * 2.09, 0.24, 0, turn)
    for (let j = 0; j < n; j++) {
      const a = (j * 2 * Math.PI) / n,
        x = r * Math.sin(a),
        z = r * Math.cos(a)
      const length = 0.134 + 0.116 * (j % 2)
      if (j % 5 === 0) f.link(champagne, 0.006, [x, y, z], [x * 0.433, 3.571, z * 0.433])
      f.detail('jewel', j % 2 === 0 ? 0xe6d2ce : 0xdef4ff, x, y - length / 2, z, 0.079, length, 0.085, a)
      f.part('bulb', 0xfff1da, x, y - 0.009, z, 0.052, 0.057, 0.052)
    }
  }
}

export function display(batch, room, near, face) {
  const f = batch.frame(face.x, face.z, face.a)
  const side = face === room.side
  fascia(f, near, side)
  if (side || !near) return
  for (const [i, [kind, t, d, w, span, y]] of room.plan.fixtures.entries()) {
    const spot = at(batch, room, t, d),
      k = Math.sign(t)
    switch (kind) {
      case 'stage':
        windowSet(spot, k)
        break
      case 'window': {
        const view = at(batch, room, t, d, turn)
        glassCase(view, 0, y + 0.03, 0, span - 0.07, w - 0.082, 0.529, champagne)
        collection(view, span - 0.206, y + 0.067, 0.012, i)
        break
      }
      case 'wall':
        salonWall(at(batch, room, t, d, k * turn), w, y, span, i)
        break
      case 'island': {
        const top = w > span ? spot : at(batch, room, t, d, turn)
        const size = Math.max(w, span),
          short = Math.min(w, span)
        glassCase(top, 0, y + 0.03, 0, size - 0.049, short - 0.057, 0.414, champagne)
        for (const k of sides) {
          const front =
            w > span ? at(batch, room, t, d, k === 1 ? 0 : Math.PI) : at(batch, room, t, d, k * turn)
          collection(front, size - 0.059, y + 0.043, 0.168, i + (k > 0 ? 1 : 0))
          front.veneer('reeds', 0xddacaa, 0, y * 0.55, short / 2 - 0.031, size - 0.086, y - 0.257)
        }
        break
      }
      case 'salon':
        for (const k of sides) spot.detail('cushion', 0xaa7484, 0, y + 0.062, k * 0.59, 0.561, 0.15, 1.091)
        break
      case 'wrap':
        spot.veneer('reeds', 0xcd9e94, 0, 0.572, span / 2 - 0.029, w - 0.111, 0.673)
        spot.detail('bezel', brass, 0.659, y + 0.093, 0.051, 0.038, 0.178, 0.057)
        spot.detail('bezel', 0x35272a, 0.66, y + 0.211, 0.049, 0.294, 0.181, 0.028, 0, 0.179)
        for (let j = 0; j < 3; j++) {
          oct(spot, velvet[j], -0.821 + j * 0.244, y + 0.091, 0.011, 0.191, 0.162, 0.148)
          spot.brand('Swan insignia', -0.821 + j * 0.244, y + 0.091, 0.088, 0.101, 0.088)
        }
        break
    }
  }
  // Return of the narrower rear bay, visible from the mall through the entry.
  const turnback = at(batch, room, -2.48, 5.049)
  turnback.veneer('reeds', 0xe9b1a5, 0, 1.81, 0.003, 2.462, 3.556)
  oct(turnback, champagne, 0, 1.894, 0.019, 1.793, 2.593, 0.032)
  oct(turnback, 0xffe4c1, 0, 1.894, 0.038, 1.734, 2.531, 0.015)
  oct(turnback, 0x994d63, 0, 1.894, 0.053, 1.7, 2.495, 0.014)
  turnback.brand('Swan insignia', 0, 2.299, 0.067, 0.918, 0.88, 0, 0.054)
  turnback.brand('SWAROVSKI', 0, 1.589, 0.067, 1.319, 0.198, 0, 0.024)
  for (const k of sides) {
    turnback.part('lit', 0xffecd5, k * 0.963, 1.862, 0.068, 0.021, 2.058, 0.023)
    turnback.box(champagne, k * 0.99, 1.862, 0.049, 0.032, 2.242, 0.045)
  }
  const rear = at(batch, room, 1.271, 13.849)
  rear.brand('SWAROVSKI', 0, 2.091, 0.01, 2.542, 0.382, 0, 0.041)
  rear.brand('Swan insignia', 0, 2.746, 0.013, 0.641, 0.597, 0, 0.044)
  for (const k of sides) {
    rear.veneer('reeds', 0xc38382, k * 1.791, 1.806, 0.008, 0.814, 3.506)
    rear.box(champagne, k * 1.352, 1.81, 0.019, 0.021, 3.471, 0.043)
  }
  light(at(batch, room, -0.527, 3.201))
  light(at(batch, room, 1.334, 8.138))
}
