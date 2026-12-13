import district from '../../../assets/shops/beaverton/favorites.json' with { type: 'json' }

// Only implemented shops can be entered. The rest retain ordinary storefront links.
export const playable = district.favorites.filter((shop) => shop.status === 'playable')
const links = new Map()
for (const shop of playable) {
  links.set(shop.slug, shop)
  links.set('shop-' + shop.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), shop)
}
export const entryFor = (key) => links.get(key)
export const shopNotes = Object.fromEntries(
  district.favorites.filter((shop) => shop.frontage).map((shop) => [shop.name, shop.note]),
)
