import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { floorPlan, restaurantPath } from '../web/shops/beaverton/restaurant.js'
import plan from '../assets/shops/beaverton/yuzu/interactions.json' with { type: 'json' }
import { createPeople } from '../web/shops/beaverton/yuzu/people.js'
import { serveRamen } from '../web/shops/beaverton/yuzu/ramen.js'

test('dining room and staff animate, then return to their original palette', () => {
  const room=new Group()
  const move=createPeople(room)
  for (const group of room.children) {
    move(0,true,false,0)
    const mesh=group.children[0]
    assert.ok(mesh.isInstancedMesh)
    const initial=mesh.instanceMatrix.array.slice()
    const colors=mesh.instanceColor.array.slice()
    move(.95,false,true,0)
    assert.notDeepEqual(mesh.instanceColor.array,colors)
    move(1.73,true,true,1)
    assert.deepEqual(mesh.instanceColor.array,colors)
    assert.ok(mesh.instanceMatrix.array.some((v,i)=>v!==initial[i]))
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
  }
})

test('ramen arrives only after ordering, lifts a bite and resets on leaving', () => {
  const room=new Group()
  const serve=serveRamen(room)
  const bowl=room.children[0], sticks=bowl.children.at(-1)
  serve(0,true,1)
  assert.equal(bowl.visible,false)
  serve(1,true,2)
  for(let n=1; n<=20; n++) {
    serve(1+n/20,true,2)
    if (bowl.position.x+.14>1.10) assert.ok(bowl.position.y>=1.057)
  }
  assert.equal(bowl.visible,true)
  const [x,d,h] = plan.layout.bowl
  assert.deepEqual(bowl.position.toArray(),[x,h,-d])
  assert.equal(bowl.rotation.y,-Math.PI/2)
  serve(3,true,3)
  serve(3.83,true,3)
  assert.ok(sticks.visible && sticks.position.y>.2)
  serve(5,true,3)
  assert.equal(sticks.visible,false)
  serve(6,false,-1)
  assert.equal(bowl.visible,false)
  serve(12,true,2)
  assert.ok(bowl.visible && sticks.visible)
})

test('the left tables and occupied right counter seats leave a path to the spare place', () => {
  const { walkable } = floorPlan(plan)
  const { host, chef, barX, barSeats, tables, barEnd, bowl } = plan.layout
  assert.ok(host[1]<chef[1] && host[0]<0 && chef[0]>0)
  for(const [x,d] of [host,chef,barEnd,...tables,...barSeats.map(d=>[barX,d])]){
    assert.ok(!walkable(x,d))
  }
  assert.ok(tables.every(([x])=>x<0))
  const door = plan.stops[0].point
  const place = plan.stops[2].point
  assert.ok(place[0] < bowl[0] && bowl[0] < chef[0])
  assert.equal(place[1],bowl[1])
  assert.equal(bowl[1],chef[1])
  assert.ok(!walkable(barX,barSeats[0]) && walkable(barX,bowl[1]))
  for (const [x,d] of [place,[-.64,9.02],[.76,1.4],[-.89,3.29]]) {
    for(const target of [door,place]) assert.ok(restaurantPath(plan,[x,d],target,walkable))
  }
})

test('the greeting, cooking, serving and tasting dialogue has both languages', () => {
  assert.ok(plan.nameEn && plan.greetingEn)
  for(const [i,stop] of plan.stops.entries()){
    assert.ok(stop.note && stop.noteEn)
    assert.ok(!i || (stop.action && stop.actionEn))
    assert.doesNotMatch(stop.noteEn + (stop.actionEn || ''), /\p{Script=Han}/u)
  }
})
