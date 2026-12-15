import * as T from 'three'
import { loadPart, release } from '../../model.js'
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
function sign(root,lines,x,y,z,width,height,angle=0,fg='#ede8db',bg='#28333a') {
  const canvas=document.createElement('canvas')
  canvas.width=width>4?2048:512
  canvas.height=Math.round(canvas.width*height/width)
  const g=canvas.getContext('2d')
  g.fillStyle=bg
  g.fillRect(0,0,canvas.width,canvas.height)
  if (lines[0]==='SYMPOSIUM' || lines[0]==='Carnation') {
    const r=lines[0]==='SYMPOSIUM'?149:215
    const x=canvas.width/2,y=canvas.height/2
    g.fillStyle=lines[0]==='SYMPOSIUM'?'#242825':'#812328'
    g.beginPath()
    g.arc(x,y,r,0,Math.PI*2)
    g.fill()
    g.strokeStyle='#faf1e0'
    g.lineWidth=7
    g.beginPath()
    g.arc(x,y,r-16,0,Math.PI*2)
    g.stroke()
  }
  g.fillStyle=fg
  g.textBaseline='middle'
  g.textAlign='center'
  const row=canvas.height/lines.length
  g.font='bold '+Math.round(row*.67)+'px '+(width>4?'Georgia':'sans-serif')
  lines.forEach((text,i)=>{
    const logo=lines[0]==='SYMPOSIUM', feed=lines[0]==='Carnation'
    if (logo) {
      g.fillStyle=i===1?'#fff7e9':'#242825'
      g.font=i===1?'italic 214px Georgia':'bold 63px sans-serif'
    }
    if (feed) {
      g.fillStyle='#fff8e8'
      g.font=i===1?'bold 26px sans-serif':i===2?'bold 84px sans-serif':'bold 64px Georgia'
    }
    const y=(i+.53)*row
    g.fillText(text,canvas.width/2,feed ? .5*canvas.height+(i-1)*82 : y,feed?303:canvas.width*.935)
  })
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const panel=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}))
  panel.position.set(x,y,z)
  panel.rotation.y=angle
  root.add(panel)
}
function insideSigns(root) {
  sign(root,['M A N N A   P R O','CORPORATION'],5.03,3.95,-3.25,1.66,1.324,-Math.PI/2,'#893e35','#f1eee6')
  sign(root,['Carnation','MILLING DIVISION','FEED'],-4.758,3.933,-3.263,1.55,1.432,Math.PI/2,'#fff6df','#efe8d6')
  sign(root,['Mobile','Order','Pick Up'],.406,1.187,-6.118,.266,.346,-Math.PI/2,'#fff5dd','#a43227')
  sign(root,['PROVISIONS'],4.17,3.345,-7.194,1.252,.162)
  sign(root,['EXTRAS'],4.17,2.551,-7.194,1.252,.162)
}
function outsideSigns(root) {
  sign(root,['S Y M P O S I U M   C O F F E E'],0,3.49,1.805,7.728,.589,0,'#353432','#f4f2e8')
  sign(root,['12345'],-.614,1.676,.151,.389,.157)
  for (const side of [-1,1]) {
    sign(root,['SYMPOSIUM','S','COFFEE'],-5.088+.034*side,1.856,.658,.781,.828,side*Math.PI/2,'#252827','#faf7ed')
  }
}

export function visit(canvas,signalStage) {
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
  const keys=new Set(), events=new AbortController()
  const on=(obj,event,fn)=>obj.addEventListener(event,fn,{signal:events.signal})
  let yaw=0, pitch=.19, stage='loading', time=0, since=0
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
        insideSigns(cafe)
        staff=new T.Group()
        animate=service(staff)
        scene.add(staff)
      } else {
        skin=model
        outsideSigns(skin)
        skin.traverse(o=>{
          if (!o.isMesh || o.material.transparent) return
          o.castShadow=o.receiveShadow=true
        })
        renderer.shadowMap.needsUpdate=true
      }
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
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth,innerHeight,false)
  }
  resize()
  on(window,'resize',resize)
  const seated=()=>['seat','sip','done'].includes(stage)
  function go(goal) {
    keys.clear()
    path=route(p.x,p.z,goal)
    if (!path.length) { path=null; show(nearby()); return }
    destination=goal
    show(goal==='seat'?'carry':goal==='counter'?'walk':goal==='pickup'?'pickup':'leave')
  }
  function leave() {
    if (seated()) go('stand')
    else if (stage==='carry') {
      if (path?.length===1) go('stand')
      else go('leave')
    } else if (['inside','counter','ready','pour','pickup'].includes(stage)) go('leave')
    else if (stage==='walk') { path=null; show(nearby()) }
  }
  function act() {
    if (stage==='error') return location.reload()
    if (stage==='explore') {
      p.set(plan.arrival[0],1.62,plan.arrival[1])
      yaw=0
      pitch=.19
      show(cafe?nearby():'loading')
    } else if (['outside','back','inside'].includes(stage)) {
      if (cafe) go('counter')
      else show('loading')
    } else if (stage==='counter') go('pickup')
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
  })
  on(window,'keyup',e=>keys.delete(e.key.toLowerCase()))
  lookAndMove(canvas,on,keys,(dx,dy)=>{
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
    const u=k('d')-k('a'), v=k('s')-k('w')+k('arrowdown')-k('arrowup')
    const turn=k('arrowleft')-k('arrowright')
    if (turn) { yaw+=turn*dt*1.65; gazeUntil=0 }
    const f=1-Math.exp(-dt*5.6)
    if ((u||v) && (stage==='walk' || stage==='counter')) { path=null; show(nearby()) }
    if (path) {
      const [X,Z]=path[0]
      const dx=X-p.x,dz=Z-p.z, length=Math.hypot(dx,dz)
      const sitting=(destination==='seat' && path.length===1) || (destination==='stand' && path[0]===plan.chair)
      const t=length?Math.min(1,dt*(sitting ? .86 : 1.93)/length):1
      const x=p.x+dx*t,z=p.z+dz*t
      if (!sitting && !free(x,z)) { path=null; show(nearby()); return }
      if (stage==='walk' && p.z>-.48) look(plan.door[0],1.78,-4.56,f)
      else if (stage==='walk' && path.length===1) look(2.61,1.47,-4.96,f)
      else if (stage==='pickup' && path.length===1) look(.811,1.42,-6.562,f)
      else if (destination==='seat' && sitting) look(...plan.windowCup,f)
      else if (length>.1) {
        const [u,v]=path[1]??[X,Z]
        const reach=path[1]?clamp((1.13-length)/Math.hypot(u-X,v-Z),0,1):0
        look(X+(u-X)*reach,1.57,Z+(v-Z)*reach,f)
      }
      p.x=x
      p.z=z
      if (t===1) path.shift()
      if (!path.length) {
        path=null
        show(destination==='counter'?'counter':destination==='pickup'?'pour':destination==='seat'?'seat':nearby())
      }
    } else if (['inside','outside','back','explore'].includes(stage)) {
      const speed=dt*(k('shift')?3.9:1.96)/Math.max(1,Math.hypot(u,v))
      const x=p.x+speed*(u*Math.cos(yaw)+v*Math.sin(yaw))
      const z=p.z+speed*(-u*Math.sin(yaw)+v*Math.cos(yaw))
      if (free(x,p.z)) p.x=x
      if (free(p.x,z)) p.z=z
      show(nearby())
    } else if (time<gazeUntil || stage==='pour' || stage==='sip') {
      if (stage==='counter') look(2.84,1.554,-5.699,f)
      if (stage==='pour') look(.811,1.31,-6.55,f)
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
    const phase=['pickup','pour','ready','carry','seat','sip','done'].includes(stage)?stage:'idle'
    camera.rotation.set(pitch,yaw,0,'YXZ')
    animate?.(time,phase,progress,camera)
    renderer.render(scene,camera)
    frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
  return {act,leave,dispose(){
    disposed=true
    events.abort()
    cancelAnimationFrame(frame)
    release(scene)
    sun.shadow.dispose()
    renderer.dispose()
  }}
}
