import * as T from 'three'
import { loadPart, release, style } from '../../model.js'
import { lookAndMove } from '../../controls.js'
import { street } from '../../../tigard/street.js'
import { plan, walkable, interior, byDoor, route } from './layout.js'
import { service } from './service.js'
import front from '../../../../assets/shops/tigard/symposium-coffee-main-street/exterior.glb?url'
import room from '../../../../assets/shops/tigard/symposium-coffee-main-street/interior.glb?url'
import atlas from '../../../../assets/shops/tigard/symposium-coffee-main-street/lightmaps/daylight.png?url'

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))
const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t))
const storage='tigard.'+plan.slug
function lettering(root,text,x,y,z,width,height,main=false) {
  const canvas=document.createElement('canvas')
  canvas.width=main?2048:640
  canvas.height=main?324:82
  const g=canvas.getContext('2d')
  g.fillStyle=main?'#194941':'#26342f'
  g.fillRect(0,0,canvas.width,canvas.height)
  g.fillStyle='#fff0cb'
  g.textBaseline='middle'
  g.textAlign='center'
  if (main) {
    g.strokeStyle='#d1bd91'
    g.lineWidth=5
    g.strokeRect(16,16,2016,292)
    g.font='bold 216px Georgia'
    g.fillText(text,752,173,1360)
    g.font='italic 120px Georgia'
    g.fillText('coffeehouse',1730,200,490)
  } else {
    g.font='bold 63px Georgia'
    g.fillText(text,320,46,600)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const sign=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}))
  sign.position.set(x,y,z)
  root.add(sign)
}

export function visit(canvas,signalStage,setWhite) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  const scene=new T.Scene()
  scene.background=new T.Color(0xf5e5ce)
  scene.fog=new T.Fog(0xf6e2c9,34,124)
  const sun=new T.DirectionalLight(0xffdcab,2.14)
  sun.position.set(15,26,18)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.5,far:82})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.021
  scene.add(sun,new T.HemisphereLight(0xfffaff,0xffd9ae,2.05))
  const camera=new T.PerspectiveCamera(60,1,.035,225)
  const p=camera.position
  p.set(plan.arrival[0],1.62,plan.arrival[1])
  const town=street(scene)
  const chalk=new T.MeshLambertMaterial({color:0xf7f2e9,side:T.DoubleSide})
  const keys=new Set(), stick=[0,0], events=new AbortController()
  const on=(obj,event,fn)=>obj.addEventListener(event,fn,{signal:events.signal})
  let yaw=0, pitch=.19, styled=true, stage='loading', time=0, since=0
  let skin, cafe, staff, animate, loading=false, disposed=false, path, destination, last, frame
  let returned=false, gazeUntil=0
  try { returned=localStorage.getItem(storage)==='visited' } catch {}
  function show(next) {
    if (next===stage) return
    since=time
    stage=next
    signalStage(stage)
    gazeUntil=time+1.04
    if (next==='done') {
      returned=true
      try { localStorage.setItem(storage,'visited') } catch {}
    }
  }
  function nearby() {
    if (interior(p.x,p.z)) return 'inside'
    if (!byDoor(p.x,p.z)) return 'explore'
    return returned?'back':'outside'
  }
  async function load(indoor) {
    if (disposed || loading || stage==='error') return
    loading=true
    try {
      const model=await loadPart(indoor?room:front,indoor?atlas:null)
      if (disposed) return release(model)
      if (indoor) {
        cafe=model
        for (const [i,text] of ['PROVISIONS','EXTRAS','COFFEE'].entries())
          lettering(cafe,text,(i-1)*1.64,2.92,-7.35,1.3,.165)
        staff=new T.Group()
        animate=service(staff)
        scene.add(staff)
      } else {
        skin=model
        lettering(skin,'SYMPOSIUM',0,3.31,.285,6.08,.96,true)
        skin.traverse(o=>{
          if (!o.isMesh || o.material.transparent) return
          o.castShadow=o.receiveShadow=true
        })
        renderer.shadowMap.needsUpdate=true
      }
      style(model,styled,chalk)
      scene.add(model)
      if (cafe && stage==='loading') show(nearby())
    } catch(error) {
      if (!disposed) { console.error(error); show('error') }
    } finally {
      loading=false
    }
  }
  function resize() {
    camera.aspect=innerWidth/innerHeight
    camera.fov=camera.aspect<.7?74:60
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth,innerHeight,false)
  }
  resize()
  on(window,'resize',resize)
  function toggle() {
    styled=!styled
    setWhite(!styled)
    town.style(styled)
    if (skin) style(skin,styled,chalk)
    if (cafe) style(cafe,styled,chalk)
  }
  const seated=()=>['seat','sip','done'].includes(stage)
  function go(goal) {
    keys.clear()
    path=route(p.x,p.z,goal)
    destination=goal
    show(goal==='seat'?'carry':goal==='counter'?'walk':'leave')
  }
  function leave() {
    if (seated()) go('stand')
    else if (stage==='carry') {
      if (p.z>plan.chair[1]+.01) go('stand')
      else go('leave')
    } else if (['inside','counter','ready','pour'].includes(stage)) go('leave')
    else if (stage==='walk') { path=null; show(nearby()) }
  }
  function act() {
    if (stage==='error') return location.reload()
    if (stage==='explore') {
      p.set(0,1.62,plan.arrival[1])
      yaw=0
      pitch=.19
      show(cafe?nearby():'loading')
    } else if (['outside','back','inside'].includes(stage)) {
      if (cafe) go('counter')
      else show('loading')
    } else if (stage==='counter') show('pour')
    else if (stage==='ready') go('seat')
    else if (stage==='seat') show('sip')
    else if (stage==='done') leave()
  }
  on(window,'keydown',e=>{
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    const k=e.key.toLowerCase()
    keys.add(k)
    if (k==='e') act()
    if (k==='escape') leave()
    if (k==='b') toggle()
  })
  on(window,'keyup',e=>keys.delete(e.key.toLowerCase()))
  lookAndMove(canvas,on,keys,stick,(dx,dy)=>{
    gazeUntil=0
    yaw+=dx
    pitch=clamp(pitch+dy,-1.24,1.22)
  })
  const free=(x,z)=>walkable(x,z,!!cafe) && !town.blocked(x,z)
  function look(x,y,z,f) {
    const dx=x-p.x, dz=z-p.z
    yaw+=wrap(Math.atan2(-dx,-dz)-yaw)*f
    pitch+=(Math.atan2(y-p.y,Math.hypot(dx,dz))-pitch)*f
  }
  function move(dt) {
    const k=key=>Number(keys.has(key))
    const u=k('d')-k('a')+stick[0], v=k('s')-k('w')+k('arrowdown')-k('arrowup')+stick[1]
    const turn=k('arrowleft')-k('arrowright')
    if (turn) { yaw+=turn*dt*1.65; gazeUntil=0 }
    const f=1-Math.exp(-dt*5.6)
    if ((u||v) && (stage==='walk' || stage==='counter')) { path=null; show(nearby()) }
    if (path) {
      const [X,Z]=path[0]
      const dx=X-p.x,dz=Z-p.z, length=Math.hypot(dx,dz)
      const sitting=(destination==='seat' && path.length===1) || (destination==='stand' && path.length===4)
      const t=length?Math.min(1,dt*(sitting ? .86 : 1.93)/length):1
      const x=p.x+dx*t,z=p.z+dz*t
      if (!sitting && !free(x,z)) { path=null; show(nearby()); return }
      if (stage==='walk') look(0,1.53,-6.38,f)
      else if (stage==='leave') look(0,1.66,10,f)
      else if (sitting) look(2.51,1.14,0,f)
      else if (length>.33) look(X,1.49,Z,f)
      p.x=x
      p.z=z
      if (t===1) path.shift()
      if (!path.length) {
        path=null
        show(destination==='counter'?'counter':destination==='seat'?'seat':nearby())
      }
    } else if (['inside','outside','back','explore'].includes(stage)) {
      const speed=dt*(k('shift')?3.9:1.96)/Math.max(1,Math.hypot(u,v))
      const x=p.x+speed*(u*Math.cos(yaw)+v*Math.sin(yaw))
      const z=p.z+speed*(-u*Math.sin(yaw)+v*Math.cos(yaw))
      if (free(x,p.z)) p.x=x
      if (free(p.x,z)) p.z=z
      show(nearby())
    } else if (time<gazeUntil || stage==='pour' || stage==='sip') {
      if (stage==='counter') look(0,1.46,-6.38,f)
      if (stage==='pour') look(0,1.31,-5.8,f)
      if (stage==='ready') look(...plan.counterCup,f)
      if (seated()) look(...plan.windowCup,f)
    }
    const sittingDown=stage==='carry' && path?.length===1
    p.y+=((seated() || sittingDown?1.19:1.62)-p.y)*f
    const zoom=stage==='pour'?1.22:stage==='ready'?1.66:1
    if (Math.abs(camera.zoom-zoom)>.001) {
      camera.zoom+=(zoom-camera.zoom)*f
      camera.updateProjectionMatrix()
    }
  }
  function step(now) {
    const dt=clamp((now-(last??now))/1000,0,.08)
    last=now
    time+=dt
    const radius=Math.hypot(p.x,p.z)
    if (!skin) load(false)
    else if (!cafe && radius<22) load(true)
    else if (cafe && radius>30) {
      release(cafe)
      release(staff)
      cafe=staff=animate=null
    }
    move(dt)
    let progress=0
    if (stage==='pour' || stage==='sip') {
      progress=clamp((time-since)/(stage==='pour'?2.8:2),0,1)
      if (progress===1) show(stage==='pour'?'ready':'done')
    }
    const phase=['pour','ready','carry','seat','sip','done'].includes(stage)?stage:'idle'
    animate?.(time,styled,phase,progress)
    camera.rotation.set(pitch,yaw,0,'YXZ')
    renderer.render(scene,camera)
    frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
  return {act,leave,toggle,dispose(){
    disposed=true
    events.abort()
    cancelAnimationFrame(frame)
    release(scene)
    chalk.dispose()
    sun.shadow.dispose()
    renderer.dispose()
  }}
}
