import { busDepot } from '../city/buses.js'
import * as T from 'three'
import { autumn, lighting } from './autumn.js'
import { surfaces } from './surfaces.js'
import { streetscape } from '../city/tiles.js'
import { ground } from '../terrain.js'
import bounce from '../../world/city/display.png?inline'
import baked from '../../world/watson/light.png?inline'
import visibility from '../../world/city/sky.png?inline'

export function setupSample(scene, sun, hemi, terrain, refresh) {
  let seed = 4412
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const group = new T.Group(),
    block = new T.Group(),
    obstacles = ground()
  group.name = 'Beaverton'
  group.add(block)
  scene.add(group)
  let depot,
    loaded = 0,
    active = false,
    mode = 'gold',
    lastLook,
    apply,
    city,
    originalFog,
    originalSky
  const ready = () => {
    loaded++
    refresh()
  }
  const display = new T.TextureLoader().load(bounce, ready)
  display.colorSpace = T.SRGBColorSpace
  const light = new T.TextureLoader().load(baked, ready)
  const skyMap = new T.TextureLoader().load(visibility, ready)
  group.visible = false
  const hud = document.querySelector('#sample')
  function focus(hide) {
    hud.closest('main').classList.toggle('clean', hide)
  }
  window.addEventListener('keydown', (e) => {
    if (!hud.hidden && !e.repeat && e.key.toLowerCase() === 'h')
      focus(!hud.closest('main').classList.contains('clean'))
  })
  const modes = hud.querySelectorAll('[data-look]')
  const fog = new T.Fog(0xd4d9dc, 34, 236)
  function select(look) {
    mode = look
    modes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.look === mode)))
    refresh()
  }
  modes.forEach((b) => (b.onclick = () => select(b.dataset.look)))
  select(mode)
  function activate(on) {
    if (on === active && (!on || lastLook === mode)) return
    if (on && !apply) {
      apply = surfaces(scene, group, random, light, skyMap)
      autumn(block, random, terrain)
      lighting(block)
      city = streetscape(group, terrain, obstacles, display)
      depot = busDepot(city.lib, group, () => {
        sun.shadow.needsUpdate = true
        refresh()
      })
    }
    if (on && !active) {
      originalFog = scene.fog
      originalSky = scene.background
    }
    lastLook = mode
    fog.color.setHex(0xf0d1ad)
    scene.fog = on ? fog : originalFog
    scene.background = on ? fog.color : originalSky
    hemi.color.setHex(on ? 0xd2e1ff : 0xf5faff)
    hemi.groundColor.setHex(on ? 0xffbc86 : 0xfff4e9)
    hemi.intensity = on ? 1.9 : 1.94
    sun.color.setHex(on ? 0xffca86 : 0xfff7e8)
    sun.intensity = on ? 3.21 : 1.67
    sun.shadow.radius = on ? 3 : 1
    group.visible = active = on
    apply(on)
    for (const node of scene.children)
      if (node.userData.planterTree || node.userData.whitebox) node.visible = !on
  }
  return {
    update(pos) {
      if (!pos && !hud.hidden) focus(false)
      hud.hidden = !pos
      const entering = !active
      activate(!!pos && loaded === 3 && mode !== 'white')
      if (active) {
        if (entering) city.animate(pos, 0)
        block.visible = Math.hypot(pos.x - 68, pos.z + 46) < 295
        if (city.update(pos)) {
          sun.shadow.needsUpdate = true
          depot(pos)
        }
      }
      return active
    },
    animate(pos, dt) {
      return active && city.animate(pos, dt)
    },
    select,
    toggle() {
      if (!hud.hidden) select(mode === 'white' ? 'gold' : 'white')
    },
    trainAt(x, z) {
      return active && city.trainAt(x, z)
    },
    blocked(x, z) {
      return mode !== 'white' && obstacles.blocked(x, z)
    },
  }
}
