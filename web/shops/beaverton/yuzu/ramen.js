import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import plan from '../../../../assets/shops/beaverton/yuzu/interactions.json' with { type: 'json' }

const pi = Math.PI
const { sin, cos } = Math

// Bake the stationary toppings into vertex-coloured batches in bowl space.
// Local +z points toward the guest, the counter top is y=0.
function batch(parent, gloss) {
  const parts = []
  function put(shape, colour, x, y, z, rx=0, ry=0, rz=0) {
    const g = shape.index ? shape.toNonIndexed() : shape
    if (g !== shape) shape.dispose()
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
    const n = g.attributes.position.count, c = new T.Color(colour)
    const colours = new T.BufferAttribute(new Float32Array(n*3),3)
    for (let i=0; i<n; i++) colours.setXYZ(i,c.r,c.g,c.b)
    g.setAttribute('color',colours)
    parts.push(g)
  }
  function finish() {
    const mesh = new T.Mesh(mergeGeometries(parts),
      new T.MeshPhongMaterial({vertexColors:true, shininess:gloss, side:T.DoubleSide}))
    parts.forEach(g=>g.dispose())
    parent.add(mesh)
    return mesh
  }
  return {put,finish}
}

function rim(radius,width) { return new T.TorusGeometry(radius,width,6,44) }
function disc(radius,h) { return new T.CylinderGeometry(radius,radius,h,40) }
function cord(points,radius) {
  return new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length*2,radius,5,false)
}

export function serveRamen(room) {
  const bowl = new T.Group()
  room.add(bowl)
  const [x, d, height] = plan.layout.bowl
  bowl.rotation.y = -pi / 2
  const ware = batch(bowl,55), food = batch(bowl,15), bite = batch(bowl,22)
  const ink=0x21364b, blue=0x21497b, milk=0xfff1d3, yellow=0xf4b749
  const contour = [[.047,.004],[.047,.012],[.062,.013],[.099,.039],
    [.123,.083],[.14,.112],[.135,.114],[.093,.041],[.055,.021],[0,.021]]
  ware.put(new T.LatheGeometry(contour.map(v=>new T.Vector2(...v)),56),milk,0,0,0)
  for (const [y,r] of [[.01,.048],[.083,.123],[.102,.135],[.112,.139]]) {
    ware.put(rim(r,.0019),blue,0,y,0,pi/2)
  }
  ware.put(disc(.124,.004),0x924522,0,.097,0)
  for (let i=0; i<7; i++) {
    const pts=[]
    for (let n=0; n<=55; n++) {
      const a=n*2*pi/55
      const r=.024+.013*i+.006*sin(11*a+i*5)
      pts.push(new T.Vector3(r*cos(a),.099+.003*cos(6*a+i),r*sin(a)))
    }
    food.put(cord(pts,.0029),yellow,0,0,0)
  }
  // Soft egg, char siu spirals, nori, bamboo and green onions.
  food.put(new T.SphereGeometry(1,24,12,0,2*pi,pi/2,pi/2).scale(.029,.022,.039),
    milk,-.061,.118,.048,.15,-.3,.13)
  food.put(disc(.029,.002).scale(1,1,1.35),milk,-.061,.118,.048,.15,-.3,.13)
  food.put(disc(.018,.003).scale(1,1,1.14),0xff890e,-.061,.12,.048,.15,-.3,.13)
  for (let i=0;i<2;i++) {
    const x=.075-i*.038, z=-.005-i*.041, y=.104+i*.01
    food.put(disc(.041,.01),0x82361f,x,y,z)
    food.put(disc(.036,.005),0xe69d72,x,y+.004,z)
    const line=Array.from({length:46},(_,j)=>{
      const r=.0007*j, a=j*.32
      return new T.Vector3(r*sin(a),0,r*cos(a))
    })
    food.put(cord(line,.002),0xffcd98,x,y+.007,z)
    food.put(new T.BoxGeometry(.053,.094,.003),0x233529,-.066+i*.046,.134,-.083,-.36,.2,.31-i*.2)
  }
  for (let i=0; i<4; i++) {
    food.put(new T.BoxGeometry(.011,.007,.055),0xc97727,-.101+i*.01,.103+i*.002,-.024,.06,.4,.1)
  }
  for (let i=0;i<48;i++) {
    const r=.007+.037*Math.sqrt(i/48)
    food.put(new T.TorusGeometry(.005,.0017,4,9),[0x91b43c,0x427e27,0xa4ca4c][i%3],
      r*sin(i*2.4),.113+.004*cos(i*7),r*cos(i*2.4),pi/2+.46*sin(i))
  }
  for (let i=0;i<20;i++) {
    const a=i*2.4, r=.113-.016*sin(i)**2
    food.put(disc(.002+.001*(i%3),.001),0xffc266,r*cos(a),.1,r*sin(a))
  }
  // The chopsticks and their six loose strands rise together on the last action.
  for (const i of [-1,1]) {
    bite.put(new T.CylinderGeometry(.004,.0022,.259,9),ink,.122,.14,.012*i,.04*i,.12*i,-1.405)
  }
  for (let i=0;i<6;i++) {
    const curve=Array.from({length:20},(_,j)=>new T.Vector3(
      .011+i*.004+.002*sin(j+i),.12-.0018*j+.006*sin(j*.27),.008*sin(j*.5+i)))
    bite.put(cord(curve,.0021),yellow,0,0,0)
  }
  ware.finish()
  food.finish()
  const chopsticks = bite.finish()
  let orderedAt, tastingAt
  return (time,looking,stop)=>{
    if (!looking && stop<=1) orderedAt=tastingAt=undefined
    if (looking && stop===2) orderedAt ??= time
    if (looking && stop===3) tastingAt ??= time
    bowl.visible = orderedAt!==undefined
    if (!bowl.visible) return
    const serve = Math.min(1,(time-orderedAt)*1.15)
    // Pass the bowl over the raised ledge before setting it on the lower counter.
    const carry = T.MathUtils.smoothstep(serve,0,.77)
    const lower = T.MathUtils.smoothstep(serve,.56,1)
    bowl.position.set(x+.45*(1-carry),height+.312*(1-lower)+.077*sin(pi*serve),-d)
    const t=tastingAt===undefined ? 0 : Math.min(1,(time-tastingAt)/1.65)
    const f=t*t*(3-2*t)
    chopsticks.position.set(.012*f,.718*f,.67*f)
    chopsticks.rotation.z=-.33*f
    chopsticks.visible=t<.97
  }
}
