import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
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
  serve(2,true,2)
  assert.equal(bowl.visible,true)
  assert.ok(bowl.position.x===0 && bowl.position.y===.94 && bowl.position.z===-9.24)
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
