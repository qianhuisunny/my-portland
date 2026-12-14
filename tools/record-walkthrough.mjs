import { execFileSync } from 'node:child_process'
import { mkdir, open, unlink, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const fps = 30
const duration = 108
const preview = process.argv.includes('--preview')
const area = process.argv.slice(2).find((s) => !s.startsWith('--')) ?? 'downtown'
if (!/^[a-z0-9-]+$/.test(area)) throw Error('Use a district name')
const version = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim()
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const dir = resolve('references/walkthroughs')
await mkdir(dir, { recursive: true })
const base = resolve(dir, [area, version, stamp].join('-'))
const video = base + '.mp4'
const raw = base + '.h264'
const server = await createServer({
  configFile: false,
  server: { host: '127.0.0.1', port: 5197, hmr: false, watch: null },
  optimizeDeps: { include: ['three'] },
  logLevel: 'error',
})
let browser
try {
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome', headless: true, timeout: 240000 })
  const viewport = preview ? { width: 735, height: 478 } : { width: 2940, height: 1912 }
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 })
  page.on('pageerror', (err) => console.error(err))
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error(msg.text())
  })
  const url = server.resolvedUrls.local[0] + '__walkthrough'
  await page.route(url, (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Walk</title>' }),
  )
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 240000 })
  await page.evaluate(
    async (options) => {
      const { prepare } = await import('/tools/record-scene.js')
      await prepare(options)
    },
    { area, fps, duration, preview },
  )
  if (preview) {
    const shots = await page.evaluate(() => window.recording.sheet())
    await writeFile(base + '.jpg', Buffer.from(shots, 'base64'), { flag: 'wx' })
    console.log(base + '.jpg')
  } else {
    const stream = await open(raw, 'wx')
    try {
      for (let t = 0; t < duration; t++) {
        const data = await page.evaluate((t) => window.recording.second(t), t)
        await stream.writeFile(Buffer.from(data, 'base64'))
        if (t % 5 === 0) console.log(t + 1, '/', duration)
      }
    } finally {
      await stream.close()
    }
  }
} finally {
  await browser?.close()
  await server.close()
}
if (!preview) {
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-n',
    '-r',
    String(fps),
    '-i',
    raw,
    '-c:v',
    'copy',
    '-movflags',
    '+faststart',
    video,
  ])
  const info = JSON.parse(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=width,height,duration,nb_frames',
      '-of',
      'json',
      video,
    ]),
  ).streams[0]
  if (
    info.width !== 2940 ||
    info.height !== 1912 ||
    Number(info.nb_frames) !== fps * duration ||
    !(Math.abs(Number(info.duration) - duration) < 1 / fps)
  )
    throw Error('Unexpected output: ' + JSON.stringify(info))
  await unlink(raw)
  console.log(video, info)
}
