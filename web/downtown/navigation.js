import { createNavigation } from '../city/navigation.js'
import { map, shops, lookingAt } from './district.js'
import { stops } from './itinerary.js'
import path from '../../world/downtown/walk.json' with { type: 'json' }

export { movePlayer } from '../city/navigation.js'
export const { trail, kilometres, guide, locate, shopView, startFor } = createNavigation({
  map,
  shops,
  lookingAt,
  stops,
  path,
})
