import * as T from 'three'
import { autumn, lighting } from './autumn.js'
import { shops } from './shops.js'
import { surfaces } from './surfaces.js'
import baked from '../../world/watson/light.png?inline'
import layout from '../../world/watson/facades.json'

import { inSample } from './area.js'
export function setupSample(scene, sun, hemi, terrain, refresh) {
  let seed = 4412
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const group = new T.Group()
  group.name = 'Watson × 1st'
  scene.add(group)
  const light = new T.TextureLoader().load(baked, () => {
    ready = true
    refresh()
  })
  let ready = false,
    active = false,
    enabled = true,
    apply,
    originalFog,
    originalSky
  group.visible = false
  const collisions = layout.trees
  const hud = document.getElementById('sample')
  const clean = document.getElementById('clean')
  function focus(hide) {
    hud.closest('main').classList.toggle('clean', hide)
    const label = hide ? '恢复界面' : '收起界面'
    clean.title = label + ' (H)'
    clean.setAttribute('aria-label', label)
  }
  clean.onclick = () => focus(!hud.closest('main').classList.contains('clean'))
  window.addEventListener('keydown', (e) => {
    if (!hud.hidden && !e.repeat && e.key.toLowerCase() === 'h') clean.click()
  })
  const modes = hud.querySelectorAll('[data-look]')
  const skyFog = new T.Fog(0xf4d0aa, 17, 84)
  function select(on) {
    enabled = on
    modes.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.look === 'gold') === on)))
    refresh()
  }
  modes.forEach((b) => (b.onclick = () => select(b.dataset.look === 'gold')))
  select(true)
  function activate(on) {
    if (on === active) return
    if (on && !apply) {
      apply = surfaces(scene, group, random, light)
      shops(group, random)
      autumn(group, random, terrain)
      lighting(group)
    }
    if (on) {
      originalFog = scene.fog
      originalSky = scene.background
    }
    scene.fog = on ? skyFog : originalFog
    scene.background = on ? new T.Color(0xe4c5ab) : originalSky
    hemi.color.setHex(on ? 0xd2e1ff : 0xf5faff)
    hemi.groundColor.setHex(on ? 0xffbc86 : 0xfff4e9)
    hemi.intensity = on ? 1.78 : 1.94
    sun.color.setHex(on ? 0xffca86 : 0xfff7e8)
    sun.intensity = on ? 3.35 : 1.67
    sun.shadow.radius = on ? 3 : 1
    group.visible = active = on
    apply(on)
    for (const node of scene.children) if (node.userData.planterTree) node.visible = !on
  }
  return {
    update(pos) {
      const near = inSample(pos)
      if (!near && !hud.hidden) focus(false)
      hud.hidden = !near
      activate(!!near && ready && enabled)
      return active
    },
    select,
    toggle() {
      if (!hud.hidden) select(!enabled)
    },
    blocked(x, z) {
      return active && collisions.some(([X, Z]) => (x - X) ** 2 + (z - Z) ** 2 < 0.22)
    },
  }
}
