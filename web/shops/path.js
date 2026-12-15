// Check a direct line first. For obstructed routes, join visible corners, then
// round a bend only if the new segments fit the same player clearance.
export function route(from, to, corners, clear) {
  const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
  const visible = (a, b) => {
    const steps = Math.max(1, Math.ceil(distance(a, b) / 0.04))
    for (let i = 1; i <= steps; i++) if (!clear(...mix(a, b, i / steps))) return false
    return true
  }
  if (visible(from, to)) return [to]
  const nodes = [from, to, ...corners.filter((p) => clear(...p))]
  const cost = nodes.map(() => Infinity),
    prev = [],
    done = new Set()
  cost[0] = 0
  for (;;) {
    let next = -1
    for (let i = 0; i < nodes.length; i++) {
      if (!done.has(i) && cost[i] < (cost[next] ?? Infinity)) next = i
    }
    if (next === -1) return null
    if (next === 1) break
    done.add(next)
    for (let i = 1; i < nodes.length; i++) {
      if (done.has(i)) continue
      const d = cost[next] + distance(nodes[next], nodes[i])
      if (d < cost[i] && visible(nodes[next], nodes[i])) {
        cost[i] = d
        prev[i] = next
      }
    }
  }
  const path = [to]
  for (let i = prev[1]; i; i = prev[i]) path.unshift(nodes[i])
  const rounded = []
  let last = from
  for (let i = 0; i < path.length - 1; i++) {
    const center = path[i],
      next = path[i + 1]
    const l = distance(last, center),
      r = distance(center, next)
    const radius = Math.min(0.55, l * 0.45, r * 0.45)
    const a = mix(center, last, radius / l),
      b = mix(center, next, radius / r)
    const curve = [a]
    for (let j = 1; j <= 8; j++) {
      const t = j / 8
      curve.push(mix(mix(a, center, t), mix(center, b, t), t))
    }
    if (curve.every((p, j) => !j || visible(curve[j - 1], p))) rounded.push(...curve)
    else rounded.push(center)
    last = rounded.at(-1)
  }
  rounded.push(to)
  return rounded
}
