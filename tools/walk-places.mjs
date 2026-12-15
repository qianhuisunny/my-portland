// Imported by Vite on the server only. Share names and deep links, never
// load another district's street geometry into the player's tab.
import { playable } from '../web/shops/beaverton/registry.js'
import { places } from '../web/city/destinations.js'
import { shopStops, storefrontView } from '../web/city/shops.js'
import { clear } from '../web/city/clearance.js'
import { shops as northWest, stops as junctions } from '../web/nw23/map.js'
import { shops as pearl, places as oldTown } from '../world/pearl-chinatown/places.js'
import { shops as downtown } from '../web/downtown/district.js'
import { stops as south } from '../web/downtown/itinerary.js'
import { shops as mississippi } from '../web/mississippi/district.js'
import { stops as north } from '../web/mississippi/itinerary.js'

// A landmark pin and the shop at that address can describe the same
// place. Keep the storefront link, including its street address. Separate
// branches with the same name must remain separate destinations.
function landmarks(stops, shops) {
  const brands = new Set(shops.map((s) => s.name))
  return stops.filter(([, name]) => !brands.has(name))
}
const spot = (s) => [s.id, s.name]
const merchant = (s) => ['shop-' + (s.slug || s.id), s.name, s.address]
const favorites = area => playable.filter(shop=>shop.district===area)
  .map(({slug, entry, name, address}) => [slug, slug === 'lionheart' ? entry.title : name, address, true])
export const directory = {
  beaverton: [
    ...favorites('beaverton'),
    ...landmarks(
      places.map(([key, name]) => [key, name]),
      shopStops,
    ),
    ...shopStops
      .filter((s) => !playable.some(shop => shop.name === s.name) && storefrontView(s, clear))
      .map((s) => ['store-' + s.id, s.name, s.address]),
  ],
  nw23: [
    ...junctions.map((s) => [s.key, (s.key === 'burnside' ? 'W ' : 'NW ') + s.name]),
    ...northWest.map(merchant),
  ],
  'pearl-chinatown': [...landmarks(oldTown.map(spot), pearl), ...pearl.map(merchant)],
  downtown: [...landmarks(south.map(spot), downtown), ...downtown.map(merchant)],
  mississippi: [...landmarks(north.map(spot), mississippi), ...mississippi.map(merchant)],
  tigard: favorites('tigard'),
}
