import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { readInventory, inventoryRows, nextShop } from '../scripts/shop-inventory.mjs'
import { entryFor, playable, localShops, shopNotes } from '../web/shops/beaverton/registry.js'
import { destination } from '../web/city/destinations.js'
import directory from '../world/city/storefronts.json' with { type: 'json' }

const registries = readInventory()
const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/

test('S favorites have unique district IDs, queue positions and local asset folders', () => {
  const priorities = new Set()
  for (const { district, tier, favorites } of registries) {
    assert.equal(tier, 'S')
    assert.match(district, slugPattern)
    const slugs = new Set()
    const base = 'assets/shops/' + district + '/'
    for (const shop of favorites) {
      const { slug, status, priority, frontage, entry } = shop
      assert.match(slug, slugPattern)
      assert.ok(!slugs.has(slug), slug)
      slugs.add(slug)
      assert.ok(shop.name && shop.area && shop.address && shop.note && shop.sources.length, slug)
      assert.ok(frontage === null || (Number.isInteger(frontage.building) && Number.isInteger(frontage.edge)))
      if (status === 'queued') {
        assert.ok(Number.isInteger(priority) && priority > 0 && !priorities.has(priority), slug)
        priorities.add(priority)
        assert.equal(entry, undefined)
        continue
      }
      assert.equal(status, 'playable')
      assert.equal(priority, undefined)
      assert.ok(entry.title && entry.label)
      if (entry.district) {
        assert.match(entry.district, slugPattern)
        assert.ok(existsSync('web/' + entry.district + '/index.html'))
      } else assert.ok(frontage && entry.fallback)
      for (const file of ['build.py', 'exterior.glb', 'interior.glb', 'interactions.json']) {
        assert.ok(existsSync(base + slug + '/' + file), slug + '/' + file)
      }
    }
    for (const file of readdirSync(base, { withFileTypes: true })) {
      if (file.isDirectory()) assert.ok(slugs.has(file.name), 'Unregistered shop ' + base + file.name)
    }
  }
})

test('Beaverton favorites match actual storefronts and only playable shops expose entry links', () => {
  const { favorites } = registries.find(({ district }) => district === 'beaverton')
  for (const { slug, name, frontage, status, entry, note } of favorites) {
    if (frontage) {
      const matches = directory.fronts.filter(
        ([id, edge, , , tenant]) => id === frontage.building && edge === frontage.edge && tenant === name,
      )
      assert.equal(matches.length, 1, name)
      assert.equal(shopNotes[name], note)
    } else assert.equal(shopNotes[name], undefined)
    const route = 'shop-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const enabled = status === 'playable'
    assert.equal(playable.some((s) => s.slug === slug), enabled)
    assert.equal(entryFor(slug)?.slug, enabled ? slug : undefined)
    assert.equal(entryFor(route)?.slug, enabled ? slug : undefined)
    if (enabled && !entry.district) {
      assert.ok(Object.hasOwn(destination, entry.fallback))
      const file = 'assets/shops/beaverton/' + slug + '/interactions.json'
      const plan = JSON.parse(readFileSync(file, 'utf8'))
      assert.equal(plan.building, frontage.building)
      assert.ok(plan.edges.includes(frontage.edge))
    }
  }
  assert.equal(entryFor('shop-lionheart-coffee-company').slug, 'lionheart')
})

test('next shop follows global priority and skips a matching local worktree only', () => {
  const queued = (slug, priority) => ({ slug, status: 'queued', priority })
  const lists = [
    { district: 'west', favorites: [queued('a-b', 3), queued('a', 1)] },
    { district: 'east', favorites: [{ slug: 'open', status: 'playable' }, queued('a', 2)] },
  ]
  const worktree = (id) => 'worktree /tmp/' + id + '\nbranch refs/heads/codex/shop-' + id + '-abc123\n\n'
  assert.equal(nextShop(inventoryRows(lists, worktree('west-a-b'))).priority, 1)
  assert.equal(nextShop(inventoryRows(lists, worktree('west-a'))).priority, 2)
  assert.equal(nextShop(inventoryRows([lists[0]], worktree('west-a'))).priority, 3)
  assert.equal(nextShop(inventoryRows([lists[1]], worktree('east-a'))), undefined)
})

test('each playable Beaverton shop registers a service view and visit controller', async () => {
  const { createServer } = await import('vite')
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { shopModules } = await server.ssrLoadModule('/web/shops/beaverton/modules.js')
    assert.deepEqual(Object.keys(shopModules).sort(), localShops.map((shop) => shop.slug).sort())
    for (const { Service, create } of Object.values(shopModules)) {
      assert.equal(typeof Service, 'function')
      assert.equal(typeof create, 'function')
    }
  } finally {
    await server.close()
  }
})
