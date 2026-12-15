import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { readFileSync } from 'node:fs'
import { entryFor, localShops } from '../web/shops/beaverton/registry.js'
import { plan, clear, interior, route, walkable } from '../web/shops/tigard/symposium-coffee-main-street/layout.js'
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

test('Tigard route clears the merchandise ladder and turns at the L bar for pickup',()=>{
  assert.ok(!walkable(.34,-1,false) && walkable(.34,-1))
  assert.ok(!walkable(1,-6) && !walkable(-4,-13) && !walkable(2,0))
  assert.ok(!walkable(-1.72,-3.52) && !walkable(4.1,-4.9) && !walkable(.7,-6.5))
  assert.ok(plan.counter[0]>2 && plan.pickup[0]<0)
  assert.ok(!walkable(...plan.seat) && interior(...plan.chair))
  assert.ok(walkable(8,-4) && walkable(-10,1))
  for (const [from,goal,to] of [
    [plan.arrival,'counter',plan.counter], [plan.counter,'pickup',plan.pickup], [plan.pickup,'seat',plan.seat],
    [plan.seat,'stand',plan.exit], [plan.counter,'leave',plan.exit],[plan.pickup,'leave',plan.exit], [[2.56,-2.24],'leave',plan.exit],
  ]) {
    let [x,z]=from
    const path=route(x,z,goal)
    assert.ok(path.length)
    for (const [u,v] of path) {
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

test('free walking on both sides of the ladder retains a way to order and to leave',()=>{
  for (let x=-4.43;x<4.63;x+=.28) {
    for (let z=-7.12;z<0;z+=.28) {
      if (!interior(x,z)) continue
      for (const [goal,to] of [['counter',plan.counter], ['leave',plan.exit]]) {
        const steps=route(x,z,goal)
        assert.deepEqual(steps.at(-1),to)
        if (clear([x,z],to)) assert.equal(steps.length,1)
        let previous=[x,z]
        for (const point of steps) {
          assert.ok(clear(previous,point))
          previous=point
        }
      }
    }
  }
})

test('milk pours into a cup that travels from the counter to the window and back down after sipping',()=>{
  const room=new Group()
  const animate=service(room)
  const cup=room.getObjectByName('Celadon cup')
  const milk=room.getObjectByName('Milk stream')
  const location=()=>cup.getWorldPosition(new Vector3())
  const staff=room.getObjectByName('Barista')
  assert.ok(Math.abs(staff.getWorldPosition(new Vector3()).x-plan.counter[0])<.1)
  for (let i=0;i<16;i++) animate(i*.1,'pickup')
  assert.ok(Math.abs(staff.getWorldPosition(new Vector3()).z-plan.pickup[1])<.1)
  animate(1.65,'pour',.5)
  assert.ok(milk.visible)
  animate(2,'ready',1)
  assert.ok(!milk.visible && Math.abs(location().z-plan.counterCup[2])<.02)
  assert.ok(Math.abs(location().x-plan.counterCup[0])<.02)
  const camera=new Group()
  camera.position.set(0,1.62,-3.99)
  camera.rotation.y=Math.PI
  animate(3,'carry',0,camera)
  assert.equal(room.getObjectByName('Window latte').visible,true)
  assert.ok(location().z>camera.position.z && location().y>1.2)
  const carried=location()
  camera.position.x+=.53
  animate(3.2,'carry',0,camera)
  assert.ok(Math.abs(location().x-carried.x-.53)<.001)
  animate(4,'seat',0)
  const down=location()
  assert.ok(Math.abs(down.x-plan.seat[0])<.02 && Math.abs(down.z-plan.windowCup[2])<.02)
  animate(5,'sip',.5)
  assert.ok(location().y>down.y+.1)
  animate(6,'done',1)
  assert.ok(down.distanceTo(location())<.02)
  let disposed=false
  const art=room.getObjectByName('Espresso and rosetta').children[1]
  art.material.map.addEventListener('dispose',()=>{disposed=true})
  release(room)
  assert.ok(disposed)
})
