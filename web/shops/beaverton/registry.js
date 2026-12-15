import district from '../../../assets/shops/beaverton/favorites.json' with { type: 'json' }
import tigard from '../../../assets/shops/tigard/favorites.json' with { type: 'json' }

// Only implemented shops can be entered. The rest retain ordinary storefront links.
export const playable = [district, tigard].flatMap((list) =>
  list.favorites
    .filter((shop) => shop.status === 'playable')
    .map((shop) => ({ ...shop, district: list.district })),
)
export const localShops = playable.filter((shop) => !shop.entry.district)
const links = new Map()
for (const shop of playable) {
  links.set(shop.slug, shop)
  links.set('shop-' + shop.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), shop)
}
export const entryFor = (key) => links.get(key)
// Lionheart spans several edges and keeps its dedicated corner geometry.
const bays = new Map(
  localShops
    .filter((shop) => shop.slug !== 'lionheart')
    .map(({ frontage, slug }) => [frontage.building + '/' + frontage.edge, slug]),
)
export const shopAt = (block, edge) => bays.get(block.id + '/' + edge)
export const shopNotes = Object.fromEntries(
  district.favorites.filter((shop) => shop.frontage).map((shop) => [shop.name, shop.note]),
)
