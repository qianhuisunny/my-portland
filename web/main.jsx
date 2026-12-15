import { getLanguage, onLanguageChange, text as t } from './language.js'
import { LanguageToggle } from './LanguageToggle.jsx'
import { shopModules } from './shops/beaverton/modules.js'
import { localShops, playable } from './shops/beaverton/registry.js'
import { rise } from './city/grade.js'
import { walkTitle } from './city/guide.js'
import { places as tour, englishStops } from './city/destinations.js'
import { walker } from './walk'
import React, { useEffect, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import * as T from 'three'
import { MapControls } from 'three/addons/controls/MapControls.js'
import { city } from './model'
import './style.css'
import roads from '../world/roads.json'
import { createJourney } from './journey/guide.js'
import { WalkMenu } from './journey/WalkMenu.jsx'

const journey = createJourney('beaverton')

const places = [
  ['Farmers Market', 141, 176, 1],
  ['City Library', 236, 210, 10],
  ['BG’s Food Cartel', -93, -366, 3],
  ['The Reser', -11, -588, 14],
  ['Broadway', 155, -147, 9],
  ['1st Street Pocha', 85, -10, 6],
  ['Happy Lamb', 540, -615, 7],
  ['Petco', 673, -470, 10],
  ['Asian Family Market', 548, -650, 9],
  ['City Park', 85, 245, 1],
  ['Beaverton Central', -8, -496, 4],
  ['Transit Center', 448, -591, 4],
  ['HomeGoods', 525, -470, 10],
  ['Teso Life', 565, -510, 10],
]
const views = [
  [66, -33, 745],
  [615, -529, 300],
  [280, -260, 1310],
]
let jump, zoom, north
function init() {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 5500)
  const ren = new T.WebGLRenderer({ antialias: true })
  document.querySelector('main').prepend(ren.domElement)
  ren.setPixelRatio(Math.min(2, devicePixelRatio))
  ren.setClearColor(0xe5e2d9)
  ren.shadowMap.enabled = true
  ren.shadowMap.type = T.PCFShadowMap
  const hemi = new T.HemisphereLight(0xf5faff, 0xfff4e9, 1.94)
  scene.add(hemi)
  const sun = new T.DirectionalLight(0xfff7e8, 1.67)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  scene.add(sun, sun.target)
  const terrain = city(scene)
  ren.shadowMap.autoUpdate = false
  function sunlight(x, z, extent, styled = false) {
    const camera = sun.shadow.camera
    if (
      camera.right === extent &&
      Math.hypot(sun.target.position.x - x, sun.target.position.z - z) < extent * 0.24
    )
      return
    Object.assign(camera, {
      left: -extent,
      right: extent,
      top: extent,
      bottom: -extent,
      near: 2,
      far: extent * 5,
    })
    camera.updateProjectionMatrix()
    sun.shadow.normalBias = extent * 0.00055
    sun.shadow.bias = -0.00023
    sun.target.position.set(x, 0, z)
    if (styled)
      sun.position
        .set(-0.65, 0.52, 1)
        .multiplyScalar(extent * 1.8)
        .add(sun.target.position)
    else sun.position.set(-1.12, 1.76, 0.84).multiplyScalar(extent).add(sun.target.position)
    ren.shadowMap.needsUpdate = true
  }
  if (import.meta.env.DEV && location.search.includes('profile')) {
    const meter = document.createElement('output')
    meter.style.cssText =
      'position:fixed;top:0;left:0;background:black;color:white;font:11px monospace;z-index:10'
    document.body.append(meter)
    const render = ren.render.bind(ren)
    let first = 0,
      last = 0,
      start = 0,
      count = 0
    ren.render = (...args) => {
      render(...args)
      if (ren.getRenderTarget()) return
      const now = performance.now()
      if (!first) first = now
      if (now - last > 240) {
        start = now
        count = 0
      }
      last = now
      if (now - start >= 950) {
        meter.textContent = [
          innerWidth + '×' + innerHeight,
          'DPR ' + ren.getPixelRatio(),
          Math.round(first) + 'ms',
          Math.round((count * 1000) / (now - start)) + ' fps',
          ren.info.render.calls + ' draws',
          Math.round(ren.info.render.triangles / 1000) + 'k tris',
        ].join(' · ')
        start = now
        count = 0
      }
      count++
    }
  }
  const ctl = new MapControls(cam, ren.domElement)
  ctl.minPolarAngle = 0.02
  ctl.maxPolarAngle = 1.31
  ctl.minZoom = 0.31
  ctl.maxZoom = 10
  const angle = new T.Vector3(420, 1130, 1310)
  const streets = [...document.querySelectorAll('.street')]
  const labels = [...document.querySelectorAll('.pin')]
  let dirty = true,
    goal,
    keys = new Set()
  const width = () => Math.min(innerWidth, innerHeight * 1.32)
  function resize() {
    const k = 500 / width()
    Object.assign(cam, {
      left: -innerWidth * k,
      right: innerWidth * k,
      top: innerHeight * k,
      bottom: -innerHeight * k,
    })
    cam.updateProjectionMatrix()
    ren.setSize(innerWidth, innerHeight)
    dirty = true
  }
  resize()
  window.addEventListener('resize', resize)
  jump = ([x, z, size], instant = false) => {
    goal = { target: new T.Vector3(x, 0, z), zoom: 1000 / size }
    if (instant) {
      ctl.target.copy(goal.target)
      cam.position.copy(angle).add(ctl.target)
      cam.zoom = goal.zoom
      goal = null
      cam.updateProjectionMatrix()
      ctl.update()
    }
  }
  jump(views[0], true)
  ctl.addEventListener('start', () => (goal = null))
  ctl.addEventListener('change', () => (dirty = true))
  zoom = (f) => {
    goal = null
    cam.zoom = T.MathUtils.clamp(cam.zoom * f, 0.31, 10)
    cam.updateProjectionMatrix()
    dirty = true
  }
  north = () => {
    cam.position.copy(ctl.target).add(new T.Vector3(0, 1700, 35))
    ctl.update()
  }
  window.onkeydown = (e) => keys.add(e.key.toLowerCase())
  window.onkeyup = (e) => keys.delete(e.key.toLowerCase())
  window.onblur = () => keys.clear()
  onLanguageChange(() => {
    dirty = true
  })
  const walking = walker(scene, ren, ctl, keys, terrain, sunlight, sun, hemi, journey, (x, z) => {
    jump([x, z, 225], true)
    dirty = true
  })
  let last = performance.now()
  function draw(now) {
    requestAnimationFrame(draw)
    const dt = Math.max(0, Math.min(0.06, (now - last) / 1000))
    last = now
    if (walking(dt)) return
    if (goal) {
      const f = 1 - Math.exp(-dt * 8)
      ctl.target.lerp(goal.target, f)
      cam.position.lerp(goal.target.clone().add(angle), f)
      cam.zoom += (goal.zoom - cam.zoom) * f
      cam.updateProjectionMatrix()
      if (cam.position.distanceTo(goal.target.clone().add(angle)) < 0.1) goal = null
      dirty = true
    }
    if (keys.size) {
      const k = (a) => Number(keys.has(a))
      const v = new T.Vector3(k('d') - k('a'), 0, k('s') - k('w'))
        .applyAxisAngle(new T.Vector3(0, 1, 0), ctl.getAzimuthalAngle())
        .multiplyScalar((dt * 290) / cam.zoom)
      ctl.target.add(v)
      cam.position.add(v)
    }
    ctl.update()
    if (!dirty) return
    dirty = false
    sunlight(ctl.target.x, ctl.target.z, Math.ceil(860 / cam.zoom))
    ren.render(scene, cam)
    const legend = document.querySelector('header').getBoundingClientRect()
    const used = []
    labels.forEach((el, i) => {
      const [, x, z, h] = places[i],
        p = new T.Vector3(x, rise(x, z) + h, z).project(cam)
      const a = ((p.x + 1) * innerWidth) / 2,
        b = ((1 - p.y) * innerHeight) / 2,
        r = el.offsetWidth / 2
      const hide =
        (a - r < legend.right + 4 && b - 49 < legend.bottom) ||
        a < r ||
        a > innerWidth - r ||
        b < 65 ||
        b > innerHeight - 70 ||
        used.some(([u, v, w]) => Math.abs(a - u) < r + w + 6 && Math.abs(b - v) < 52)
      el.style.visibility = hide ? 'hidden' : 'visible'
      if (!hide) {
        used.push([a, b, r])
        el.style.left = a + 'px'
        el.style.top = b + 'px'
      }
    })
    const project = ([x, z]) => {
      const p = new T.Vector3(x, rise(x, z) + 0.2, z).project(cam)
      return [((1 + p.x) * innerWidth) / 2, ((1 - p.y) * innerHeight) / 2]
    }
    streets.forEach((el) => {
      el.style.visibility = 'hidden'
      let best = Infinity
      for (const [u, v] of roads[el.textContent]) {
        const [x, z] = project(u),
          [y, w] = project(v),
          a = (x + y) / 2,
          b = (z + w) / 2
        if (a < 70 || a > innerWidth - 70 || b < 80 || b > innerHeight - 100 || Math.hypot(x - y, z - w) < 12)
          continue
        const score = Math.hypot(a - innerWidth / 2, b - innerHeight / 2)
        if (score >= best || used.some(([i, j, r]) => Math.abs(a - i) < r + 48 && Math.abs(b - j) < 61))
          continue
        best = score
        Object.assign(el.style, {
          visibility: 'visible',
          left: a + 'px',
          top: b + 'px',
          transform: 'translate(-50%,-50%) rotate(' + Math.atan((w - z) / (y - x)) + 'rad)',
        })
      }
      if (best < Infinity) used.push([parseFloat(el.style.left), parseFloat(el.style.top), 64])
    })
    document.querySelector('#needle').style.transform = 'rotate(' + ctl.getAzimuthalAngle() + 'rad)'
    const scale = [5, 10, 20, 50, 100, 200, 500].find((n) => (n * width() * cam.zoom) / 1000 >= 48) || 500
    const bar = document.querySelector('aside')
    bar.style.width = (scale * width() * cam.zoom) / 1000 + 'px'
    bar.textContent = scale + ' m'
  }
  requestAnimationFrame(draw)
}
function App() {
  const [active, set] = useState(0)
  const lang = useSyncExternalStore(onLanguageChange, getLanguage)
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  useEffect(init, [])
  return (
    <main>
      <LanguageToggle />
      {Object.keys(roads).map((n) => (
        <span className="street" key={n}>
          {n}
        </span>
      ))}
      {places.map(([name, x, z], i) => (
        <button
          className="pin"
          key={name}
          onClick={() => {
            set(x > 400 ? 1 : 0)
            jump([x, z, 160])
          }}
        >
          {name}
        </button>
      ))}
      <header>
        <small>PORTLAND RETRO</small>
        <h1>Beaverton</h1>
        <button id="see-watson">{t('从 Watson × 1st 出发', 'Start at Watson × 1st')} ↗</button>
      </header>
      <section>
        <button title={t('正北俯视', 'Face north')} onClick={() => north()}>
          <span id="needle">▲</span>N
        </button>
        <button aria-label={t('放大', 'Zoom in')} onClick={() => zoom(1.4)}>
          +
        </button>
        <button aria-label={t('缩小', 'Zoom out')} onClick={() => zoom(1 / 1.4)}>
          −
        </button>
      </section>
      <div id="tour">
        <button id="back">← {t('返回地图', 'Map')}</button>
        <button
          id="info"
          title={t('阅读地点手记 (E)', 'Read local notes (E)')}
          aria-haspopup="dialog"
          disabled
        >
          <strong id="where" />
          <span id="meters" />
        </button>
        <dialog id="story" aria-labelledby="story-title">
          <small />
          <h2 id="story-title" />
          <p />
          <a id="find-shop" hidden target="_blank" rel="noreferrer">
            {t('在 Google 地图查看', 'View on Google Maps')} ↗
          </a>
          <form method="dialog">
            <button>{t('继续漫步', 'Keep walking')}</button>
          </form>
        </dialog>
        <WalkMenu journey={journey} toggle={() => document.getElementById('auto').click()}>
          <canvas id="mini" width="300" height="300" />
        </WalkMenu>
        <dialog id="postcard">
          <img alt={t('当前步行街景', 'Current street view')} />
          <div>
            <button id="dismiss">{t('继续步行', 'Keep walking')}</button>
            <a id="save" download>
              {t('下载照片', 'Save photo')} ↓
            </a>
          </div>
        </dialog>
        <div id="coffee" hidden>
          <small />
          <button />
          <button hidden />
          <button hidden />
          <button hidden />
        </div>
        <button id="coffee-sound">
          <svg
            viewBox="0 0 24 24"
            width="21"
            height="21"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 9h4l5-4v14l-5-4H3z" />
            <path className="waves" d="M15 9a4.2 4.2 0 010 6 M18 6a8.4 8.4 0 010 12" />
            <path className="muted" d="m16 9 6 6m-6 0 6-6" />
          </svg>
        </button>
        {localShops.map(({ slug }) => {
          const { Service } = shopModules[slug]
          return <Service key={slug} />
        })}
        <div id="guide">
          <button
            id="auto"
            title={t('沿橙线自动步行，移动即可接手', 'Follow the orange route. Move to take over.')}
          ></button>
          <button id="choose" aria-expanded="false" aria-controls="stops">
            {t('本区足迹', 'Local visits')} <span id="progress" /> ⌃
          </button>
          <div id="stops" aria-label={t('步行起点', 'Starting points')} hidden>
            <p>{walkTitle()}</p>
            {playable.map(({slug, entry, name}) => (
              <button key={slug} data-place={slug}>
                <b>{t(entry.title, name)}</b>
                <span>{t(entry.label,entry.english)}</span>
              </button>
            ))}
            {tour.map(([key, name, , note]) => (
              <button key={key} data-place={key}>
                <b>{name}</b>
                <span>{t(note, englishStops[key])}</span>
              </button>
            ))}
          </div>
        </div>
        <div id="help">
          {t(
            'WASD 步行 · 拖动看四周 · Shift 快走 · Esc 返回',
            'WASD to walk · Drag to look · Shift to hurry · Esc to return',
          )}
        </div>
      </div>
      <nav>
        {['Old Town', 'Canyon Place', t('全景', 'Overview')].map((s, i) => (
          <button
            className={active === i ? 'on' : ''}
            key={s}
            onClick={() => {
              set(i)
              jump(views[i])
            }}
          >
            {s}
          </button>
        ))}
        <button id="walk">{t('步行', 'Walk')}</button>
      </nav>
      <aside />
      <footer>
        {t(
          '双击选点步行 · 右键旋转 · 滚轮缩放 · WASD 移动',
          'Double-click to walk · Right-drag to rotate · Scroll to zoom · WASD to move',
        )}
      </footer>
      <div id="credit">
        <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
        {' · '}
        <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">USGS / Mapzen</a>
      </div>
    </main>
  )
}
createRoot(document.querySelector('#root')).render(<App />)
