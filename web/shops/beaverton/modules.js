import { coffeeShop } from '../../lionheart/cafe.js'
import { CoffeeMenu } from '../../lionheart/CoffeeMenu.jsx'
import { PochaService } from './1st-street-pocha/Service.jsx'
import { pocha } from './1st-street-pocha/visit.js'
import { localShops } from './registry.js'

import { happyLamb } from './happy-lamb-hot-pot/index.jsx'
import { yuzu } from './yuzu/index.jsx'

export const shopModules = {
  'happy-lamb-hot-pot': happyLamb,
  yuzu,
  lionheart: { Service: CoffeeMenu, create: coffeeShop },
  '1st-street-pocha': { Service: PochaService, create: pocha },
}

export function createVisits(...args) {
  const shops = new Map(localShops.map(({ slug }) => [slug, shopModules[slug].create(...args)]))
  const visits = [...shops.values()]
  return {
    start: (slug = 'lionheart') => shops.get(slug).start(),
    reset: () => visits.forEach((shop) => shop.reset()),
    update: (styled) => visits.forEach((shop) => shop.update(styled)),
    interrupt: () => visits.forEach((shop) => shop.interrupt()),
    rail: (x, z) => visits.some((shop) => shop.rail(x, z)),
    accessible: (x, z) => visits.some((shop) => shop.accessible(x, z)),
    act: () => visits.some((shop) => shop.act()),
    escape: () => visits.some((shop) => shop.escape()),
    get modal() {
      return visits.some((shop) => shop.modal)
    },
    height() {
      for (const shop of visits) {
        const height = shop.height()
        if (height !== undefined) return height
      }
    },
    tick(dt, yaw, pitch, manual) {
      // All shops check proximity, even while another shop controls the camera.
      let active = null
      let dirty = false
      for (const shop of visits) {
        const frame = shop.tick(dt, yaw, pitch, manual)
        if (!frame) continue
        if (!active || frame.locked) active = frame
        dirty ||= frame.dirty
      }
      if (active) active.dirty = dirty
      return active
    },
  }
}
