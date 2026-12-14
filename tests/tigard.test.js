import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { readFileSync } from 'node:fs'
import { entryFor, localShops } from '../web/shops/beaverton/registry.js'
import { plan, interior, route, walkable } from '../web/shops/tigard/symposium-coffee-main-street/layout.js'
import { service } from '../web/shops/tigard/symposium-coffee-main-street/service.js'
import { release } from '../web/shops/model.js'
import { toMap, toLocal } from '../world/tigard/site.js'

test('Tigard is a separate map, with the intended Main Street branch and a shared origin',()=>{
  const shop=entryFor(plan.slug)
  assert.equal(shop,entryFor('shop-symposium-coffee'))
  assert.equal(shop.entry.district,'tigard')
  assert.match(shop.address,/12345 SW Main St, Tigard/)
  assert.ok(!localShops.includes(shop))
  assert.equal(plan.building,shop.frontage.building)
  assert.ok(plan.edges.includes(shop.frontage.edge))
  for (const [x,z] of [plan.arrival,plan.seat,[-19.74,7.29]]) {
    const [a,b]=toLocal(...toMap(x,z))
    assert.ok(Math.hypot(a-x,b-z)<1e-5)
  }
  assert.match(readFileSync('dist/web/tigard/index.html','utf8'),/src="\.\/assets\/.*\.js"/)
})

test('Tigard route uses the entrance, cafe aisle and the reserved seat',()=>{
  assert.ok(!walkable(0,-1,false) && walkable(0,-1))
  assert.ok(!walkable(0,-6) && !walkable(-4,-13) && !walkable(2,0))
  assert.ok(!walkable(...plan.seat) && interior(...plan.chair))
  assert.ok(walkable(8,-4) && walkable(-10,1))
  for (const [from,goal,to] of [
    [plan.arrival,'counter',plan.counter], [plan.counter,'seat',plan.seat],
    [plan.seat,'stand',plan.exit], [plan.counter,'leave',plan.exit], [[2.56,-2.24],'leave',plan.exit],
  ]) {
    let [x,z]=from
    for (const [u,v] of route(x,z,goal)) {
      for(let n=0;n<=100;n++) {
        const a=x+(u-x)*n/100, b=z+(v-z)*n/100
        const sitting=Math.abs(a-plan.seat[0])<.001 && b>=plan.chair[1] && b<=plan.seat[1]
        assert.ok(walkable(a,b) || sitting,[goal,a,b].join(','))
      }
      x=u
      z=v
    }
    assert.deepEqual([x,z],to)
  }
})

test('milk pours into a cup that travels from the counter to the window and back down after sipping',()=>{
  const room=new Group()
  const animate=service(room)
  const cup=room.getObjectByName('Celadon cup')
  const milk=room.getObjectByName('Milk stream')
  const location=()=>cup.getWorldPosition(new Vector3())
  animate(1,true,'pour',.5)
  assert.ok(milk.visible)
  animate(2,true,'ready',1)
  assert.ok(!milk.visible && Math.abs(location().z-plan.counterCup[2])<.02)
  animate(3,true,'carry',0)
  assert.equal(room.getObjectByName('Window latte').visible,false)
  animate(4,true,'seat',0)
  const down=location()
  assert.ok(Math.abs(down.x-plan.seat[0])<.02 && Math.abs(down.z-plan.windowCup[2])<.02)
  animate(5,true,'sip',.5)
  assert.ok(location().y>down.y+.1)
  animate(6,false,'done',1)
  assert.ok(down.distanceTo(location())<.02)
  let disposed=false
  const art=room.getObjectByName('Espresso and rosetta').children[1]
  art.userData.styled.map.addEventListener('dispose',()=>{disposed=true})
  release(room)
  assert.ok(disposed)
})
