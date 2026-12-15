import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene, Box3, Vector3} from 'three'
import {toLocal,toMap,origin} from '../world/choban/site.js'
import {street} from '../web/choban/street.js'
import {setLanguage} from '../web/language.js'
import {route} from '../web/shops/path.js'
import {counter} from '../web/shops/beaverton/coffee-cup-choban/counter.js'
import {open,toDoor,start} from '../web/shops/beaverton/coffee-cup-choban/layout.js'
import {fresh,choose,conversation,plan,ticket} from '../web/shops/beaverton/coffee-cup-choban/order.js'

const order = (...choices) => choices.reduce(choose,fresh())
test('Coffee.Cup recommends a croissant but confirms the scone and both bagel toppings in either language',()=>{
  assert.equal(plan.special,'croissant')
  assert.match(conversation(fresh()).line,/蓝莓可颂/)
  const regular=order('scone','bagel','cream','tomato')
  assert.equal(regular.stage,'check')
  assert.deepEqual(ticket(regular),['蓝莓司康','贝果 + 酸奶油 + 番茄片'])
  setLanguage('en')
  try{
    assert.deepEqual(ticket(regular),['Blueberry scone','Bagel + Sour cream + Sliced tomato'])
    assert.equal(choose(regular,'confirm').stage,'walk')
    assert.deepEqual(choose(regular,'restart'),fresh())
    assert.deepEqual(ticket(order('croissant','check')),['Blueberry croissant'])
    assert.deepEqual(ticket(order('bagel','plain','skip')),['Bagel'])
    assert.deepEqual(ticket(order('bagel','cream','skip')),['Bagel + Sour cream'])
    assert.deepEqual(ticket(order('bagel','plain','tomato')),['Bagel + Sliced tomato'])
    const afterScone={...regular,stage:'ready',tasted:['scone']}
    assert.equal(choose(afterScone,'scone'),afterScone)
    assert.equal(choose(afterScone,'bagel').bite,'bagel')
  } finally {setLanguage('zh')}
})

test('A tall barista, two separate pastries and actual cream and tomato geometry',()=>{
  const scene=new Scene()
  const {barista,pose,serve}=counter(scene)
  pose(1,false,0)
  const size=new Box3().setFromObject(barista).getSize(new Vector3())
  assert.ok(size.y>1.88 && size.y<2.02)
  function count(o){
    serve(o,1,null,0)
    let total=0
    scene.traverseVisible(m=>{if(m.geometry)total+=m.geometry.attributes.position.count})
    return total
  }
  const plain=count(order('bagel','plain','skip'))
  const cream=count(order('bagel','cream','skip'))
  const tomato=count(order('bagel','cream','tomato'))
  const both=order('scone','bagel','cream','tomato')
  assert.ok(plain<cream && cream<tomato && tomato<count(both))
  assert.notEqual(count(both),count({...both,tasted:['scone']}))
  assert.notEqual(count(order('scone','check')),count(order('croissant','check')))
})

test('The outside walk fits the drive aisle, not the stand, steps, ledge or either car',()=>{
  assert.deepEqual(toMap(0,0),origin)
  const [x,z]=toLocal(...toMap(...start))
  assert.ok(Math.hypot(x-start[0],z-start[1])<1e-7)
  const {blocked}=street(new Scene(),{lettering:false})
  const free=(x,z)=>!blocked(x,z)&&open(x,z)
  for(const p of [[-4,-1], [0,-1],[-6.9,-.4],[0,.32],[1.35,3.35],[-12.91,3.85]]) assert.equal(free(...p),false)
  assert.ok(free(...plan.host))
  assert.deepEqual(toDoor(start,free),[plan.meet])
  for(const [a,b] of [[plan.meet,plan.pickup],[plan.pickup,plan.meet]]) {
    assert.deepEqual(route(a,b,[],free),[b])
  }
  assert.ok(toDoor([2.8,-.2],free)?.length>1)
})

test('Guided walks prefer the open chord, round a safe corner and decline an impossible shortcut',()=>{
  const a=[0,0], b=[2,2], corner=[0,2]
  const clear=(x,z)=>x<.4||z>1.6
  assert.deepEqual(route(a,b,[corner],()=>true),[b])
  assert.equal(route(a,b,[],clear),null)
  const path=route(a,b,[corner],clear)
  assert.ok(path.length>2)
  assert.ok(path.every(p=>clear(...p)))
  assert.deepEqual(path.at(-1),b)
})
