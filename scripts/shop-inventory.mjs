import { readdirSync, readFileSync } from 'node:fs'

export function readInventory() {
  const base = new URL('../assets/shops/', import.meta.url)
  return readdirSync(base, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => {
      const file = new URL(name + '/favorites.json', base)
      const registry = JSON.parse(readFileSync(file, 'utf8'))
      if (registry.district !== name) throw new Error('片区和目录不匹配 ' + file.pathname)
      return registry
    })
}

export function inventoryRows(registries, worktrees) {
  const branches = worktrees.split('\n').filter((line) => line.startsWith('branch refs/heads/codex/'))
  return registries
    .flatMap(({ district, favorites }) =>
      favorites.map((shop) => {
        const prefix = 'shop-' + district + '-' + shop.slug + '-'
        const claimed = branches.some((line) => {
          const branch = line.slice('branch refs/heads/codex/'.length)
          return branch.startsWith(prefix) && /^[a-z0-9]+$/i.test(branch.slice(prefix.length))
        })
        return { ...shop, district, prefix, claimed }
      }),
    )
    .sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0))
}

export const nextShop = (rows) => rows.find((shop) => shop.status === 'queued' && !shop.claimed)
