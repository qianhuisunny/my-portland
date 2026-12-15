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
    active = false,
    apply,
    city,
    originalFog,
    originalSky
  const display = new T.TextureLoader().load(bounce, refresh)
  display.colorSpace = T.SRGBColorSpace
  const light = new T.TextureLoader().load(baked, refresh)
  const skyMap = new T.TextureLoader().load(visibility, refresh)
  group.visible = false
  const fog = new T.Fog(0xf0d1ad, 34, 236)
  function activate(on) {
    if (on === active) return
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
      const entering = !active
      activate(!!pos)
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
    trainAt(x, z) {
      return active && city.trainAt(x, z)
    },
    obstacles,
    blocked(x, z) {
      return obstacles.blocked(x, z)
    },
  }
}
