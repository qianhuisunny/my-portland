import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { street } from '../../../choban/street.js'
import { counter } from './counter.js'
import { plan, walkable, route } from './layout.js'
import outside from '../../../../assets/shops/beaverton/coffee-cup-choban/exterior.glb?url'
import inside from '../../../../assets/shops/beaverton/coffee-cup-choban/interior.glb?url'
import daylight from '../../../../assets/shops/beaverton/coffee-cup-choban/lightmaps/daylight.png?url'

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const ease = (t) => t*t*(3-2*t)
const wrap = (n) => Math.atan2(Math.sin(n),Math.cos(n))
const storage = 'beaverton.coffee-cup-choban'

function sign() {
  const c = document.createElement('canvas')
  c.width = 1550
  c.height = 300
  const g = c.getContext('2d')
  g.fillStyle = '#103c34'
  g.fillRect(0,0,1550,300)
  g.strokeStyle = '#f2cd8c'
  g.lineWidth = 6
  g.strokeRect(14,14,1522,272)
  g.font = 'italic bold 222px Georgia'
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  g.fillStyle = '#fff1c8'
  g.fillText('Coffee.Cup',775,153,1280)
  for (const x of [112,1438]) {
    g.save()
    g.translate(x,150)
    g.rotate(0.55)
    g.fillStyle = '#e5ad64'
    g.beginPath()
    g.ellipse(0,0,34,54,0,0,Math.PI*2)
    g.fill()
    g.strokeStyle = '#103c34'
    g.beginPath()
    g.moveTo(0,-56)
    g.bezierCurveTo(-31,0,25,5,0,56)
    g.stroke()
    g.restore()
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const board = new T.Mesh(new T.PlaneGeometry(3.1,0.60), new T.MeshBasicMaterial({map}))
  board.position.set(0,2.71,0.158)
  return board
}

async function kiosk() {
  const loader = new GLTFLoader()
  const [front, insideRoom, bake] = await Promise.all([
    loader.loadAsync(outside),loader.loadAsync(inside),new T.TextureLoader().loadAsync(daylight),
  ])
  bake.colorSpace = T.SRGBColorSpace
  bake.flipY = false
  bake.channel = 1
  bake.generateMipmaps = false
  bake.minFilter = bake.magFilter = T.LinearFilter
  const group = new T.Group()
  group.add(front.scene,insideRoom.scene)
  group.traverse((obj) => {
    if (!obj.isMesh) return
    const {color,name} = obj.material
    const opt = {color, vertexColors: !!obj.geometry.attributes.color, side: T.DoubleSide}
    obj.material.dispose()
    obj.material = name === 'lamp' ? new T.MeshBasicMaterial(opt) :
      name === 'glass' ? new T.MeshPhongMaterial({...opt, transparent:true, opacity:0.14, depthWrite:false}) :
      obj.name.startsWith('room_') ? new T.MeshBasicMaterial({...opt,lightMap:bake,lightMapIntensity:Math.PI*1.45}) :
      new T.MeshPhongMaterial({...opt,shininess:name === 'steel' ? 70 : 10})
    obj.castShadow = name !== 'glass'
    obj.receiveShadow = true
  })
  group.add(sign())
  const chalk = new T.MeshLambertMaterial({color:0xf8f5ec, side:T.DoubleSide})
  function style(styled) {
    group.traverse((m) => {
      if (!m.isMesh) return
      m.userData.color ??= m.material
      m.material = styled ? m.userData.color : chalk
    })
  }
  return { group, style }
}

export function visit(canvas, setView, setWhite) {
  const renderer = new T.WebGLRenderer({canvas, antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new T.Scene()
  scene.background = new T.Color(0xf7e2cb)
  scene.fog = new T.Fog(0xe9dac8,32,125)
  const camera = new T.PerspectiveCamera(59,1,0.035,220)
  const sun = new T.DirectionalLight(0xffd99d,2.6)
  sun.position.set(-10,16,11)
  sun.castShadow = true
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:50})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.normalBias = .018
  scene.add(sun,new T.HemisphereLight(0xe5f2ff,0xffc78b,2))
  const lane = street(scene)
  const service = counter()
  const p = camera.position
  p.set(plan.arrival[0],1.55,plan.arrival[1])
  let yaw = 0, pitch = .036, mode = 'loading', item, previous, hut, closed = false
  let path, destination, styled = true, bites = 0, elapsed = 0, delivery = 0, tasting = 0
  let drag, last, frame, stage = 0
  const keys = new Set()
  const stick = [0,0]
  const signal = new AbortController()
  const on = (obj,event,fn)=>obj.addEventListener(event,fn,{signal:signal.signal})
  const resize = () => {
    camera.aspect = innerWidth / innerHeight
    camera.fov = camera.aspect < 0.7 ? 72 : 59
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth,innerHeight,false)
  }
  on(window,'resize',resize)
  resize()
  try { previous = plan.items.find((i)=>i.id===localStorage.getItem(storage))?.name } catch {}
  function show(next) {
    mode = next
    stage = elapsed
    setView({mode,item,bites,previous})
  }
  kiosk().then((model)=>{
    if (closed) return
    hut = model
    model.style(styled)
    scene.add(hut.group,service.group)
    renderer.shadowMap.needsUpdate = true
    show('street')
  }).catch((error)=>{ console.error(error); show('error') })

  function go() {
    if (mode !== 'street') return
    path = route(p.x,p.z)
    destination = 'counter'
    show('walking')
  }
  function leave() {
    if (!['counter','eat','done'].includes(mode)) return
    item = null
    delivery = tasting = bites = 0
    path = [[.32,3.5],plan.arrival]
    destination = 'street'
    show('walking')
  }
  function choose(id) {
    if (mode !== 'counter') return
    item = plan.items.find(i=>i.id===id)
    if (!item) return
    previous = item.name
    try { localStorage.setItem(storage,item.id) } catch {}
    delivery = bites = tasting = 0
    show('tray')
  }
  function again() {
    if (mode !== 'done') return
    item = null
    delivery = bites = 0
    show('counter')
  }
  function taste() { if (mode==='eat') show('tasting') }
  function toggle() {
    styled = !styled
    setWhite(!styled)
    hut?.style(styled)
    lane.style(styled)
  }
  const main = () => {
    if (mode==='street') go()
    else if (mode==='counter') choose('bagel')
    else if (mode==='eat') taste()
    else if (mode==='done') again()
  }
  on(window,'keydown',e=>{
    const key = e.key.toLowerCase()
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    keys.add(key)
    if (key==='e') main()
    if (key==='1') choose('bagel')
    if (key==='2') choose('scone')
    if (key==='b') toggle()
    if (key==='escape') {
      if (mode==='walking') show('street')
      else leave()
    }
  })
  on(window,'keyup',e=>keys.delete(e.key.toLowerCase()))
  on(canvas,'pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId)
    drag = [e.clientX,e.clientY]
  })
  on(canvas,'pointermove',e=>{
    if (!drag) return
    yaw -= (e.clientX-drag[0])*.004
    pitch = clamp(pitch-(e.clientY-drag[1])*.004,-1.25,1.15)
    drag = [e.clientX,e.clientY]
  })
  on(canvas,'lostpointercapture',()=>drag=null)
  const pad = document.querySelector('.pad')
  const knob = pad.firstElementChild
  const push = (e) => {
    const box = pad.getBoundingClientRect()
    const x=e.clientX-box.left-box.width/2, y=e.clientY-box.top-box.height/2
    const scale = Math.max(32,Math.hypot(x,y))
    stick[0]=x/scale
    stick[1]=y/scale
    knob.style.transform='translate('+stick[0]*27+'px,'+stick[1]*27+'px)'
  }
  const stop = () => { stick.fill(0); knob.style.transform = '' }
  on(pad,'pointerdown',e=>{pad.setPointerCapture(e.pointerId);push(e)})
  on(pad,'pointermove',e=>{if(pad.hasPointerCapture(e.pointerId)) push(e)})
  on(pad,'lostpointercapture',stop)
  on(window,'blur',()=>{keys.clear();drag=null;stop()})
  function move(dt) {
    const k = key=>Number(keys.has(key))
    yaw += (k('arrowleft')-k('arrowright'))*dt*1.78
    const u = k('d')-k('a')+stick[0], v = k('s')-k('w')+k('arrowdown')-k('arrowup')+stick[1]
    if (mode==='walking' && (u || v)) show('street')
    if (mode==='walking') {
      const [X,Z] = path[0]
      const dist = Math.hypot(X-p.x,Z-p.z)
      const t = dist ? Math.min(1,dt*2.9/dist) : 1
      const x = p.x + (X-p.x)*t, z = p.z + (Z-p.z)*t
      if (!walkable(x,z) || lane.blocked(x,z)) return show('street')
      p.x=x
      p.z=z
      const gaze = -Math.atan2(0.28-p.x,Math.max(.35,p.z))
      yaw += wrap(gaze-yaw)*(1-Math.exp(-dt*5))
      pitch += ((destination==='counter' ? -0.18 : .036)-pitch)*(1-Math.exp(-dt*6))
      if (t===1) path.shift()
      if (!path.length) show(destination)
    } else if (mode==='street' && (u || v)) {
      const f = dt*(k('shift')?4:1.9)/Math.max(1,Math.hypot(u,v))
      const x=p.x+f*(u*Math.cos(yaw)+v*Math.sin(yaw))
      const z=p.z+f*(-u*Math.sin(yaw)+v*Math.cos(yaw))
      if (walkable(x,p.z) && !lane.blocked(x,p.z)) p.x=x
      if (walkable(p.x,z) && !lane.blocked(p.x,z)) p.z=z
    }
    if (mode==='tray' || mode==='tasting') {
      yaw += wrap(-yaw)*(1-Math.exp(-dt*6))
      pitch += (-.42-pitch)*(1-Math.exp(-dt*4))
    }
  }
  function step(now) {
    const dt = Math.min(0.08,(now-(last??now))/1000)
    last=now
    elapsed+=dt
    move(dt)
    const t=elapsed-stage
    if (mode==='tray') {
      delivery = ease(clamp(t/1.4,0,1))
      if (delivery===1) show('eat')
    } else if (mode==='tasting') {
      tasting=Math.sin(Math.PI*clamp(t/1.18,0,1))
      if (t>=1.18) {
        tasting=0
        bites++
        show(bites===2?'done':'eat')
      }
    }
    const close = mode === 'tray' || mode === 'eat' || mode === 'tasting'
    const zoom = close ? 1 + (camera.aspect < 0.8 ? .48 : 1.22) * delivery : 1
    if (Math.abs(camera.zoom - zoom) > .001) {
      camera.zoom += (zoom-camera.zoom)*(1-Math.exp(-dt*8))
      camera.updateProjectionMatrix()
    }
    service.update(elapsed,item?.id??null,delivery,bites,tasting,styled)
    camera.rotation.set(pitch,yaw,0,'YXZ')
    renderer.render(scene,camera)
    frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
  return { go, leave, choose, taste, again, toggle, dispose(){
    closed = true
    cancelAnimationFrame(frame)
    signal.abort()
    scene.traverse(o=>{
      o.geometry?.dispose()
      for (const m of [o.material,o.userData.color]) {
        m?.map?.dispose()
        m?.lightMap?.dispose()
        m?.dispose?.()
      }
    })
    sun.shadow.dispose()
    renderer.dispose()
  }}
}
