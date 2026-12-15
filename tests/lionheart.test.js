import { bindActions } from '../web/lionheart/actions.js'
import { atReturnPoint, mealBoundary, doorTarget } from '../web/lionheart/layout.js'
import { serviceTray, trayHeight } from '../web/lionheart/tray.js'
import { menu, drinks, pastries, ticket, placeOrder, dollars } from '../web/lionheart/menu.js'
import { caseItems, caseStop, bite } from '../web/lionheart/food.js'
import { customers } from '../web/lionheart/customers.js'
import { PerspectiveCamera, Group, Texture, SphereGeometry, Float32BufferAttribute } from 'three'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { plan, local, world, walkable, route, isCafeEdge, doorstep, foyer } from '../web/lionheart/layout.js'
import { blocks } from '../web/city/blocks.js'
import { clear } from '../web/city/clearance.js'

const free = (x, d) => walkable(x, d) || clear(...world(x, d))
test('Lionheart replaces exactly the Watson return, with one street entrance', () => {
  const b = blocks.find((b) => b.id === plan.building)
  assert.deepEqual(
    b.ring.map((_, i) => i).filter((i) => isCafeEdge(b, i)),
    [6, 7, 8, 9, 10, 11, 12],
  )
  assert.deepEqual(world(0, 0), b.ring[7])
  assert.equal(free(9, 7.34), false)
  assert.equal(free(9, 6.55), true)
  for (const i of [6, 7, 8, 12, 13]) {
    const p = b.ring[i]
    assert.ok(Math.hypot(...world(...local(...p)).map((v, j) => v - p[j])) < 0.001)
  }
  for (let x = 0.1; x < 10.8; x += 0.05) assert.equal(free(x, 0), x > 0.61 && x < 1.31)
  for (const point of [
    [-3.13, 5],
    [-1.25, 5.64],
    [1.26, 6.1],
    [6, 3.76],
    [2.28, 4.51],
    [10.26, 4.35],
    [3.5, 5.6],
    [0.2, 9.2],
  ])
    assert.ok(!free(...point), point.join())
})
test('street, register, pickup and all three seats have a continuous return path', () => {
  const stops = [doorstep, foyer, plan.counter, plan.pickup, ...plan.seats.map((s) => s.approach)]
  for (const start of stops)
    for (const end of stops) {
      const path = route(start, end, free)
      assert.ok(path, start + ' to ' + end)
      assert.deepEqual(path.at(-1), end)
      let [x, d] = start
      for (const [u, v] of path) {
        for (let i = 0; i <= 150; i++) assert.ok(free(x + ((u - x) * i) / 150, d + ((v - d) * i) / 150))
        x = u
        d = v
      }
    }
  assert.equal(
    route(doorstep, plan.counter, (x, d) => free(x, d) && Math.abs(d - 1.56) > 0.08),
    null,
  )
})
test('cafe GLBs retain lightmap UV1 on every baked part', () => {
  const names = ['exterior', 'interior']
  for (const name of names) {
    const file = readFileSync('assets/shops/beaverton/lionheart/' + name + '.glb')
    const gltf = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))
    assert.ok(gltf.meshes.some((m) => m.name.endsWith('_glass')))
    assert.ok(gltf.buffers.every((b) => !b.uri))
    if (name === 'interior') {
      const receivers = gltf.meshes.filter((m) => m.name.startsWith('room_'))
      assert.ok(receivers.length >= 10)
      for (const m of receivers) assert.ok(m.primitives.every((p) => 'TEXCOORD_1' in p.attributes))
    }
  }
  const atlas = readFileSync('assets/shops/beaverton/lionheart/lightmaps/daylight.png')
  assert.equal(atlas.readUInt32BE(16), 1536)
})

test('Watson snapshot uses the correct location, base USD prices and item IDs', () => {
  assert.equal(menu.location, '4590 SW Watson Ave, Beaverton, OR')
  assert.equal(
    menu.source,
    'https://order.toasttab.com/online/lionheart-coffee-company-sw-watson-4590-sw-watson-ave',
  )
  assert.equal(menu.currency, 'USD')
  const prices = {
    Latte: 550,
    'Iced Caramel Latte': 650,
    Cortado: 525,
    Mocha: 600,
    Cappuccino: 550,
    'Iced Latte': 600,
    Americano: 400,
    Espresso: 325,
    'Chocolate Croissant': 600,
    'Pumpkin Muffin': 600,
    'Salted Chocolate Chunk Cookie': 450,
  }
  const items = [...drinks, ...pastries]
  assert.deepEqual(Object.fromEntries(items.map((p) => [p.en, p.priceCents])), prices)
  assert.equal(new Set(items.map((p) => p.id)).size, items.length)
  for (const p of items) {
    assert.ok(Number.isSafeInteger(p.priceCents))
    const card = readFileSync('assets/shops/beaverton/lionheart/cards/' + p.id + '.webp')
    assert.equal(card.toString('ascii', 8, 12), 'WEBP')
  }
  assert.equal(drinks.filter((d) => d.iced).length, 2)
})

test('one coffee plus zero or one treat, no client-supplied prices and one cancelable wallet hook', () => {
  for (const coffee of drinks) {
    assert.equal(ticket(coffee.id).totalCents, coffee.priceCents)
    for (const extra of pastries) {
      const receipt = ticket(coffee.id, extra.id)
      assert.equal(receipt.currency, 'USD')
      assert.equal(receipt.totalCents, coffee.priceCents + extra.priceCents)
      assert.deepEqual(
        receipt.items.map((p) => p.id),
        [coffee.id, extra.id],
      )
    }
  }
  assert.throws(() => ticket('chocolate-croissant'), RangeError)
  assert.throws(() => ticket('latte', 'espresso'), RangeError)
  assert.throws(() => ticket({ id: 'americano', priceCents: 1 }), RangeError)
  const wallet = new EventTarget()
  const receipt = ticket('iced-caramel-latte', 'chocolate-croissant')
  assert.equal(dollars(receipt.totalCents), '$12.50')
  assert.equal(dollars(ticket('espresso').totalCents), '$3.25')
  assert.equal(dollars(ticket('cortado', 'salted-chocolate-chunk-cookie').totalCents), '$9.75')
  assert.throws(() => {
    receipt.items[0].priceCents = 1
  }, TypeError)
  assert.ok(placeOrder(wallet, receipt))
  let observed
  wallet.addEventListener('my-portland:order', (e) => {
    observed = e.detail
    e.preventDefault()
  })
  assert.equal(placeOrder(wallet, receipt), false)
  assert.equal(observed, receipt)
})

test('food is indexed coloured geometry, each plate fits beside its cup, guests keep seats clear', () => {
  const buf = readFileSync('assets/shops/beaverton/lionheart/bakery.glb')
  const gltf = JSON.parse(buf.toString('utf8', 20, 20 + buf.readUInt32LE(12)))
  assert.deepEqual(gltf.meshes.map((m) => m.name).sort(), pastries.map((p) => p.id).sort())
  assert.ok(gltf.buffers.every((b) => !b.uri))
  for (const m of gltf.meshes) {
    const { attributes, indices } = m.primitives[0]
    const pos = gltf.accessors[attributes.POSITION]
    assert.equal(gltf.accessors[attributes.COLOR_0].count, pos.count)
    assert.equal(gltf.accessors[attributes.NORMAL].count, pos.count)
    assert.ok(gltf.accessors[indices].count > 12000)
    assert.ok(pos.min[1] >= -0.001 && pos.max[1] > 0.02 && pos.max[1] < 0.1)
    assert.ok(pos.max[0] - pos.min[0] < 0.211)
  }
  assert.equal(new Set(plan.guests.map((p) => p.x + '/' + p.d)).size, plan.guests.length)
  for (const guest of plan.guests) {
    assert.equal(free(guest.x, guest.d), false)
    for (const seat of plan.seats) {
      assert.ok(Math.hypot(guest.x - seat.eye[0], guest.d - seat.eye[1]) > 0.7)
    }
  }
  for (const seat of plan.seats)
    assert.ok(Math.hypot(seat.cup[0] - seat.plate[0], seat.cup[1] - seat.plate[1]) > 0.212)
  const trays = caseItems.map((_, i) => caseStop(i))
  for (const spot of trays) {
    assert.ok(free(...spot))
    for (const end of [...trays, plan.counter, foyer]) assert.ok(route(spot, end, free))
  }
})

test('taking a bite changes only a served copy and keeps vertices and normals finite', () => {
  const source = new SphereGeometry(0.06, 24, 16)
  source.setAttribute(
    'color',
    new Float32BufferAttribute(new Float32Array(source.attributes.position.count * 3), 3),
  )
  const served = source.clone()
  bite(served, 'chocolate-croissant')
  served.computeBoundingBox()
  source.computeBoundingBox()
  assert.ok(served.boundingBox.max.x < 0.015)
  assert.ok(source.boundingBox.max.x > 0.055)
  for (const attr of Object.values(served.attributes)) assert.ok(attr.array.every(Number.isFinite))
})

test('all regulars build, lift their mugs and return to the same table', () => {
  const { group, animate } = customers(new Group(), new Texture())
  assert.equal(group.children.length, plan.guests.length)
  for (const [i, guest] of plan.guests.entries()) {
    const root = group.children[i]
    // Each coffee surface is parented to the animated mug.
    const cup = root.children.find((mesh) => mesh.children.some((child) => child.material?.map?.isTexture))
    assert.ok(cup)
    const period = 12.7 + i * 1.17
    const heights = []
    for (const frame of [0, 0.4, 1.6, 2.7, 4]) {
      animate(period - guest.phase + frame)
      root.updateMatrixWorld(true)
      heights.push(cup.position.y + guest.seat)
      root.traverse((obj) => assert.ok(obj.matrixWorld.elements.every(Number.isFinite)))
    }
    assert.ok(Math.abs(heights[0] - guest.table) < 0.01)
    assert.ok(heights[2] > heights[0] + 0.19)
    assert.ok(Math.abs(heights[0] - heights[4]) < 1e-6)
  }
})

test('manual and guided tray routes stop before the recessed porch, including the two front aisles', () => {
  const allowed = (x, d) => !mealBoundary(x, d) && free(x, d)
  const stops = [
    plan.pickup,
    plan.counter,
    foyer,
    ...plan.seats.map((s) => s.approach),
    [0.96, 2.44],
    [6.2, 0.8],
  ]
  for (const start of stops) {
    assert.ok(route(start, plan.pickup, allowed), String(start))
    assert.equal(route(start, doorstep, allowed), null)
  }
  for (let x = 0.62; x < 1.31; x += 0.02) {
    assert.ok(mealBoundary(x, 1.61))
    assert.ok(atReturnPoint(x, 2.44))
    assert.equal(doorTarget([x, 2.44], true), 0)
    assert.ok(doorTarget([x, 2.44], false) > 1.21)
    assert.ok(!mealBoundary(x, 2.44))
  }
  assert.ok(!atReturnPoint(...foyer))
  assert.ok(route(plan.pickup, doorstep, free))
})

test('each visible secondary action has a direct key, never through a modal or key repeat', () => {
  let listener,
    modal = false
  const ownerDocument = {
    addEventListener: (k, f) => {
      assert.equal(k, 'keydown')
      listener = f
    },
    querySelector: () => modal,
  }
  const buttons = Array.from({ length: 4 }, () => ({
    dataset: {},
    setAttribute(k, v) {
      this[k] = v
    },
    click() {
      this.onclick?.(new Event('click'))
    },
  }))
  const bar = { setAttribute() {}, ownerDocument, querySelectorAll: () => buttons, querySelector: () => ({}) }
  let hits = ''
  const show = bindActions(bar)
  function press(key, other = {}) {
    listener({ key, preventDefault() {}, ...other })
  }
  show('店内', ['吧台', () => (hits += 'e')], ['甜点', () => (hits += 'f')], null, [
    '出店',
    () => (hits += 'x'),
  ])
  assert.deepEqual(
    buttons.map((b) => b['aria-keyshortcuts']),
    ['E', 'F', 'R', 'X'],
  )
  for (const key of ['F', 'r', 'x', 'ArrowRight']) press(key)
  press('f', { repeat: true })
  press('x', { metaKey: true })
  modal = true
  press('f')
  modal = false
  assert.equal(hits, 'fx')
  show('座位', ['长桌', () => {}], ['转角', () => (hits += '2')], ['高凳', () => (hits += '3')])
  for (const key of ['x', 'f', 'r']) press(key)
  bar.hidden = true
  press('r')
  assert.equal(hits, 'fx23')
})

test('direct and pastry-case orders never pass a DOM click as the menu item ID', () => {
  const primary = { dataset: {}, setAttribute() {} }
  const show = bindActions({
    ownerDocument: { addEventListener() {} },
    setAttribute() {},
    querySelectorAll: () => [primary],
    querySelector: () => ({}),
  })
  let order
  const counter = (pastryId = null) => {
    order = ticket('latte', pastryId)
  }
  show('Lionheart', ['去吧台点单', counter])
  primary.onclick(new Event('click'))
  assert.equal(order.totalCents, 550)
  show('甜点柜', ['选这份去点单', () => counter('chocolate-croissant')])
  primary.onclick(new Event('click'))
  assert.equal(order.totalCents, 1150)
  show('Lionheart', ['点咖啡', counter])
  primary.onclick(new Event('click'))
  assert.deepEqual(order.items, [{ id: 'latte', priceCents: 550 }])
})

test('order uses the new pastry even if next and order happen in a single frame', () => {
  const buttons = Array.from({ length: 2 }, () => ({ dataset: {}, setAttribute() {} }))
  const bar = {
    ownerDocument: { addEventListener() {} },
    setAttribute() {},
    querySelectorAll: () => buttons,
    querySelector: () => ({}),
  }
  let inspection = 2,
    order
  const show = bindActions(bar, refresh)
  function refresh() {
    const item = caseItems[inspection]
    show(
      item.en,
      [
        'Order this',
        () => {
          order = ticket('latte', item.id)
        },
      ],
      [
        'Next pastry',
        () => {
          inspection = (inspection + 1) % caseItems.length
        },
      ],
    )
  }
  refresh()
  buttons[1].onclick()
  buttons[0].onclick()
  assert.equal(order.items[1].id, 'pumpkin-muffin')
})

test('cup and pastry rest on one level surface from pickup to every seat and back', () => {
  const table = new Group(),
    eye = new PerspectiveCamera(65)
  eye.position.set(3.46, 1.65, -2.52)
  for (const pair of [true, false]) {
    const { root, place, animate } = serviceTray(table, pair, drinks[pair ? 0 : 1])
    const mug = new Group(),
      food = new Group()
    for (const seat of plan.seats) {
      for (const f of [0, 0.3, 0.9, 1]) {
        eye.rotation.set(-0.43, 0.63, 0, 'YXZ')
        eye.aspect = 0.52
        const next = place(eye, 1, f, seat, true)
        assert.equal(next.cup.y, next.plate.y)
        assert.ok(Math.abs(next.cup.distanceTo(next.plate) - (pair ? 0.234 : 0) * next.size) < 1e-7)
        mug.position.copy(next.cup)
        food.position.copy(next.plate)
        animate(eye, 1, f, mug, food, 0, 0)
        if (f === 1) {
          assert.equal(next.cup.y, seat.cup[2] + trayHeight)
          const saved = next.cup.clone()
          eye.rotation.y += 1.6
          assert.ok(saved.distanceTo(place(eye, 1, 1, seat, true).cup) < 1e-7)
        }
        root.updateMatrixWorld(true)
        root.traverse((child) => assert.ok(child.matrixWorld.elements.every(Number.isFinite)))
      }
    }
    const returned = place(eye, 0, 0, null, true)
    assert.equal(returned.cup.y, 0.974 + trayHeight)
    assert.ok(Math.abs(returned.cup.x - 3.517) < 0.001)
  }
})
