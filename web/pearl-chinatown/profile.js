// Opt in to measurements for the local WebGL view. No remote analytics.
export function profile(renderer) {
  if (!new URLSearchParams(location.search).has('profile')) return () => {}
  const output = document.createElement('output')
  output.style.cssText =
    'position:fixed;left:6px;top:29%;background:#183e40ed;color:white;padding:6px;white-space:pre;font:12px monospace;pointer-events:none'
  document.body.append(output)
  let first,
    start = 0,
    last = 0,
    frames = 0
  return () => {
    const now = performance.now()
    if (!first) first = Math.round(now)
    if (now - last > 500) {
      frames = 0
      start = now
    }
    last = now
    const span = now - start
    if (frames++ && span < 1200) return
    const bytes = [
      ...performance.getEntriesByType('navigation'),
      ...performance.getEntriesByType('resource'),
    ].reduce((n, e) => n + e.encodedBodySize, 0)
    const { calls, triangles } = renderer.info.render
    output.value =
      innerWidth +
      '×' +
      innerHeight +
      ' @' +
      renderer.getPixelRatio() +
      ' · ' +
      first +
      ' ms · ' +
      (bytes / 1e6).toFixed(2) +
      ' MB\n' +
      (span ? Math.round(((frames - 1) * 1000) / span) + ' fps' : '—') +
      ' · ' +
      calls +
      ' calls · ' +
      Math.round(triangles / 1000) +
      'k triangles'
    if (span >= 1200) {
      frames = 1
      start = now
    }
  }
}
