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

function sign(group) {
  const canvas = document.createElement('canvas')
  canvas.width=1280
  canvas.height=242
  const g=canvas.getContext('2d')
  g.fillStyle='#192635'
  g.fillRect(0,0,1280,242)
  g.strokeStyle='#e5b669'
  g.lineWidth=3
  g.strokeRect(12,12,1256,218)
  g.fillStyle='#ffb731'
  g.beginPath()
  g.ellipse(160,139,71,63,0,0,2*Math.PI)
  g.fill()
  g.fillStyle='#b4c680'
  g.beginPath()
  g.ellipse(191,63,41,14,-.33,0,2*Math.PI)
  g.fill()
  g.fillStyle='#fff0c9'
  g.textAlign='center'
  g.textBaseline='middle'
  g.font='bold 158px Georgia'
  g.fillText('Y U Z U',592,131,592)
  g.font='bold 114px serif'
  g.fillText('柚子',1068,128,250)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const board = new T.Mesh(new T.PlaneGeometry(3.04,.575),new T.MeshBasicMaterial({map}))
  board.position.set(0,2.677,.17)
  group.add(board)
}

function kitchen(room) {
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
