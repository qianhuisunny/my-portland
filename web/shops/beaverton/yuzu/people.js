import * as T from 'three'
import plan from '../../../../assets/shops/beaverton/yuzu/interactions.json' with { type: 'json' }

const { layout } = plan

// Shop-local metres. +Z points back towards the door. The two hosts and
// seated diners share geometry, with separate poses for each character.
const { PI, sin, cos } = Math
const v = (...xyz) => new T.Vector3(...xyz)
const up = v(0, 1, 0)
const ease = (x) => T.MathUtils.smoothstep(x, 0, 1)
const ink = 0x30252a, indigo = 0x263451, gold = 0xeab45b, linen = 0xfff3d9
const ochre = 0xc9823c, citrus = 0xffbd34, leaf = 0x7a9a4a, vermilion = 0xc05238
const steel = 0x949b9d, bamboo = 0xe7b478, broth = 0xb66027

function joint(parent, x = 0, y = 0, z = 0) {
  const node = new T.Object3D()
  node.position.set(x, y, z)
  parent.add(node)
  return node
}

// A joint drives all the details attached to it. Store the fixed offsets
// once, instead of updating a separate scene node for every little detail.
function ensemble(room, name, shapes, material) {
  const rig = new T.Group(), group = new T.Group()
  group.name = name
  room.add(group)
  const batches = new Map()
  const pos = v(), size = v(), q = new T.Quaternion(), rot = new T.Euler()
  function instance(parent, geometry, color) {
    if (!batches.has(geometry)) batches.set(geometry, [])
    const offset = new T.Matrix4()
    batches.get(geometry).push({ parent, color, offset })
    return offset
  }
  function shape(geometry) {
    return (parent, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => {
      const offset = instance(parent, geometry, color)
      q.setFromEuler(rot.set(rx, ry, rz))
      offset.compose(pos.set(x, y, z), q, size.set(w, h, d))
    }
  }
  function link(parent, color, a, b, width, straight = false) {
    const offset = instance(parent, straight ? shapes.rod : shapes.ball, color)
    const aim = (from, to) => {
      pos.subVectors(to, from)
      size.set(width, straight ? pos.length() : (pos.length() + width) * 0.5, width)
      q.setFromUnitVectors(up, pos.normalize())
      offset.compose(pos.lerpVectors(from, to, 0.5), q, size)
    }
    aim(a, b)
    return aim
  }
  function compile() {
    const draws = [], tint = new T.Color(), matrix = new T.Matrix4()
    for (const [geometry, parts] of batches) {
      const mesh = new T.InstancedMesh(geometry, material, parts.length)
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      parts.forEach(({ color }, i) => mesh.setColorAt(i, tint.set(color)))
      draws.push({ mesh, parts, colors: mesh.instanceColor.array.slice() })
      group.add(mesh)
    }
    let warm = true
    return (styled) => {
      rig.updateMatrixWorld()
      for (const { mesh, parts, colors } of draws) {
        for (let i = 0; i < parts.length; i++) {
          const { parent, offset } = parts[i]
          mesh.setMatrixAt(i, matrix.multiplyMatrices(parent.matrixWorld, offset))
        }
        mesh.instanceMatrix.needsUpdate = true
        if (!mesh.boundingSphere) {
          mesh.computeBoundingSphere()
          mesh.boundingSphere.radius += 0.65 // arm sweep and bow
        }
        if (warm !== styled) {
          if (styled) mesh.instanceColor.array.set(colors)
          else mesh.instanceColor.array.fill(0.9)
          mesh.instanceColor.needsUpdate = true
        }
      }
      warm = styled
    }
  }
  return {
    rig, link, compile, ball: shape(shapes.ball), ring: shape(shapes.ring),
    box: shape(shapes.box), rod: shape(shapes.rod), bowl: shape(shapes.bowl),
  }
}

function yuzu({ ball }, parent, x, y, z, r) {
  ball(parent, citrus, x, y, z, r, r * 0.92, r * 0.22)
  ball(parent, leaf, x + 0.48 * r, y + 0.95 * r, z, r * 0.67, r * 0.25, r * 0.17, 0, 0, 0.34)
  ball(parent, linen, x - 0.32 * r, y + 0.22 * r, z + 0.2 * r, r * 0.16, r * 0.2, r * 0.07)
}

function portrait(batch, parent, look, y) {
  const { ball, ring, box, link } = batch
  const { skin, hair, accent, cut, glasses } = look
  const head = joint(parent, 0, y, 0.046)
  const eyes = joint(head), lips = joint(head, 0, -0.059, 0.109)
  ball(head, skin, 0, 0, 0, 0.113, 0.14, 0.115)
  ball(head, skin, 0, -0.049, 0.016, 0.1, 0.084, 0.101)
  ball(head, skin, 0, -0.016, 0.108, 0.014, 0.023, 0.02)
  ball(head, hair, 0, 0.044, -0.03, 0.124, 0.13, 0.124)
  const host = cut === 'host', cook = cut === 'cook'
  for (const s of [-1, 1]) {
    ball(head, skin, s * 0.108, -0.01, 0, 0.019, 0.032, 0.019)
    ball(head, hair, s * 0.1, 0.054, 0.025, 0.022, 0.061, 0.044, 0, 0, 0.17 * s)
    ball(head, hair, s * 0.044, 0.032, 0.105, 0.028, cook ? 0.009 : 0.005, 0.006, 0, s * 0.34, -0.1 * s)
    if (host) {
      // Raised cheeks, smiling eyes and a curved mouth.
      for (let i = -3; i <= 3; i++) {
        const x = 0.044 * s + i * 0.007
        ball(eyes, ink, x, 0.009 - i * i * 0.0013, 0.115 - 4 * x * x, 0.005, 0.004, 0.004)
        ball(lips, 0xa13d32, i * 0.005 * s + 0.015 * s, 0.001 * (i + 3) ** 2 / 2, 0.007, 0.005, 0.005, 0.004)
      }
      ball(head, 0xe5856c, 0.067 * s, -0.031, 0.093, 0.019, 0.008, 0.004, 0, s * 0.65)
      ball(head, gold, s * 0.111, -0.04, 0.011, 0.006, 0.01, 0.006)
    } else {
      ball(eyes, ink, s * 0.044, 0, 0.105, 0.009, 0.012, 0.008)
      ball(eyes, linen, s * 0.044 - 0.002, 0.004, 0.112, 0.0026, 0.0026, 0.0026)
    }
    if (glasses) {
      ring(head, ink, s * 0.045, -0.005, 0.119, 0.038, 0.033, 0.04, 0, s * 0.24)
      link(head, ink, v(s * 0.081, 0, 0.109), v(s * 0.115, 0.011, -0.013), 0.0035)
    }
    if (cook) {
      ball(head, 0xebe6d8, s * 0.102, 0.052, 0.052, 0.014, 0.05, 0.023, 0, 0, 0.31 * s)
      ball(head, hair, s * 0.021, -0.049, 0.112, 0.028, 0.01, 0.009, 0, 0.22 * s, -0.27 * s)
    }
  }
  if (!host) ball(lips, 0x8e4639, 0, 0, 0.004, 0.021, 0.005, 0.006)
  if (glasses) box(head, ink, 0, -0.001, 0.127, 0.024, 0.006, 0.005)
  if (cook) {
    ball(head, linen, 0, 0.117, -0.012, 0.135, 0.086, 0.137)
    batch.rod(head, linen, 0, 0.094, -0.005, 0.132, 0.071, 0.14)
    batch.rod(head, indigo, 0, 0.071, -0.005, 0.133, 0.008, 0.141)
  } else if (cut === 'hat') {
    ball(head, accent, 0, 0.121, -0.012, 0.133, 0.102, 0.141)
    ball(head, accent, 0, 0.095, 0, 0.144, 0.043, 0.147)
    box(head, linen, 0, 0.098, 0.149, 0.032, 0.026, 0.004)
  } else if (cut === 'curls') {
    for (let k = 0; k < 16; k++) {
      const a = k * 2.4, r = 0.112 * Math.sqrt(k / 15)
      ball(head, hair, r * cos(a), 0.158 - 0.006 * k, r * sin(a) - 0.017, 0.055, 0.054, 0.055)
    }
  } else {
    ball(head, hair, -0.032, 0.109, 0.063, 0.104, 0.045, 0.063, 0.12, 0, 0.32)
    ball(head, hair, 0.068, 0.093, 0.065, 0.063, 0.038, 0.042, 0.18, 0, -0.51)
    if (host || cut === 'bun') {
      ball(head, hair, 0, -0.021, -0.1, 0.115, 0.114, 0.08)
      ball(head, hair, 0, host ? 0.016 : 0.147, -0.15, 0.087, 0.093, 0.087)
      if (host) yuzu(batch, head, -0.098, 0.085, 0.099, 0.024)
    }
    if (cut === 'bob') {
      ball(head, hair, 0, -0.059, -0.096, 0.129, 0.175, 0.085)
      for (const s of [-1, 1]) ball(head, hair, 0.11 * s, -0.045, 0, 0.041, 0.145, 0.074)
    }
    if (cut === 'beard') ball(head, hair, 0, -0.102, 0.044, 0.099, 0.061, 0.085)
  }
  return (t, turn, nod, talking = 0) => {
    head.rotation.set(nod, turn, 0.026 * sin(t * 1.6))
    head.position.y = y + 0.004 * sin(t * 2.1)
    eyes.scale.y = 1 - 0.93 * ease(1 - Math.abs((t % 4.47) - 2.1) / 0.125)
    lips.scale.y = 1 + talking * (host ? 0.25 : 1.5) * Math.abs(sin(t * 9))
  }
}


// Each seat gets its own outfit and slightly offset eating / talking rhythm.
const skins = [0xe9ad84, 0xb97851, 0xf7c6a2, 0xe7a779, 0x925335, 0xf1bc8d, 0xcd8358]
const hairColors = [0x41302e, 0x332329, 0x934526, 0x27222f, 0x9f8d79, 0x633628]
const coats = [0x7d5667, 0xc8aa8e, 0x33504b, 0xb25a3c, 0x396085, 0x884237, 0xa2af8c, 0x6b6679, 0xcc8e39]
const styles = ['bun', 'beard', 'bob', 'short', 'curls', 'hat', 'short']
function diner(batch, index, x, z, direction) {
  const { rig, link, box, ball } = batch
  const person = joint(rig, x, 0, z)
  person.rotation.y = direction
  const look = {
    coat: coats[(index * 5) % coats.length], hair: hairColors[index % hairColors.length],
    cut: styles[(index * 3) % styles.length], skin: skins[index % skins.length],
    accent: [linen, indigo, ochre, leaf, vermilion][index % 5], glasses: index % 4 === 1,
  }
  for (const s of [-1, 1]) {
    const knee = v(s * 0.105, 0.533, 0.362), ankle = v(s * 0.101, 0.081, 0.291 + 0.031 * s)
    link(person, indigo, v(0.091 * s, 0.548, 0), knee, 0.087)
    link(person, indigo, knee, ankle, 0.077)
    ball(person, ink, ankle.x, 0.066, ankle.z + 0.051, 0.065, 0.061, 0.119)
    ball(person, linen, ankle.x, 0.023, ankle.z + 0.051, 0.067, 0.023, 0.121)
  }
  ball(person, indigo, 0, 0.55, 0, 0.195, 0.095, 0.142)
  ball(person, look.coat, 0, 0.731, 0.014, 0.19, 0.25, 0.131)
  ball(person, look.coat, 0, 0.925, 0.02, 0.206, 0.127, 0.137)
  ball(person, look.skin, 0, 1.049, 0.025, 0.068, 0.11, 0.07)
  ball(person, look.accent, 0, 1.012, 0.02, 0.118, 0.048, 0.121)
  if (index % 3 === 0) {
    ball(person, look.accent, -0.07, 0.906, 0.14, 0.053, 0.131, 0.03, 0, 0, -0.27)
  } else {
    box(person, look.accent, 0, 0.86, 0.149, 0.011, 0.327, 0.016)
    for (let i = 0; i < 4; i++) ball(person, gold, 0, 0.95 - i * 0.065, 0.16, 0.006, 0.006, 0.006)
  }
  const height = 1.163 + 0.025 * sin(index * 3.52)
  const face = portrait(batch, person, look, height)
  const rest = v(-0.151, 0.79, 0.367), elbow = v(-0.215, 0.818, 0.203)
  link(person, look.coat, v(-0.164, 0.927, 0.022), elbow, 0.079)
  link(person, look.coat, elbow, rest, 0.061)
  ball(person, look.skin, rest.x, rest.y, rest.z, 0.047, 0.035, 0.059)
  const shoulder = v(0.171, 0.93, 0.025), arm = v(0.227, 0.81, 0.172), wrist = v(0.166, 0.906, 0.347)
  const upper = link(person, look.coat, shoulder, arm, 0.08)
  const lower = link(person, look.coat, arm, wrist, 0.061)
  const hand = joint(person)
  ball(hand, look.skin, 0, 0, 0, 0.045, 0.041, 0.056)
  const tip = v(0.063, 0.843, 0.495), end = v()
  const sticks = [-1, 1].map(() => link(person, bamboo, wrist, tip, 0.004, true))
  const bite = joint(person)
  ball(bite, index % 2 ? 0xe5814e : linen, 0, 0, 0, 0.02, 0.013, 0.02)
  return (time) => {
    const t = time + index * 3.727
    const phase = t % (6.9 + (index % 5) * 0.814)
    const lift = ease(phase / 1.18) * (1 - ease((phase - 1.49) / 1.07))
    const speak = 1 - ease(Math.abs(phase - 4.56) / 1.6)
    const turn = (0.24 * sin(t * 1.13) + (index % 2 ? -0.16 : 0.16) * speak) * (1 - lift)
    face(t, turn, 0.2 - 0.105 * lift - 0.141 * speak + 0.049 * sin(t * 3), speak)
    arm.y = 0.812 + 0.034 * lift
    wrist.set(0.155 - 0.021 * lift, 0.901 + (height - 1.036) * lift + 0.012 * sin(t * 3), 0.358 - 0.09 * lift)
    tip.set(0.076 * (1 - lift), 0.851 + (height - 0.922) * lift, 0.491 - 0.327 * lift)
    upper(shoulder, arm)
    lower(arm, wrist)
    hand.position.copy(wrist)
    bite.position.copy(tip)
    bite.scale.setScalar(1 - 0.999 * (ease((phase - 1.2) / 0.21) - ease((phase - 2.11) / 0.58)))
    for (let j = 0; j < sticks.length; j++) {
      end.copy(wrist).lerp(tip, -0.48)
      end.x += (j - 0.5) * 0.025
      sticks[j](end, tip)
    }
  }
}

function uniform(batch, parent, look) {
  const { ball, box, link } = batch
  const cook = look.cut === 'cook'
  const torso = joint(parent, 0, 0.878, 0)
  for (const s of [-1, 1]) {
    link(parent, ink, v(0.1 * s, 0.842, 0), v(0.123 * s, 0.104, 0), 0.099)
    ball(parent, ink, s * 0.123, 0.068, 0.038, 0.074, 0.068, 0.12)
    link(torso, look.accent, v(0.095 * s, 0.485, 0.057), v(0.111 * s, 0.37, 0.147), 0.024)
    ball(torso, gold, 0.111 * s, 0.36, 0.173, 0.01, 0.01, 0.005)
  }
  ball(torso, look.coat, 0, 0.185, 0.009, 0.202, 0.288, 0.137)
  ball(torso, look.coat, 0, 0.382, 0, 0.221, 0.121, 0.129)
  ball(torso, look.skin, 0, 0.497, 0.032, 0.067, 0.093, 0.064)
  ball(torso, look.accent, 0, -0.022, 0.033, 0.218, 0.324, 0.151)
  box(torso, look.accent, 0, 0.232, 0.143, 0.271, 0.294, 0.048)
  box(torso, cook ? linen : gold, 0, 0.131, 0.172, 0.26, 0.014, 0.012)
  box(torso, 0x20273f, 0, -0.027, 0.184, 0.172, 0.102, 0.012)
  yuzu(batch, torso, 0, 0.255, 0.167, 0.036)
  if (cook) box(torso, linen, 0.137, 0.001, 0.152, 0.087, 0.245, 0.024, 0, 0.39, 0.15)
  else for (let i = -3; i <= 3; i++) {
    ball(torso, gold, 0.021 * i, 0.007, 0.192, 0.005, 0.003, 0.003)
  }
  return torso
}

function welcome(batch) {
  const { rig, ball, link } = batch
  const look = { cut: 'host', hair: 0x34232a, coat: 0xc76a46, accent: 0x313e57, skin: 0xf1b28b }
  const owner = joint(rig, layout.host[0], 0, -layout.host[1])
  const torso = uniform(batch, owner, look)
  const face = portrait(batch, torso, look, 0.646)
  link(torso, look.coat, v(-0.177, 0.381, 0.009), v(-0.235, 0.144, 0.089), 0.078)
  link(torso, look.skin, v(-0.235, 0.144, 0.089), v(-0.067, 0.116, 0.235), 0.048)
  ball(torso, look.skin, -0.043, 0.111, 0.243, 0.071, 0.039, 0.035, 0, 0, -0.21)
  link(torso, look.coat, v(0.185, 0.383, 0.011), v(0.263, 0.185, 0.104), 0.081)
  const arm = joint(torso, 0.263, 0.185, 0.104)
  link(arm, look.skin, v(), v(0, 0.216, 0), 0.049)
  ball(arm, gold, 0, 0.2, 0, 0.045, 0.012, 0.044)
  ball(arm, look.skin, 0, 0.254, 0, 0.049, 0.071, 0.032)
  ball(arm, look.skin, -0.048, 0.268, 0, 0.017, 0.043, 0.017, 0, 0, 0.51)
  for (let j = 0; j < 4; j++) ball(arm, look.skin, (j - 1.5) * 0.023, 0.319, 0, 0.012, 0.048 - j * 0.004, 0.013)
  let start = null
  return (time, nearby) => {
    if (!nearby) start = null
    else if (start === null) start = time
    const t = (time - (start ?? 0)) % 6.6
    const bow = ease(t / 0.61) * (1 - ease((t - 0.73) / 0.72))
    const wave = ease((t - 1.18) / 0.61) * (1 - ease((t - 4.24) / 0.68))
    owner.rotation.y = nearby ? 0.72 : 0.47
    torso.rotation.x = 0.36 * bow
    arm.rotation.set(1.84 - 1.58 * wave, -0.34 * (1 - wave), 0.52 - wave * (0.86 + 0.39 * sin(t * 9)))
    face(time, 0.051 * sin(time * 1.8), 0.164 * bow - 0.056 + 0.036 * sin(time * 3.2), Math.max(bow, wave))
  }
}

function cookArm(batch, root, sleeve, s, skin) {
  const { ball, link } = batch
  const shoulder = v(s * 0.179, 1.259, 0.032)
  const elbow = v(s * 0.264, 1.047, 0.172), wrist = v(s * 0.321, 1.181, 0.376)
  const upper = link(root, sleeve, shoulder, elbow, 0.083)
  const forearm = link(root, skin, elbow, wrist, 0.054)
  const crease = joint(root), hand = joint(root)
  ball(crease, linen, 0, 0, 0, 0.082, 0.047, 0.079)
  ball(hand, skin, 0, 0, 0, 0.046, 0.054, 0.049)
  for (let i = 0; i < 4; i++) ball(hand, skin, -s * 0.014, 0.029 - 0.018 * i, 0.032, 0.032, 0.013, 0.019)
  ball(hand, skin, -s * 0.035, 0.029, 0.014, 0.021, 0.029, 0.033)
  const ray = v(), pole = v()
  return (x, y, z) => {
    wrist.set(x, y, z)
    ray.subVectors(wrist, shoulder)
    const half = ray.length() * 0.5
    ray.normalize()
    pole.set(0.53 * s, -1, -0.37)
    pole.addScaledVector(ray, -pole.dot(ray)).normalize()
    elbow.lerpVectors(shoulder, wrist, 0.5).addScaledVector(pole, Math.sqrt(Math.max(0, 0.27 ** 2 - half ** 2)))
    upper(shoulder, elbow)
    forearm(elbow, wrist)
    crease.position.lerpVectors(elbow, shoulder, 0.12)
    hand.position.copy(wrist)
  }
}

// A small pan of noodles and a stockpot flank the finished bowl. The tips
// of the cooking chopsticks and the noodle ends share a moving anchor.
function kitchen(batch) {
  const { rig, ball, rod, bowl, ring, box, link } = batch
  const look = { cut: 'cook', glasses: true, skin: 0xe6ac84, hair: 0x67605c, coat: linen, accent: indigo }
  const chef = joint(rig, layout.chef[0], 0, -layout.chef[1])
  chef.rotation.y = -PI / 2
  const torso = uniform(batch, chef, look)
  const face = portrait(batch, torso, look, 0.666)
  const left = cookArm(batch, chef, look.coat, -1, look.skin)
  const right = cookArm(batch, chef, look.coat, 1, look.skin)
  for (const s of [-1, 1]) {
    const x = s * 0.33
    box(chef, ink, x, 0.952, 0.44, 0.289, 0.024, 0.266)
    bowl(chef, s > 0 ? steel : indigo, x, 1.012, 0.44, 0.127, 0.104, 0.127)
    ring(chef, steel, x, 1.063, 0.44, 0.125, 0.125, 0.059, PI / 2)
    rod(chef, broth, x, 1.051, 0.44, 0.119, 0.006, 0.119)
    box(chef, ink, x + 0.16 * s, 1.032, 0.44, 0.11, 0.032, 0.061)
    for (let j = 0; j < 14; j++) {
      const a = j * 2.4, r = 0.016 + (j % 5) * 0.02
      ball(chef, j % 3 ? leaf : linen, x + cos(a) * r, 1.054, 0.44 + sin(a) * r, 0.012, 0.003, 0.008, 0, a)
    }
  }
  const tip = v(0.33, 1.057, 0.44), handle = v(0.4, 1.281, 0.316)
  const chopsticks = [-1, 1].map((s) => ({
    pose: link(chef, bamboo, tip, handle, 0.0055, true),
    grip: v(0.075 + s * 0.017, 0.244, -0.131),
  }))
  const strands = Array.from({ length: 7 }, (_, i) => {
    const color = i % 2 ? 0xffe6a7 : 0xf0c66d
    const top = v(), mid = v(), end = v()
    const a = link(chef, color, tip, handle, 0.0036, true)
    const b = link(chef, color, handle, tip, 0.0036, true)
    return (time, lift) => {
      top.copy(tip)
      top.x += (i - 3) * 0.006
      mid.lerpVectors(top, end.set(0.33 + 0.008 * (i - 3), 1.052, 0.44 + 0.025 * sin(i)), 0.52)
      mid.x += lift * 0.011 * sin(6 * time + i)
      mid.z += 0.008 * cos(i + 4 * time)
      a(top, mid)
      b(mid, end)
    }
  })
  const spoon = joint(chef)
  bowl(spoon, steel, 0, 0, 0, 0.048, 0.029, 0.045)
  rod(spoon, broth, 0, 0.014, 0, 0.043, 0.004, 0.039)
  link(spoon, ink, v(), v(-0.069, 0.255, -0.12), 0.011, true)
  return (time, watching) => {
    const t = time % 6.45
    const lift = ease((t - 0.49) / 1.31) * (1 - ease((t - 2.13) / 1.1))
    const scoop = ease((t - 3.07) / 0.91) * (1 - ease((t - 4.65) / 1.03))
    const glance = watching ? ease((t - 5.21) / 0.46) * (1 - ease((t - 5.99) / 0.41)) : 0
    torso.rotation.x = 0.08 - glance * 0.066
    face(time, 0.4 * sin(t * 2 * PI / 6.45) * (1 - glance), 0.471 - 0.135 * lift - 0.43 * glance + 0.039 * sin(time * 3))
    tip.set(0.33 + 0.045 * cos(4 * time), 1.068 + 0.213 * lift, 0.44 + 0.039 * sin(4 * time))
    right(tip.x + 0.046, tip.y + 0.142, tip.z - 0.078)
    for (const { pose, grip } of chopsticks) pose(tip, handle.copy(tip).add(grip))
    for (const strand of strands) strand(time, lift)
    const x = -0.33 + 0.048 * sin(3 * time) + 0.115 * scoop
    const y = 1.057 + 0.121 * scoop, z = 0.441 + 0.038 * cos(time * 3)
    spoon.position.set(x, y, z)
    left(x - 0.041, y + 0.164, z - 0.077)
  }
}

export function createPeople(room) {
  const shapes = {
    ball: new T.IcosahedronGeometry(1, 1),
    box: new T.BoxGeometry(),
    ring: new T.TorusGeometry(1, 0.082, 6, 21),
    rod: new T.CylinderGeometry(1, 1, 1, 12),
    bowl: new T.CylinderGeometry(1, 0.73, 1, 24, 1, true),
  }
  const mat = new T.MeshLambertMaterial()
  const crowd = ensemble(room, 'Yuzu dining room', shapes, mat)
  const family = ensemble(room, 'Yuzu welcome and kitchen', shapes, mat)
  const dining = []
  function seat(x, d, direction) {
    dining.push(diner(crowd, dining.length, x, -d, direction))
  }
  for (const [x, depth] of layout.tables) {
    for (const side of [-1, 1]) {
      for (const place of [-1, 1]) {
        seat(x + place * 0.34, depth + side * 0.73, side > 0 ? 0 : PI)
      }
    }
  }
  for (const depth of layout.barSeats) seat(layout.barX, depth, PI / 2)
  seat(...layout.barEnd, PI)
  const greet = welcome(family), prepare = kitchen(family)
  const tables = crowd.compile(), staff = family.compile()
  function animate(time, styled = true, looking = false, stop = 0) {
    greet(time, looking && stop === 0)
    prepare(time, looking && stop === 1)
    for (const move of dining) move(time)
    tables(styled)
    staff(styled)
  }
  animate(0)
  return animate
}
