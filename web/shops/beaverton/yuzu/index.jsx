import React from 'react'
import * as T from 'three'
import { restaurant } from '../restaurant.js'
import { RestaurantService } from '../RestaurantService.jsx'
import { createPeople } from './people.js'
import { serveRamen } from './ramen.js'
import plan from '../../../../assets/shops/beaverton/yuzu/interactions.json'
import outside from '../../../../assets/shops/beaverton/yuzu/exterior.glb?url'
import inside from '../../../../assets/shops/beaverton/yuzu/interior.glb?url'
import bake from '../../../../assets/shops/beaverton/yuzu/lightmaps/daylight.png?url'

function lettering(parent, x, y, z, w, h, draw, rotation = 0) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = Math.round(512*h/w)
  const g = canvas.getContext('2d')
  g.translate(256,canvas.height/2)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  draw(g)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const label = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({
    map, alphaTest: .12, transparent: true, depthWrite: false, side: T.DoubleSide,
  }))
  label.position.set(x,y,z)
  label.rotation.y = rotation
  parent.add(label)
}

function sign(group, here) {
  // Gold vinyl on the glass and the small transom light are the only street signs.
  const frame = new T.MeshPhongMaterial({ color: 0x332f30, shininess: 28 })
  const metal = new T.MeshPhongMaterial({ color: 0xbebdb8, shininess: 54 })
  const glass = new T.MeshPhongMaterial({
    color: 0x637887, transparent: true, opacity: .32, depthWrite: false,
    shininess: 90, side: T.DoubleSide,
  })
  const cube = new T.BoxGeometry()
  function bar(parent, material, x, y, z, w, h, d) {
    const mesh = new T.Mesh(cube,material)
    mesh.scale.set(w,h,d)
    mesh.position.set(x,y,z)
    parent.add(mesh)
  }
  const hinge = new T.Group()
  hinge.position.set(.467,0,0)
  group.add(hinge)
  for (const x of [-.904,-.03]) bar(hinge,frame,x,1.079,0,.056,2.112,.073)
  for (const y of [.067,1.019,2.09]) bar(hinge,frame,-.467,y,0,.845,.083,.073)
  bar(hinge,glass,-.467,1.079,0,.83,2.032,.008)
  bar(hinge,metal,-.88,1.196,.071,.03,.347,.034)
  for (const y of [1.053,1.333]) bar(hinge,metal,-.885,y,.053,.041,.027,.065)
  bar(hinge,frame,-.467,1.022,-.069,.846,.054,.068)
  lettering(hinge,-.467,1.69,.012,.403,.176,g=>{
    g.font = '900 203px Arial'
    g.shadowColor = '#35200a'
    g.shadowBlur = 7
    g.fillStyle = '#ffdb75'
    g.fillText('Y U Z U',0,9,456)
  })
  lettering(group,0,2.452,.027,.609,.235,g=>{
    g.shadowBlur = 16
    g.lineWidth = 9
    g.strokeStyle = g.shadowColor = '#358bff'
    g.beginPath()
    g.ellipse(0,0,225,75,0,0,2*Math.PI)
    g.stroke()
    g.fillStyle = '#ff7567'
    g.shadowColor = '#ff4034'
    g.font = 'bold 93px Arial'
    g.fillText('OPEN',0,5,353)
  })
  lettering(group,0,2.256,.029,.096,.113,g=>{
    g.font = 'bold 577px Arial'
    g.fillStyle = '#26212a'
    g.fillText('H',0,20,425)
  })
  return () => {
    const [x,d] = here()
    const proximity = Math.max(Math.abs(d),Math.abs(x)*1.55)
    const open = 1 - T.MathUtils.smoothstep(proximity,1.18,2.63)
    hinge.rotation.y = Math.PI*.49*open
  }
}

function kitchen(room) {
  // A small paper lantern marks the far end of the counter.
  lettering(room,.879,2.056,-8.57,.145,.414,g=>{
    g.font = 'bold 452px serif'
    g.fillStyle = '#b52621'
    for (const [i,c] of [...'居酒屋'].entries()) g.fillText(c,0,(i-1)*480)
  },-Math.PI/4)
  const people=createPeople(room)
  const serve=serveRamen(room)
  return (time,styled,looking,stop)=>{
    people(time,styled,looking,stop)
    serve(time,looking,stop)
  }
}

export const yuzu = {
  Service: () => <RestaurantService plan={plan} />,
  create: restaurant(plan,{outside,inside,bake},sign,kitchen),
}
