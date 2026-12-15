// Record only the live Tigard page. All controls in the shot are the real
// DOM, including the shared directory, product choices and automatic walk.
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { inspect, fps, shots, duration } from './tigard-tour.mjs'

inspect()
const preview = process.argv.includes('--preview')
const width = preview ? 1280 : 1920,
  height = (width * 9) / 16
const rev = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim()
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const dir = resolve('references/walkthroughs')
const output = resolve(dir, 'tigard-' + rev + '-' + stamp + (preview ? '-preview' : '.mp4'))
await mkdir(preview ? output : dir, { recursive: true })
console.log(output)
const server = await createServer({
  configFile: false,
  server: { host: '127.0.0.1', port: 5198, hmr: false, watch: null },
  optimizeDeps: { include: ['three', 'react', 'react-dom/client'] },
  logLevel: 'error',
})
let browser, encoder, done
const errors = []
async function command(page, key) {
  const hit = (selector) => page.locator(selector).click()
  if (key === 'E') {
    await page.keyboard.press('e')
    await page.waitForSelector('dialog[open]')
  } else if (key === 'find') await page.locator('#directory input').fill('Apple')
  else if (key === 'walk') await hit('#shop-diary .primary')
  else if (key === 'green') await hit('[aria-label="屏幕换成松绿"]')
  else if (key === 'next') await hit('[aria-label="下一张明信片"]')
  else if (key === 'keep') await hit('#shop-diary .keep')
  else if (key === 'Escape' || key === 'Enter') {
    await page.keyboard.press(key)
    await page.waitForSelector('dialog[open]', { state: 'detached' })
  } else await hit('[data-item="' + key + '"]')
}
async function emit(jpeg, i) {
  if (preview) await writeFile(resolve(output, String(i).padStart(4, '0') + '.jpg'), jpeg, { flag: 'wx' })
  else if (!encoder.stdin.write(jpeg)) await once(encoder.stdin, 'drain')
}
try {
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome', headless: true, timeout: 240000 })
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  page.setDefaultTimeout(30000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('requestfailed', (r) => errors.push(r.url()))
  await page.goto(server.resolvedUrls.local[0] + 'web/tigard/?capture#court', { timeout: 180000 })
  const ready = () => page.waitForFunction(() => window.tigardTake?.ready, {}, { timeout: 180000 })
  await ready()
  if (!preview) {
    encoder = spawn(
      'ffmpeg',
      [
        '-v',
        'error',
        '-n',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        '-vf',
        'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
        '-c:v',
        'libx264',
        '-threads',
        '3',
        '-preset',
        'fast',
        '-crf',
        '16',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-movflags',
        '+faststart',
        output,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    done = once(encoder, 'exit')
    encoder.stdin.on('error', (e) => errors.push(e.message))
  }
  const pose = (opt) => page.evaluate((o) => window.tigardTake.pose(o), opt)
  let last,
    shown = true,
    count = 0
  for (const shot of shots) {
    const ui = !!shot.commands
    if (shown !== ui) {
      await page.keyboard.press('h')
      shown = ui
    }
    if (!ui) {
      const first = { ...shot.pose(shot.start), cut: true }
      await pose(first)
      await ready()
      await pose(first)
    }
    if (ui) {
      // Canvas-only shots skip the minimap and prompts. Refresh at the
      // exact end pose before showing controls or sending a key press.
      await ready()
      if (shot.name === 'directory')
        await page.waitForFunction(() => getComputedStyle(document.querySelector('#hint')).opacity === '0')
      const here = await pose({ ...last, dt: 0 })
      if (shot.name === 'directory') {
        if (!here.where.includes('Directory')) throw Error('Missed the directory')
      } else if (!here.inside || (await page.locator('#auto').textContent()) !== '回到商场') {
        throw Error('Missing in-store controls at ' + shot.name)
      }
    }
    console.log(shot.name, (shot.start / fps).toFixed(2), new Date().toISOString())
    for (let i = shot.start; i < shot.end; i++) {
      const action = shot.commands?.get(i)
      if (action) await command(page, action)
      if (errors.length) throw Error(errors.join(' / '))
      const capture = !preview || i === shot.end - 1 || (i - shot.start) % 24 === 0 || action
      let jpeg
      if (ui) {
        if (shot.name === 'choose-mac') last = await page.evaluate((dt) => window.tigardTake.drive(dt), 1 / fps)
        if (capture) jpeg = await page.screenshot({ type: 'jpeg', quality: 96 })
      } else if (capture) {
        last = shot.pose(i)
        const encoded = await pose({ ...last, save: true, dt: 1 / fps })
        jpeg = Buffer.from(encoded, 'base64')
      }
      if (capture) {
        await emit(jpeg, i)
        count++
      }
    }
    if (shot.name === 'choose-mac' && (last.active || Math.hypot(last.x - 7.929, last.z + 56.612) > 0.003))
      throw Error('Missed the Mac table')
  }
  if (errors.length) throw Error(errors.join(' / '))
  const diary = await page.evaluate(() =>
    Object.fromEntries(
      Object.entries(localStorage).filter(
        ([k]) => k.startsWith('tigard.picks.') || k.startsWith('tigard.demo.'),
      ),
    ),
  )
  console.log('Frames', count, diary)
  if (
    diary['tigard.demo.desktop'] !== '1' ||
    diary['tigard.picks.made-in-oregon.print'] !== '2' ||
    !['apple', '85c', 'swarovski', 'made-in-oregon'].every(
      (s) => JSON.parse(diary['tigard.picks.' + s] || '[]').length,
    )
  )
    throw Error('Missing a visit')
} finally {
  if (encoder) encoder.stdin.end()
  await browser?.close()
  await server.close()
  if (done && (await done)[0] !== 0) throw Error('Encoding failed')
}
if (!preview) {
  const v = JSON.parse(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=width,height,duration,nb_frames,avg_frame_rate',
      '-of',
      'json',
      output,
    ]),
  ).streams[0]
  if (
    v.width !== width ||
    v.height !== height ||
    v.avg_frame_rate !== fps + '/1' ||
    Number(v.nb_frames) !== fps * duration ||
    Math.abs(Number(v.duration) - duration) > 1 / fps
  )
    throw Error(JSON.stringify(v))
  console.log(output, v)
}
