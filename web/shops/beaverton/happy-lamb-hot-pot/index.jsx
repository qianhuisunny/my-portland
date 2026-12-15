import React from 'react'
import { seatedGuests } from './guests.js'
import * as T from 'three'
import { restaurant } from '../restaurant.js'
import { RestaurantService } from '../RestaurantService.jsx'
import plan from '../../../../assets/shops/beaverton/happy-lamb-hot-pot/interactions.json'
import outside from '../../../../assets/shops/beaverton/happy-lamb-hot-pot/exterior.glb?url'
import inside from '../../../../assets/shops/beaverton/happy-lamb-hot-pot/interior.glb?url'
import bake from '../../../../assets/shops/beaverton/happy-lamb-hot-pot/lightmaps/daylight.png?url'

function canvas(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  draw(g)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

function label(group, map, x, d, y, w, h, rotation = 0) {
  const sign = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map, alphaTest: .35}))
  sign.position.set(x, y, -d)
  sign.rotation.y = rotation
  group.add(sign)
}

function emblem(g, x, y, scale) {
  g.save()
  g.translate(x, y)
  g.scale(scale, scale)
  g.lineJoin = 'round'
  const sheep = new Path2D('M26 31 Q20 34 15 29 Q8 30 5 25 L14 19 Q14 11 23 12 L30 15 L39 11 L36 18 Q43 21 46 28 Q79 24 85 35 L92 36 L86 44 L82 55 L84 77 L78 77 L73 58 L68 59 L67 79 L61 79 L59 58 L45 58 L43 78 L36 78 L35 58 L29 54 L25 77 L18 77 L23 46 Z')
  g.strokeStyle = '#29262a'
  g.lineWidth = 4
  g.stroke(sheep)
  g.fillStyle = '#fffdfa'
  g.fill(sheep)
  g.lineWidth = 2.4
  g.stroke(new Path2D('M57 34 L55 50 M65 33 L67 50 M48 42 Q55 38 60 42 T77 41'))
  g.restore()
}

function roundLogo() {
  return canvas(512, 512, g => {
    g.fillStyle = '#62696b'
    g.beginPath()
    g.arc(256, 256, 252, 0, 2*Math.PI)
    g.fill()
    emblem(g, 103, 26, 3.22)
    g.font = 'bold 69px system-ui'
    g.fillStyle = '#fffce9'
    g.fillText('快乐小羊', 256, 339)
    g.font = '35px Georgia'
    g.fillText('Happy Lamb Hot Pot', 256, 406)
  })
}

function front(group) {
  // Dark returns under white channel letters sit above the canopy.
  const map = canvas(2048, 244, g => {
    emblem(g, 12, 18, 2.31)
    g.textAlign = 'left'
    g.lineJoin = 'round'
    g.fillStyle = '#fffdf6'
    g.strokeStyle = '#2e2a2c'
    for (const [text, font, x, w] of [
      ['快乐小羊', 'bold 153px system-ui', 241, 595],
      ['Happy Lamb Hot Pot', 'bold 144px Georgia', 869, 1147],
    ]) {
      g.font = font
      g.lineWidth = 19
      g.strokeText(text, x+7, 133, w)
      g.lineWidth = 13
      g.strokeText(text, x, 124, w)
      g.fillText(text, x, 124, w)
    }
  })
  label(group, map, .41, -2.48, 4.79, 9.94, 1.18)
  const neon = canvas(384, 192, g => {
    g.fillStyle = '#262033'
    g.strokeStyle = '#827cee'
    g.lineWidth = 7
    g.beginPath()
    g.ellipse(192, 96, 177, 82, 0, 0, 2*Math.PI)
    g.fill()
    g.stroke()
    g.shadowBlur = 11
    g.shadowColor = '#ff362f'
    g.strokeStyle = '#ff695e'
    g.lineWidth = 3
    g.font = '96px sans-serif'
    g.strokeText('OPEN', 192, 102)
  })
  label(group, neon, 1.48, .059, 1.76, .63, .32)
  label(group, roundLogo(), 6.98, .064, 1.53, .87, .87)
}

// UV0 is measured in metres. Keep the repeat independent of the UV1 bake.
function finishes(group) {
  let seed = 3861
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296)
  function paint(name, metres, draw) {
    const mesh = group.getObjectByName(name)
    const map = canvas(512, 512, draw)
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.repeat.setScalar(1/metres)
    mesh.material.map = map
    mesh.material.needsUpdate = true
  }
  function planks(g, floor) {
    if (floor) { g.translate(512, 0); g.rotate(Math.PI/2) }
    g.fillStyle = '#807673'
    g.fillRect(0,0,512,512)
    for (let i=0; i<8; i++) {
      const y = i*64
      const length = floor ? 384 : 256
      for (let x=-(i%3)*64; x<512; x+=length) {
        const a = 76 + rand()*23
        g.fillStyle = 'hsl(27 3% '+a+'%)'
        g.fillRect(x+1, y+1, length-1, 63)
        for (let k=0; k<65; k++) {
          const left=x+rand()*(length-50)
          g.fillStyle = k%3 ? '#37292311' : '#fffafd30'
          g.fillRect(left, y+rand()*62, Math.min(length+x-left, 30+rand()*194), .5+rand()*1.5)
        }
        g.fillStyle = '#ffffff54'
        g.fillRect(x+1, y+1, length-2, 1.8)
      }
    }
  }
  paint('room_floor', 1.71, g=>planks(g,true))
  paint('room_wood', 1.49, g=>planks(g,false))
  paint('detail_stone', .49, g=>{
    g.fillStyle = '#cec9bf'
    g.fillRect(0, 0, 512, 512)
    for (let i=0; i<23000; i++) {
      g.fillStyle = ['#ffffff', '#4e4a47', '#938779', '#f0e3cb'][i%4]
      g.fillRect(rand()*512, rand()*512, rand()*4, rand()*6)
    }
  })
  paint('detail_seat', .43, g=>{
    g.fillStyle = '#fffffa'
    g.fillRect(0, 0, 512, 512)
    g.strokeStyle = '#dfd9c4'
    g.lineWidth = 13
    for(let i=0; i<4; i++) {
      const x=64+i*128
      for (const y of [64+i%2*128, 320+i%2*128]) {
        g.beginPath()
        g.arc(x,y,49,0,Math.PI*2)
        g.stroke()
        g.beginPath()
        g.arc(x,y,22,0,Math.PI*1.57)
        g.stroke()
      }
    }
  })
  paint('detail_steel', 1.37, g=>{
    const steel=g.createLinearGradient(0, 0, 472, 41)
    for (const [t,c] of [[0,'#bbb5ac'],[.12,'#8a8891'],[.29,'#fcfbf6'],[.39,'#b3afab'],
      [.56,'#84756e'],[.62,'#bab6b0'],[.8,'#fefbee'],[.9,'#958b8b'],[1,'#bbb5ac']]) {
      steel.addColorStop(t,c)
    }
    g.fillStyle=steel
    g.fillRect(0,0,512,512)
  })
  const poster = canvas(320,470,g=>{
    g.fillStyle='#292528'
    g.fillRect(0,0,320,470)
    g.strokeStyle='#d9ae73'
    g.lineWidth=4
    g.strokeRect(13,13,294,444)
    g.fillStyle='#ffecbb'
    g.font='bold 32px Georgia'
    g.fillText('Lamb Skewers',160,62)
    g.font='24px system-ui'
    g.fillText('羊 肉 串',160,104)
    g.translate(147,282)
    g.rotate(.59)
    for (const x of [-59,0,59]) {
      g.fillStyle='#e3cdb1'
      g.fillRect(x-3,-152,6,304)
      for(let i=-3;i<4;i++){
        g.fillStyle= i%2 ? '#f58d51' : '#b54521'
        g.fillRect(x-21,-19+i*31,43,30)
        g.fillStyle='#fbc66b'
        g.fillRect(x-20,-18+i*31,35,6)
      }
    }
  })
  for(const d of [3.6,7.72]) label(group, poster, 7.53, d, 1.88, .706, 1.035, -Math.PI/2)
  for(const x of [-5,5]) label(group, poster, x, 14.56, 1.92, .707, 1.036)
  const [x] = plan.layout.register
  label(group, roundLogo(), x, 4.32, 2.087, 1.064, 1.064)
  const exit = canvas(256, 105, g=>{
    g.fillStyle = '#242023'
    g.fillRect(0,0,256,105)
    g.fillStyle = '#ff6351'
    g.font = 'bold 84px system-ui'
    g.fillText('EXIT', 128, 53)
  })
  label(group, exit, plan.layout.secondaryExit, .11, 2.659, .406, .166, Math.PI)
}

function tables(group) {
  finishes(group)
  const steam = new T.Group()
  const tex = document.createElement('canvas')
  tex.width = tex.height = 64
  const ctx = tex.getContext('2d')
  const gradient = ctx.createRadialGradient(32,32,0,32,32,32)
  gradient.addColorStop(0,'#fffaf6cc')
  gradient.addColorStop(1,'#fffaf600')
  ctx.fillStyle = gradient
  ctx.fillRect(0,0,64,64)
  const material = new T.PointsMaterial({
    map:new T.CanvasTexture(tex),transparent:true,opacity:.33,depthWrite:false,size:.27,color:0xfff1dc,
  })
  const cloud = new T.BufferGeometry()
  const pots = plan.layout.simmering
  const guests = seatedGuests(group,pots.slice(1))
  const positions = new T.BufferAttribute(new Float32Array(pots.length*16*3),3)
  cloud.setAttribute('position',positions)
  const wisps = new T.Points(cloud,material)
  wisps.frustumCulled = false
  steam.add(wisps)
  group.add(steam)
  return (time,styled)=>{
    guests(time)
    steam.visible=styled
    if (!styled) return
    for (let i=0; i<positions.count; i++) {
      const [x,d]=pots[Math.floor(i/16)]
      const t=(time*.73+i*.618)%1
      positions.setXYZ(i,x+.17*Math.sin(i*74)+.065*Math.sin(t*5+i),.94+t*.65,-d+.13*Math.cos(i))
    }
    positions.needsUpdate=true
  }
}

export const happyLamb = {
  Service: () => <RestaurantService plan={plan} />,
  create: restaurant(plan,{outside,inside,bake},front,tables),
}
