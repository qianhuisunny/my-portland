import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { firstPerson } from '../web/player/view.js'

function street(reduced = false, height = () => 0) {
  const scene = new T.Scene()
  const eye = new T.PerspectiveCamera(52, 1.6, 0.105, 400)
  eye.position.set(0, 1.65, 0)
  const view = firstPerson(scene, eye, height, { matches: reduced })
  function frame(speed = 0, opts = {}, yaw = 0) {
    eye.position.z -= speed / 60
    view.track(1 / 60, yaw, opts)
    let pose
    const origin = eye.position.clone()
    view.draw(yaw, -1.47, true, () => {
      scene.updateMatrixWorld()
      const local = (name) => {
        const part = scene.getObjectByName(name)
        assert.ok(part && part.isMesh, name)
        return part.getWorldPosition(new T.Vector3()).sub(origin)
      }
      pose = {
        left: local('Left shoe'),
        right: local('Right shoe'),
        leftHand: local('Left hand'),
        rightHand: local('Right hand'),
        shift: eye.position.clone().sub(origin),
        wristVisible: scene.getObjectByName('Right hand').visible,
      }
    })
    assert.ok(eye.position.equals(origin))
    return pose
  }
  return { scene, eye, view, frame }
}

test('looking down shows two planted shoes and relaxed arms, removed from aerial or white-model passes', () => {
  const { scene, frame, view } = street()
  const p = frame()
  assert.ok(p.left.x < -0.06 && p.right.x > 0.06)
  assert.ok(Math.abs(p.left.y + 1.56) < 0.025)
  assert.ok(p.rightHand.x > 0.17 && p.leftHand.x < -0.17 && p.leftHand.y < -0.68)
  assert.equal(p.shift.length(), 0)
  view.draw(0, 0, false, () => scene.traverseVisible((node) => assert.ok(!node.isMesh)))
  scene.traverseVisible((node) => assert.ok(!node.isMesh))
})

test('running alternates the planted foot and opposite arm, then settles even if forward is blocked', () => {
  const { frame } = street()
  frame()
  const strides = Array.from({ length: 120 }, () => frame(6.8)).slice(24)
  for (const side of ['left', 'right']) {
    const shoe = strides.map((p) => p[side])
    assert.ok(Math.max(...shoe.map((v) => v.y)) - Math.min(...shoe.map((v) => v.y)) > 0.14)
    const hand = side === 'left' ? 'rightHand' : 'leftHand'
    assert.ok(strides.some((p) => p[side].z < -0.14 && p[hand].z < -0.25 && p[hand].y > -0.27))
  }
  const heights = strides.map((p) => p.shift.y)
  assert.ok(Math.max(...heights) > 0.009 && Math.max(...heights) < 0.035)
  assert.ok(Math.min(...heights) < -0.009 && Math.min(...heights) > -0.035)
  for (let i = 0; i < 70; i++) frame()
  const still = frame()
  assert.equal(still.shift.length(), 0)
  assert.equal(frame().left.distanceTo(still.left), 0)
})

test('reduced motion keeps a stable view, physical legs and just one pair of hands at pickup', () => {
  const { frame } = street(true)
  frame()
  const steps = Array.from({ length: 70 }, () => frame(2.8, { handsBusy: true }))
  assert.ok(steps.every((p) => !p.wristVisible && p.shift.length() === 0))
  assert.ok(steps.some((p) => p.left.z < -0.1))
  assert.ok(frame().wristVisible)
})

test('the feet sample the ground separately and a teleport resets motion at the new address', () => {
  const { frame, view, eye } = street(false, (x) => (x > 0 ? 0.15 : 0))
  const p = frame()
  assert.ok(Math.abs(p.right.y - p.left.y - 0.15) < 0.005)
  for (let i = 0; i < 60; i++) frame(2.8)
  eye.position.set(500, 1.65, -650)
  view.reset()
  assert.equal(frame().shift.length(), 0)
})

test('a redraw or failed render cannot add a second stride or move the collider', () => {
  const { frame, view, eye } = street()
  for (let i = 0; i < 45; i++) frame(2.8)
  const pos = eye.position.clone()
  let before
  view.draw(0.3, -0.22, true, () => (before = eye.position.clone()))
  assert.ok(before.distanceTo(pos) > 0.001)
  assert.throws(
    () =>
      view.draw(0.3, -0.22, true, () => {
        assert.ok(before.equals(eye.position))
        throw Error('lost rendering context')
      }),
    /lost rendering context/,
  )
  assert.ok(eye.position.equals(pos))
})

test('at walking eye height the jacket and knees leave a sight line to both sneaker toes', () => {
  const { scene, view, eye, frame } = street()
  frame()
  view.draw(0, -1.48, true, () => {
    scene.updateMatrixWorld()
    eye.updateMatrixWorld()
    for (const side of ['Left', 'Right']) {
      const shoe = scene.getObjectByName(side + ' shoe')
      const toe = shoe.localToWorld(new T.Vector3(0, -0.035, -0.156))
      const screen = toe.clone().project(eye)
      assert.ok(Math.abs(screen.x) < 0.75 && Math.abs(screen.y) < 0.8)
      const ray = new T.Raycaster(eye.position, toe.sub(eye.position).normalize())
      const hit = ray.intersectObject(scene, true)[0]
      assert.equal(hit?.object.name, shoe.name)
    }
  })
})

test('the contact at a planted sole follows that foot and fades on the upswing', () => {
  const { scene, view, frame } = street()
  const contact = []
  for (let i = 0; i < 38; i++) {
    frame(2.8)
    view.draw(0, -1.42, true, () => {
      const foot = scene.getObjectByName('Left shoe')
      const shade = scene.getObjectByName('Left footprint')
      assert.ok(shade?.visible)
      assert.ok(Math.abs(foot.position.x - shade.position.x) < 0.015)
      assert.ok(Math.abs(shade.position.y) < 0.013)
      contact.push(shade.material.opacity)
    })
  }
  assert.ok(Math.max(...contact) > 0.4 && Math.min(...contact) < 0.17)
})
