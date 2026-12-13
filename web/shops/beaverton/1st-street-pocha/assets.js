import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import exterior from '../../../../assets/shops/beaverton/1st-street-pocha/exterior.glb?url'
import interior from '../../../../assets/shops/beaverton/1st-street-pocha/interior.glb?url'
import atlas from '../../../../assets/shops/beaverton/1st-street-pocha/lightmaps/night.png?url'
import { angle, plan } from './layout.js'
import { createPeople } from './people.js'
import { supper } from './supper.js'

function panel(parent, w, h, x, y, depth, a, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = Math.round(1024 * h / w)
  const g = canvas.getContext('2d')
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  draw(g, canvas.height)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
  mesh.position.set(x, y, -depth)
  mesh.rotation.y = a
  parent.add(mesh)
}

function sign(g, h, ko, en) {
  g.fillStyle = '#23151a'
  g.fillRect(0, 0, 1024, h)
  g.strokeStyle = '#ff633c'
  g.lineWidth = 6
  g.shadowBlur = 20
  g.shadowColor = '#fa3600'
  g.beginPath()
  g.roundRect(18, 18, 988, h - 36, 23)
  g.stroke()
  g.font = '900 126px system-ui'
  g.fillStyle = '#fff3b5'
  g.fillText(ko, 512, h * 0.39, 914)
  g.fillStyle = '#ff795b'
  g.font = '700 67px Georgia'
  g.fillText(en, 512, h * 0.76, 934)
}

function poster(g, h, alt) {
  g.fillStyle = alt ? '#171f2e' : '#522525'
  g.fillRect(0, 0, 1024, h)
  g.save()
  g.fillStyle = alt ? '#fc6656' : '#ffc680'
  g.beginPath()
  g.arc(765, 235, 155, 0, Math.PI * 2)
  g.fill()
  for (let i = 0; i < 17; i++) {
    const y = 220 + 98 * Math.sin(i * 31 + 94) + i * 13
    g.fillStyle = alt ? '#233b4f' : '#341c25'
    g.fillRect(i * 63, y, 63, h)
    g.fillStyle = '#eaad78'
    for (let j = 0; j < 3; j++) g.fillRect(i * 63 + 10, y + 10 + j * 16, 12, 4)
  }
  g.fillStyle = '#ffefc8'
  g.rotate(-0.075)
  g.font = '900 138px system-ui'
  g.fillText(alt ? '한밤의' : '비 오는', 320, 211)
  g.fillText(alt ? '서울' : '골목', 272, 370)
  g.restore()
  g.fillStyle = '#ffd5a4'
  g.font = 'bold 42px Georgia'
  g.fillText(alt ? 'MIDNIGHT   IN   SEOUL' : 'A   RAINY   ALLEY', 513, h - 68)
}

function entrance(group) {
  panel(group, 2.08, 0.66, 0, 2.64, -0.112, 0, (g,h) => sign(g, h, '일번가 포차', '1ST  STREET  POCHA'))
  const pivot = new T.Group()
  pivot.position.set(-0.656, 0, -0.025)
  group.add(pivot)
  const iron = new T.MeshPhongMaterial({ color: 0x32272a })
  const glass = new T.MeshPhongMaterial({
    color: 0xa6ccce, opacity: 0.18, transparent: true, depthWrite: false, shininess: 86, side: T.DoubleSide,
  })
  function bar(m, x, y, z, w, h, d) {
    const obj = new T.Mesh(new T.BoxGeometry(w,h,d),m)
    obj.position.set(x, y, z)
    pivot.add(obj)
  }
  bar(glass, 0.655, 1.13, 0, 1.23, 2.16, 0.018)
  for (const x of [0.032,1.278]) bar(iron,x,1.12,0,0.062,2.23,0.078)
  for (const y of [0.075,0.86,2.196]) bar(iron,0.65,y,0,1.306,y < 0.1 ? 0.15 : 0.065,0.075)
  bar(new T.MeshPhongMaterial({color:0xdfa459}),1.165,1.11,0.074,0.036,0.38,0.045)
  panel(pivot, 0.31, 0.135, 0.655, 1.48, -0.036, 0, (g,h) => sign(g,h,'영업중','OPEN'))
  return pivot
}

export function release(root) {
  const resources = new Set()
  root.traverse((mesh) => {
    if (mesh.isInstancedMesh) mesh.dispose()
    if (!mesh.isMesh) return
    resources.add(mesh.geometry)
    for (const m of [mesh.material, mesh.userData.finish]) {
      if (!m) continue
      resources.add(m)
      if (m.map) resources.add(m.map)
      if (m.lightMap) resources.add(m.lightMap)
    }
  })
  for (const resource of resources) resource.dispose()
  root.removeFromParent()
}

const loader = new GLTFLoader()
function finish(root, bake) {
  root.traverse((mesh) => {
    if (!mesh.isMesh) return
    const { name, color } = mesh.material
    const options = { color, side: T.DoubleSide, vertexColors: !!mesh.geometry.attributes.color }
    mesh.material.dispose()
    mesh.material = mesh.name.startsWith('room_')
      ? new T.MeshBasicMaterial({ ...options, lightMap: bake, lightMapIntensity: Math.PI * 1.7 })
      : name === 'lamp' ? new T.MeshBasicMaterial(options)
        : new T.MeshPhongMaterial({ ...options, shininess: name === 'steel' ? 72 : 12 })
  })
}

export async function loadFront(floor) {
  const group = (await loader.loadAsync(exterior)).scene
  finish(group)
  group.position.set(plan.origin[0],floor,plan.origin[1])
  group.rotation.y = -angle
  return { group, door: entrance(group) }
}

export async function loadHall() {
  const [room, bake] = await Promise.all([loader.loadAsync(interior), new T.TextureLoader().loadAsync(atlas)])
  bake.flipY = false
  bake.channel = 1
  bake.colorSpace = T.SRGBColorSpace
  // The UV islands have four pixels of padding. Average within the margin
  // once at load time to tame noise without sampling nine taps per frame.
  const surface = document.createElement('canvas')
  surface.width = bake.image.width
  surface.height = bake.image.height
  const ctx = surface.getContext('2d')
  if ('filter' in ctx) {
    ctx.filter = 'blur(1.35px)'
    ctx.drawImage(bake.image, 0, 0)
    bake.image = surface
  }
  bake.generateMipmaps = false
  bake.minFilter = bake.magFilter = T.LinearFilter
  const group = room.scene
  finish(group, bake)
  panel(group,2.3,0.82,0,2.12,11.62,0,(g,h) => sign(g,h,'오늘도 한잔','1ST   STREET   •   POCHA'))
  for (const a of [-1,1]) panel(group,1.74,0.98,3.50*a,1.95,6.45,-a*Math.PI/2,(g,h)=>poster(g,h,a<0))
  const people = createPeople()
  group.add(people.group)
  return { group, people, meal: supper(group) }
}

export function recolor(root, styled, white) {
  if (root.userData.styled === styled) return
  root.userData.styled = styled
  root.traverse((mesh) => {
    if (!mesh.isMesh || mesh.isInstancedMesh) return
    mesh.userData.finish ??= mesh.material
    mesh.material = styled ? mesh.userData.finish : white
  })
}
