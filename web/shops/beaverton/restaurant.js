import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { buildingByID } from '../../city/blocks.js'

const loader = new GLTFLoader()
const clamp = (t) => Math.max(0, Math.min(1, t))

export function floorPlan(plan) {
  const angle = Math.atan2(plan.front[1], plan.front[0])
  const c = Math.cos(angle), s = Math.sin(angle)
  const [ox, oz] = plan.origin
  const world = (x,d) => [ox + x*c + d*s, oz + x*s - d*c]
  const local = (x,z) => [(x-ox)*c + (z-oz)*s, (x-ox)*s - (z-oz)*c]
  const walkable = (x,d) => d > -0.56 && d < plan.depth &&
    Math.abs(x) < (d < 1.25 ? plan.door : plan.aisle)
  return {angle, world, local, walkable, start: () => [...world(0,-plan.distance),s,-c]}
}

function release(root) {
  const resources = new Set()
  root.traverse((o) => {
    if (o.isInstancedMesh) o.dispose()
    if (!o.geometry) return
    resources.add(o.geometry)
    for (const m of [o.material,o.userData.styled]) {
      if (!m) continue
      resources.add(m)
      if (m.map) resources.add(m.map)
      if (m.lightMap) resources.add(m.lightMap)
    }
  })
  resources.forEach(r=>r.dispose())
  root.removeFromParent()
}

async function loadPart(file, atlas) {
  const [gltf,bake] = await Promise.all([loader.loadAsync(file),atlas && new T.TextureLoader().loadAsync(atlas)])
  if (bake) {
    bake.colorSpace = T.SRGBColorSpace
    bake.channel = 1
    bake.flipY = false
    bake.generateMipmaps = false
    bake.minFilter = bake.magFilter = T.LinearFilter
  }
  gltf.scene.traverse((mesh) => {
    if (!mesh.isMesh) return
    const { name, color } = mesh.material
    const opts = { color, vertexColors:!!mesh.geometry.attributes.color, side:T.DoubleSide }
    mesh.material.dispose()
    mesh.material = name === 'glass'
      ? new T.MeshPhongMaterial({...opts, transparent:true, opacity:0.13, depthWrite:false, shininess:92})
      : name === 'lamp' ? new T.MeshBasicMaterial(opts)
        : mesh.name.startsWith('room_')
          ? new T.MeshBasicMaterial({...opts, lightMap:bake, lightMapIntensity:Math.PI*1.45})
          : new T.MeshPhongMaterial({...opts, shininess:name==='steel'?65:12})
  })
  return gltf.scene
}

function style(root, styled, chalk) {
  if (root.userData.look === styled) return
  root.userData.look = styled
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return
    o.userData.styled ??= o.material
    o.material = styled ? o.userData.styled : chalk
  })
}

// Both restaurants have a central aisle. Guided stops follow the same limits
// as free walking, with the street collision layer retained outside.
export function restaurant(plan, files, decorateFront, decorateRoom) {
  const { world, local, angle, start, walkable } = floorPlan(plan)
  const base = buildingByID.get(plan.building).base + plan.floor
  return (scene, eye, keys, refresh, street) => {
    const shell = scene.children.filter(m=>m.userData.shop===plan.slug)
    const pos = eye.position
    const here = () => local(pos.x,pos.z)
    const chalk = new T.MeshLambertMaterial({color:0xf6f2eb,side:T.DoubleSide})
    const bar = document.getElementById(plan.slug)
    const note = bar.querySelector('span')
    const [main, leave] = bar.querySelectorAll('button')
    let facade, room, animate, loading, failed, near, stop, look, path
    let time = 0, frame = 0, lookUntil = 0
    async function load(indoor) {
      if (loading || failed) return
      loading = true
      try {
        const model = await loadPart(indoor ? files.inside : files.outside, indoor && files.bake)
        if (!near || (indoor && !facade)) return release(model)
        if (indoor) {
          room = model
          animate = decorateRoom(room)
          facade.add(room)
        } else {
          facade = model
          facade.position.set(plan.origin[0],base,plan.origin[1])
          facade.rotation.y = -angle
          decorateFront(facade)
          scene.add(facade)
        }
      } catch (e) {
        failed = true
        console.error(plan.slug,e)
      } finally {
        loading = false
        refresh()
      }
    }
    function interrupt() { path = look = null }
    function reset() {
      interrupt()
      near = failed = false
      bar.hidden = true
      bar.classList.remove('dining')
      if (facade) facade.visible = false
      for (const m of shell) m.visible = true
    }
    function go(index) {
      const [x,d] = here()
      stop = index
      const target = index < 0 ? [0,-plan.distance] : plan.stops[index].point
      path = []
      if (d <= 0 && Math.abs(x)>0.4) {
        // Cross outside the colonnade before approaching the doorway.
        path.push([x,-plan.distance],[0,-plan.distance])
      }
      if (d > 1.25 && Math.abs(x) > .05) path.push([0,d])
      if (index < 0) path.push([0,.85])
      else if (target[1] > 1.25) path.push([0,target[1]])
      path.push(target)
      look = null
      keys.clear()
      refresh()
    }
    leave.onclick = () => go(-1)
    main.onclick = () => {
      if (failed) { failed = false; refresh(); return }
      if (path || !room) return
      if (here()[1] <= 0) go(0)
      else if (look && stop===plan.stops.length-1) go(-1)
      else go(look ? stop+1 : 1)
    }
    function prompt() {
      const [x,d] = here()
      const inside = d > 0 && walkable(x,d)
      const entrance = d<=0 && d>=-plan.distance-1.1 && Math.abs(x)<plan.door+1.3
      bar.hidden = !near || !(entrance || inside || path)
      if (bar.hidden) return
      bar.classList.toggle('dining',inside)
      const last = look && stop===plan.stops.length-1
      const text = failed ? '门店加载失败' : path ? '沿过道慢慢走' :
        inside ? plan.stops[look ? stop : 0].note : plan.greeting
      const action = failed ? '重试' : !room ? '加载中…' : path ? '走动中…' :
        !inside ? '进店' : last ? '出店' : plan.stops[look ? stop+1 : 1].action
      if (note.textContent!==text) note.textContent=text
      if (main.textContent!==action) main.textContent=action
      main.disabled = !failed && (!room || !!path)
      leave.hidden = !inside || !!path || !!last
    }
    const accessible = (x,z) => !!room && near && walkable(...local(x,z))
    return {
      start, reset, interrupt, accessible,
      rail: () => false,
      modal: false,
      act() { if (bar.hidden) return false; main.click(); return true },
      escape() {
        if (path) { interrupt(); refresh(); return true }
        if (here()[1]>0 && accessible(pos.x,pos.z)) { go(-1); return true }
        return false
      },
      height() {
        if (!accessible(pos.x,pos.z)) return
        return base + 1.65 - .04*clamp(-here()[1]*2)
      },
      tick(dt,yaw,pitch,manual) {
        const [x,d] = here(), r=Math.hypot(x,d)
        near = r<74
        time+=dt
        if (!near) {
          if (facade && r>96) { release(facade); facade=room=animate=null }
          return null
        }
        if (!facade) load(false)
        else if (!room && r<24) load(true)
        else if (room && r>32) { release(room); room=animate=null }
        if (manual) interrupt()
        if (r>20) return null
        let moved=0
        const locked = !!path
        if (path) {
          const [tx,td]=path[0]
          const length=Math.hypot(tx-x,td-d)
          const step=Math.min(length,dt*1.92)
          const k=length ? step/length : 1
          const [X,Z]=world(x+k*(tx-x),d+k*(td-d))
          if (accessible(X,Z) || street(X,Z)) {
            pos.x=X
            pos.z=Z
            moved=step
            if (step===length) path.shift()
          } else interrupt()
          if (path && !path.length) {
            path=null
            if (stop>=0) {
              look=plan.stops[stop]
              lookUntil=time+0.84
              try { localStorage.setItem('beaverton.'+plan.slug,String(stop)) } catch {}
            }
          }
        }
        if (locked || (look && time<lookUntil)) {
          const [a,b,height] = look ? look.view : stop<0 ? [0,-50,1.6] : [0,20,1.6]
          const target=-angle-Math.atan2(a-x,b-d)
          const f=1-Math.exp(-dt*5.3)
          yaw+=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw))*f
          pitch+=(Math.atan2(height-1.65,Math.hypot(a-x,b-d))-pitch)*f
        }
        const dirty = locked || time>=frame
        if (dirty) frame=time+1/30
        return {dirty,moved,locked,yaw,pitch}
      },
      update(styled) {
        for (const m of shell) m.visible=!facade || !near
        if (facade) {
          facade.visible = near
          if (near) style(facade,styled,chalk)
        }
        if (room && near) { style(room,styled,chalk); animate?.(time,styled,!!look,stop) }
        prompt()
      },
    }
  }
}
