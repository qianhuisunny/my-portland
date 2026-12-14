import React from 'react'
import * as T from 'three'
import { restaurant } from '../restaurant.js'
import { RestaurantService } from '../RestaurantService.jsx'
import plan from '../../../../assets/shops/beaverton/happy-lamb-hot-pot/interactions.json'
import outside from '../../../../assets/shops/beaverton/happy-lamb-hot-pot/exterior.glb?url'
import inside from '../../../../assets/shops/beaverton/happy-lamb-hot-pot/interior.glb?url'
import bake from '../../../../assets/shops/beaverton/happy-lamb-hot-pot/lightmaps/daylight.png?url'

function front(group) {
  const c = document.createElement('canvas')
  c.width = 1536
  c.height = 183
  const g = c.getContext('2d')
  g.fillStyle = '#23534d'
  g.fillRect(0,0,c.width,c.height)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = '#fff4d5'
  g.font = 'bold 108px system-ui'
  g.fillText('快乐小羊',318,90,530)
  g.font = 'bold 80px Georgia'
  g.fillText('HAPPY LAMB HOT POT',1016,95,880)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const board = new T.Mesh(new T.PlaneGeometry(6.2,.73),new T.MeshBasicMaterial({map}))
  board.position.set(0,2.57,.172)
  group.add(board)
}

function tables(group) {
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
    map:new T.CanvasTexture(tex),transparent:true,opacity:.19,depthWrite:false,size:.175,color:0xfff1dc,
  })
  const cloud = new T.BufferGeometry()
  const pots = [-1,1].flatMap(side=>[3.55,6.704].map(d=>[side*2.04,d]))
  const positions = new T.BufferAttribute(new Float32Array(pots.length*16*3),3)
  cloud.setAttribute('position',positions)
  const wisps = new T.Points(cloud,material)
  wisps.frustumCulled = false
  steam.add(wisps)
  group.add(steam)
  return (time,styled)=>{
    steam.visible=styled
    if (!styled) return
    for (let i=0; i<positions.count; i++) {
      const [x,d]=pots[Math.floor(i/16)]
      const t=(time*.73+i*.618)%1
      positions.setXYZ(i,x+.17*Math.sin(i*74)+.065*Math.sin(t*5+i),.94+t*.44,-d+.13*Math.cos(i))
    }
    positions.needsUpdate=true
  }
}

export const happyLamb = {
  Service: () => <RestaurantService plan={plan} />,
  create: restaurant(plan,{outside,inside,bake},front,tables),
}
