import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { entryFor, localShops } from '../web/shops/beaverton/registry.js'
import { plan, route, walkable } from '../web/shops/beaverton/coffee-cup-choban/layout.js'
import { counter } from '../web/shops/beaverton/coffee-cup-choban/counter.js'
import { toMap, toLocal } from '../world/choban/site.js'

test('Choban loads as a separate Pages district with the same shared map origin', () => {
  const shop = entryFor('coffee-cup-choban')
  assert.equal(entryFor('shop-coffee-cup'),shop)
  assert.equal(shop.entry.district,'choban')
  assert.ok(!localShops.includes(shop))
  assert.equal(shop.frontage,null)
  assert.deepEqual(toLocal(...toMap(2,7)),[2,7])
  const html = readFileSync('dist/web/choban/index.html','utf8')
  assert.match(html,/src="\.\/assets\/.*\.js"/)
  assert.ok(!html.includes('/Users/'))
})

test('the serving window is reachable without cutting through the kiosk or planters', () => {
  assert.ok(!walkable(0,-1) && !walkable(1.86,.34))
  assert.ok(walkable(...plan.arrival))
  for (let x=-10; x<=10; x+=0.25) {
    for (let z=-8; z<10; z+=0.25) {
      if (!walkable(x,z)) continue
      let u=x, v=z
      for (const [X,Z] of route(x,z)) {
        const samples = Math.ceil(Math.hypot(X-u,Z-v)*10)
        for (let i=1;i<=samples;i++)
          assert.ok(walkable(u+(X-u)*i/samples,v+(Z-v)*i/samples), [x,z,X,Z].join('/'))
        u=X
        v=Z
      }
      assert.deepEqual([u,v],plan.window)
    }
  }
})

test('both bakery choices and the barista animate in colour and white model modes', () => {
  const { group, update } = counter()
  assert.deepEqual(plan.items.map(({id})=>id),['bagel','scone'])
  for (const id of ['bagel','scone']) {
    for (const [delivery,bites,tasting] of [[0,0,0],[.5,0,0],[1,0,0],[1,0,1],[1,1,0],[1,1,.4],[1,2,0]]) {
      update(3.75,id,delivery,bites,tasting,bites!==1)
      group.updateMatrixWorld(true)
      group.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)))
    }
  }
})
