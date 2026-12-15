// This harness runs only in the recorder's blank, local Chrome page.
import * as T from 'three'
import { firstPerson } from '../web/player/view.js'
import { person } from '../web/player/profile.js'
import displayUrl from '../world/city/display.png'

export async function prepare({ area, fps, duration, preview }) {
  const { renderStreet } = await import(`../web/${area}/scene.js`)
  const { trail } = await import(`../web/${area}/navigation.js`)
  const { [area]: camera, cuts } = await import(`./tour-${area}.mjs`)
  const loader = new T.TextureLoader()
  const [display, sky] = await Promise.all([
    loader.loadAsync(displayUrl),
    loader.loadAsync(`/world/${area}/sky.png`),
  ])
  display.colorSpace = T.SRGBColorSpace
  const source = document.createElement('canvas')
  const model = renderStreet(source, trail.path, display, sky, false)
  const player = firstPerson(model.scene, model.camera, model.height)
  const { width, height } = source
  const output = document.createElement('canvas')
  output.width = width
  output.height = height
  const ctx = output.getContext('2d', { alpha: false })
  const frames = Array.from({ length: fps * duration }, (_, i) => {
    const p = camera(i / fps)
    if (!model.open(p.x, p.z)) throw Error('Blocked at frame ' + i)
    return { ...p, y: model.height(p.x, p.z) + person.eye }
  })
  // Smooth curb-height changes, but never mix two sides of a cut.
  const starts = [0, ...cuts, duration].map((t) => t * fps)
  function draw(i) {
    const { x, z, yaw, pitch } = frames[i]
    const shot = starts.findIndex((s) => s > i) - 1
    let y = 0
    for (let k = -5; k <= 5; k++) {
      const j = Math.max(starts[shot], Math.min(starts[shot + 1] - 1, i + k))
      y += (frames[j].y * (6 - Math.abs(k))) / 36
    }
    model.pos.set(x, y, z)
    if (preview || i === starts[shot]) player.reset()
    player.track(1 / fps, yaw, { cruising: true })
    player.draw(yaw, pitch, true, () => model.draw(yaw, pitch, 1 / fps))
    // Copy synchronously before WebGL clears the drawing buffer.
    ctx.drawImage(source, 0, 0)
    ctx.save()
    ctx.textAlign = 'right'
    ctx.font = Math.round(height * 0.012) + 'px sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,.9)'
    ctx.shadowBlur = height * 0.003
    ctx.shadowColor = 'black'
    ctx.fillText('© OpenStreetMap contributors · USGS / Mapzen', width * 0.98, height * 0.976)
    ctx.restore()
  }

  function sheet() {
    const page = document.createElement('canvas')
    const w = 340,
      h = Math.round((w * height) / width)
    page.width = w * 4
    page.height = h * (starts.length - 1)
    const pen = page.getContext('2d')
    for (let a = 0; a < starts.length - 1; a++) {
      for (const [b, u] of [0, 0.33, 0.67, 0.99].entries()) {
        const i = Math.floor(starts[a] + u * (starts[a + 1] - starts[a]))
        draw(i)
        pen.drawImage(output, w * b, h * a, w, h)
      }
    }
    return page.toDataURL('image/jpeg', 0.92).split(',')[1]
  }

  if (preview) {
    window.recording = { sheet }
    return
  }
  let failed
  const chunks = []
  const config = {
    codec: 'avc1.640033',
    avc: { format: 'annexb' },
    width,
    height,
    framerate: fps,
    bitrate: Math.round(width * height * fps * 0.27),
    latencyMode: 'realtime',
  }
  if (!(await VideoEncoder.isConfigSupported(config)).supported) throw Error('Chrome H.264 encoder missing')
  const encoder = new VideoEncoder({
    output(chunk) {
      const data = new Uint8Array(chunk.byteLength)
      chunk.copyTo(data)
      chunks.push(data)
    },
    error(e) {
      failed = e
    },
  })
  encoder.configure(config)
  // Bound the in-flight frames and encode with a fixed simulation clock.
  // A slower computer takes longer to record instead of skipping frames.
  async function second(t) {
    for (let i = t * fps; i < (t + 1) * fps; i++) {
      if (failed) throw failed
      draw(i)
      const frame = new VideoFrame(output, { timestamp: Math.round((i * 1e6) / fps) })
      encoder.encode(frame, { keyFrame: i % fps === 0 })
      frame.close()
      if (encoder.encodeQueueSize >= 4) await encoder.flush()
    }
    await encoder.flush()
    if (chunks.length !== fps) throw Error('Dropped frames at ' + t + ' s')
    const data = new Blob(chunks.splice(0))
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result.split(',')[1])
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(data)
    })
  }
  window.recording = { sheet, second }
}
