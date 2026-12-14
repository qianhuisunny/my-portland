import { shops } from './district.js'
import { progress } from './progress.js'

const slugs = shops.map((s) => s.slug)
export const wishes = progress('wishlist', slugs)
export function toggleWish(slug, storage) {
  if (!slugs.includes(slug)) return
  if (wishes.has(slug)) wishes.delete(slug)
  else wishes.add(slug)
  try {
    const store = storage ?? localStorage
    store.setItem('my-portland.mississippi.wishlist', JSON.stringify([...wishes]))
  } catch {}
}
export function nearby(origin, read, { filter = 'all', term = '', area = '', saved = wishes } = {}) {
  const distance = (s) => Math.hypot(s.x - origin.x, s.z - origin.z)
  const query = term.trim().toLowerCase()
  return shops
    .filter((s) => {
      if (filter === 'new' && read.has(s.slug)) return false
      if (filter === 'read' && !read.has(s.slug)) return false
      if (filter === 'saved' && !saved.has(s.slug)) return false
      if (area === 'cart' ? s.kind !== 'cart' : area && s.avenue !== area) return false
      return [s.name, s.address, s.evidence?.former].join(' ').toLowerCase().includes(query)
    })
    .sort((a, b) => distance(a) - distance(b))
}
export function nextPlace(origin, read, saved = wishes) {
  const options = nearby(origin, read, { filter: 'new' })
  return options.find((s) => saved.has(s.slug)) ?? options[0]
}
