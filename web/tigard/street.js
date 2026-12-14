import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as site from '../../world/tigard/site.js'

export function street(scene) {
  const group = new T.Group()
  group.name = 'Tigard · SW Main Street / Rotary Plaza'
  scene.add(group)

  let seed = 12345
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pick = (items) => items[Math.floor(rand() * items.length)]
  const pi = Math.PI
  const concrete = 0xb9ada0, paint = 0xd7d3bc, iron = 0x29383d, rubber = 0x202328
  const batches = new Map()
  const solids = []
  const signs = []
  const colliders = []
  const walls = []
  function obstacle(x, z, w, d, angle = 0) {
    colliders.push([x, z, w / 2 + 0.26, d / 2 + 0.26, Math.cos(angle), Math.sin(angle)])
  }
  function shape(geometry) {
    const list = []
    batches.set(geometry, list)
    return (color, x, y, z, w, h, d, yaw = 0, tilt = 0) => {
      const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(0, yaw, tilt, 'YXZ'))
      m.scale(new T.Vector3(w, h, d)).setPosition(x, y, z)
      list.push([m, color])
    }
  }
  const box = shape(new T.BoxGeometry())
  const rod = shape(new T.CylinderGeometry(0.5, 0.5, 1, 10))
  const fir = shape(new T.ConeGeometry(0.5, 1, 9))
  const tuft = shape(new T.IcosahedronGeometry(0.5, 0))
  const crown = shape(new T.IcosahedronGeometry(0.5, 1))
  const line = (color, a, b, y, width, h) => {
    const dx = b[0] - a[0], dz = b[1] - a[1]
    box(color, a[0] + dx / 2, y, a[1] + dz / 2, Math.hypot(dx, dz) + 0.03, h, width, -Math.atan2(dz, dx))
  }
  function label(text, x, y, z, w, h, yaw, fg, bg, font = 'bold 102px sans-serif') {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 160
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 1024, 160)
    ctx.fillStyle = fg
    ctx.font = font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 512, 87, 956)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    panel.rotation.y = yaw
    panel.position.set(x, y, z)
    signs.push(panel)
    group.add(panel)
  }


  function segment(a, b) {
    const dx = b[0] - a[0], dz = b[1] - a[1]
    const length = Math.hypot(dx, dz), c = dx / length, s = dz / length
    const at = (u, v = 0) => [a[0] + c*u - s*v, a[1] + s*u + c*v]
    return { length, yaw: -Math.atan2(dz, dx), at }
  }
  function follow(path, draw) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i-1], b = path[i]
      draw(segment(a, b), a, b)
    }
  }
  // Extruded outlines are batched once, with colours retained for warm light.
  const footprints = []
  function slab(outline, color, top, bottom = -.12) {
    const face = new T.Shape(outline.map(([x,z]) => new T.Vector2(x,-z)))
    const g = new T.ExtrudeGeometry(face, { depth:top-bottom, bevelEnabled:false })
    g.rotateX(-pi/2).translate(0,bottom,0)
    const n = g.attributes.position.count, rgb = new T.Color(color)
    const attr = new T.BufferAttribute(new Float32Array(n*3), 3)
    for (let i=0; i<n; i++) attr.setXYZ(i,rgb.r,rgb.g,rgb.b)
    g.setAttribute('color', attr)
    footprints.push(g)
  }

  // Rough, wet pavement. Generate the fine aggregate once, independently of prop positions.
  const pixels = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < pixels.length; i += 4) {
    const k = 160 + rand() * 94
    pixels.set([k, k, k, 255], i)
  }
  const grit = new T.DataTexture(pixels, 256, 256)
  grit.wrapS = grit.wrapT = T.RepeatWrapping
  grit.repeat.set(39, 39)
  grit.generateMipmaps = true
  grit.needsUpdate = true
  grit.minFilter = T.LinearMipmapLinearFilter
  const asphalt = new T.MeshStandardMaterial({ color: 0x505759, roughness: 0.48, map: grit })
  const lot = new T.Mesh(new T.PlaneGeometry(285, 285), asphalt)
  lot.rotation.x = -pi / 2
  lot.position.y = -.073
  lot.receiveShadow = true
  group.add(lot)

  // Street edges follow the mapped sidewalks. Kerb widths, paving joints and
  // island tapers in between the mapped points are local design estimates.
  const near = [...site.walk.slice(3,13), [15,3.5],[10,-2],[8,-27],[6,-28],[-7,-26]]
  slab(near,0xb7ab97,-.009)
  slab(site.plaza,0xcfbca5,-.003)
  slab([...site.opposite,[-86,52],[0,52]],0xb5a891,-.011)
  slab([...site.westCorner,[-70,-51]],0xb5a891,-.011)
  slab(site.parking,0x66676a,-.048)
  slab([[19,-67],[41,-60],[39,7],[23,6],[14,3],[18,-3]],0x647244,-.039)
  slab([[12,2.8],[16,-1],[24,3.2],[23,8.2],[15,7.1]],0x778547,-.016)
  function walkway(path, width) {
    follow(path, ({length,at},a,b) => {
      line(0xb6a997, a,b,-.044,width,.077)
      const half = width/2-.04
      for (const cut of [-half, half]) line(0xd3c6b2,at(0,cut),at(length,cut),-.038,.085,.076)
      for (let u=1; u<length; u+=1.72) line(0x8d8476,at(u,-half),at(u,half),-.003,.014,.006)
    })
  }
  walkway(site.walk,2.1)
  walkway(site.opposite,3.64)
  walkway([[0.35,22.43],[13.69,26.51],[21.94,31.07],[39.1,32.4],[60.89,38.03]],2.6)
  walkway(site.westCorner,3.6)
  walkway([[5.11,.1],[5.76,-19.62],[5.91,-26]],1.75)
  follow(site.trail.slice(0,-1), ({length,at},a,b) => {
    line(0x625e57,a,b,-.028,3.13,.064)
    for (const side of [-1,1]) line(0xddd0af,at(0,side*1.41),at(length,side*1.41),.005,.068,.006)
    for (let u=1; u<length-1; u+=3.6) line(0xe1b851,at(u),at(u+1.03),.006,.074,.006)
  })
  for (let i=1; i<20; i++) {
    const z = -i*1.25
    line(i%4 ? 0xa29584 : 0x974e3d,[5.51-.031*z,z],[Math.min(15,10-.77*z),z],
      .001, i%4 ? .018 : .115,.006)
  }
  for (let i=-6; i<=7; i++) {
    const z = 2.85 + .225*i
    line(0x8d8070,[i,-.12],[i,z],-.005,.014,.008)
  }
  line(0xad6551,[-6.25,.73],[7,.77],-.003,.18,.01)
  const median = [[-8.65,9.14],[-4.22,8.98],[-2.41,11.33],[5,12.8],[23.3,15.93],
    [23.03,19.59],[15.6,17.73],[3.12,14.31],[-6.52,10.56]]
  slab(median,0xb8ac98,.039)
  slab([[-7.29,9.44],[-4.24,9.26],[-2.59,11.58],[5,13.07],[22.94,16.12],[22.73,19.24],
    [15.15,17.3],[3.2,14.04],[-6.34,10.26]],0x78793e,.058)
  walls.push(median)
  follow([...median, median[0]],(_,a,b)=>line(0xf8c361, a,b,.039,.079,.009))
  function streetPaint(nodes, divided=false) {
    follow(nodes,({at,length}) => {
      if (divided) {
        for (const v of [-.1,.1]) line(0xe4b657,at(0,v),at(length,v),-.069,.09,.006)
      } else {
        for (let j=1.5; j<length-1.5; j+=5) line(paint,at(j),at(j+1.95),-.069,.09,.006)
      }
    })
  }
  streetPaint(site.mainIn.slice(0,-1))
  streetPaint(site.mainOut.slice(1))
  streetPaint(site.mainSW.slice(3),true)
  streetPaint(site.tigard.slice(2),true)
  streetPaint(site.commercial,true)
  for (const path of [site.westCross.slice(1),site.eastCross,site.southCross]) {
    const { at, length } = segment(path[0],path.at(-1))
    for (let j=.55; j<length-.35; j+=.94) line(paint,at(j,-1.48),at(j,1.48),-.062,.48,.012)
    for (const y of [.24,length-.24]) {
      line(0xdfaa50,at(y,-1.29),at(y,1.29),.003,.47,.014)
      for (let j=-7; j<=7; j++) {
        const [x,z] = at(y,j*.16)
        rod(0xeabe61,x,.013,z,.078,.012,.078)
      }
    }
  }
  for (let i=0; i<43; i++) {
    const x = rand()*29-11, z = x*.25+5.65+rand()*3.6
    const r = .25+rand()*.84
    for (let j=0; j<3; j++)
      rod(j%2 ? 0x404f54 : 0x485658, x+.31*r*j, -.071+j*.0006,z+rand()*.095,r*(1+rand()),.001,r*.42,-.29)
  }

  // Separate Oregon Electric tracks retain their changing separation at Main.
  for (const path of [site.tracksWest, site.tracksEast]) follow(path, ({at,length},a,b) => {
    const crossing = (a[1]+b[1])/2
    const pave = crossing>=5 && crossing<33
    line(pave ? 0x5f5f61 : 0x615b50, a,b,-.06,3.48,.04)
    if (!pave) for (let i=.28; i<length; i+=.69)
      line(0x594233,at(i,-1.27),at(i,1.27),-.032,.191,.091)
    for (const offset of [-.718,.718]) {
      line(0x5f4532,at(0,offset),at(length,offset),-.003,.145,.064)
      line(0xb2afa4,at(0,offset),at(length,offset),.033,.073,.012)
    }
  })
  for (const [x,z] of [[24.1,10.63],[38.86,29.59]]) {
    rod(0x838d8f,x,2.3,z,.144,4.65,.144)
    box(0x949792,x,.61,z,.59,1.28,.48)
    for (const k of [-1,1]) {
      box(0xe4ded2,x,3.92,z,1.77,.205,.098,pi/2,k*.54)
      for (const sign of [-1,1]) {
        rod(iron,x+sign*.13,2.97,z+k*.29,.51,.24,.51,0,pi/2)
        rod(0x6b2f28,x+sign*.26,2.97,z+k*.29,.335,.027,.335,0,pi/2)
      }
    }
    for (let k=0; k<13; k++)
      box(k%2?0xbf463c:0xece6d6,x+.4,1.14+k*.37,z,.112,.371,.12)
    obstacle(x,z,.83,.66)
  }
  // OR 99W viaduct behind the trail.
  follow(site.viaduct, ({at,length},a,b) => {
    line(0x9e9589,a,b,7.64,16.9,1.03)
    for (const side of [-1,1]) {
      line(0xb6b1a2,at(0,side*8.34),at(length,side*8.34),8.44,.35,.84)
      const [x,z] = at(0,side*5.45)
      rod(0x9a9488,x,3.6,z,1.16,7.2,1.16)
    }
  })
  function car(x, z, color, angle, wagon = false) {
    const c = Math.cos(angle), s = Math.sin(angle)
    const part = (shape, col, u, y, d, w, h, l, tilt = 0) =>
      shape(col, x + c * u + s * d, y-.049, z + c * d - s * u, w, h, l, angle, tilt)
    const trim = 0x26343a, glass = 0x435960
    const roof = wagon ? 1.59 : 1.43
    obstacle(x, z, 1.88, 4.42, angle)
    part(rod, 0x363b3c, 0, 0.01, 0, 2.46, 0.01, 5.1)
    part(box, trim, 0, 0.359, 0, 1.79, 0.28, 4.34)
    part(box, color, 0, 0.659, 0, 1.87, 0.49, 4.25)
    part(box, color, 0, 0.913, 0, 1.79, 0.137, 4.01)
    part(box, glass, 0, (roof + 0.9) / 2, -0.19, 1.674, roof - 0.9, wagon ? 2.91 : 2.41)
    part(box, color, 0, roof, -0.21, 1.687, 0.105, wagon ? 2.96 : 2.49)
    for (const side of [-1, 1]) {
      part(box, color, 0.836 * side, (roof + 0.9) / 2, -0.156, 0.067, roof - 0.9, 0.11)
      part(box, trim, 0.964 * side, 1.021, 0.814, 0.22, 0.115, 0.211)
      part(box, 0xffe2a1, 0.649 * side, 0.731, 2.131, 0.446, 0.147, 0.044)
      part(box, 0xb94437, 0.644 * side, 0.721, -2.131, 0.402, 0.218, 0.059)
      for (const d of [-1.43, 1.43]) {
        part(rod, rubber, 0.875 * side, 0.343, d, 0.674, 0.22, 0.674, pi / 2)
        part(rod, 0xa1a6a1, 0.989 * side, 0.343, d, 0.375, 0.025, 0.375, pi / 2)
        part(rod, iron, 1.004 * side, 0.343, d, 0.149, 0.025, 0.149, pi / 2)
      }
    }
    part(box, trim, 0, 0.643, 2.134, 0.807, 0.265, 0.033)
    for (const side of [-1, 1]) part(box, paint, 0, 0.433, side * 2.185, 0.351, 0.155, 0.042)
  }

  car(-18.4,-12.2,0x304751,-.082,true)
  car(-15.2,-29.3,0xb95535,pi-.1)
  car(-39.6,3.81,0x8b3130,1.23,true)
  car(-54.3,-5.88,0xbabfbd,-1.86)
  car(44.3,15.64,0x516273,-1.82,true)
  for (let i=0; i<5; i++) {
    const x = 6.27+i*2.78
    box(paint,x,-.04,32.8,.081,.01,5.42,-.06)
    if (i>0) car(x-1.37,32.76,[0,0x7a5840,0x685f67,0x203e51,0xb0a46e][i],pi-.06,i%2===0)
    car(-5.8+i*2.82,-32.8, pick([0xa9b8b5,0xb87546,0x395750,0x42444c]),0,i%2===1)
  }

  // Recess the street-facing wall of each mapped footprint by two metres.
  // Floor, shelving and backs of chairs remain visible through each window.
  const glazing = new T.BoxGeometry()
  const glassBox = shape(glazing)
  function storefront(path, first, last, height, wall, trim, caption, bg) {
    const { at, yaw, length } = segment(path[first],path[last])
    const back = path.slice()
    back[first] = at(0,-2.07)
    back[last] = at(length,-2.07)
    walls.push(path)
    slab(back,wall,height)
    slab(path,trim,height+.16,height)
    const part = (color,u,y,v,w,h,d,draw=box) => {
      const [x,z] = at(u,v)
      draw(color,x,y,z,w,h,d,yaw)
    }
    const pane = Math.max(2,Math.round(length/2.58))
    const span = (length-.22)/pane
    const frame = 0x2f3b36, seat = 0xb67547
    part(wall,length/2,.11,-1.04,length,.27,2.15)
    part(0x614132,length/2,1.57,-1.97,length,2.94,.12)
    part(wall,length/2,(height+3.03)/2,-1.01,length,height-3.03,2.14)
    const awning = caption==='Tigardville Station' ? 0x315340 : trim
    part(awning,length/2,3.15,.45,length+.21,.29,1.22)
    for (let i=0; i<=pane; i++) {
      const u = .11+span*i
      part(wall,u,1.68,-.95,.22,3.14,2.16)
      part(trim,u,1.52,.163,.145,3,.12)
      if (i===pane) break
      const mid = u+span/2
      part(0x8fa3a2,mid,1.63,-.014,span-.18,2.84,.03,glassBox)
      part(frame,mid,2.49,.037,span,.087,.105)
      part(frame,mid,1.56,.011,.064,2.89,.07)
      part(0xfacc8d,mid,2.68,-1.02,.52,.14,.49)
      if (i===Math.floor(pane/2)) {
        for (const side of [-1,1]) {
          part(0xc2a770,mid+side*.12,1.05,.087,.031,.4,.044)
          part(frame,mid+side*.87,1.28,.056,.089,2.37,.085)
        }
      } else {
        part(wall,mid,.33,-.1,span,.58,.39)
        part(trim,mid,.62,-.033,span,.089,.36)
        part(seat,mid,1.01,-1.1,1.34,.087,.71)
        for (const side of [-1,1]) {
          part(frame,mid+side*.47,.629,-1.1,.076,.79,.56)
          part(0x9d5e41,mid+side*.76,.796,-1.27,.122,.77,.38)
          part(0xd9c49c,mid+side*.34,1.14,-1.13,.099,.21,.099)
        }
        for (let k=-2; k<=2; k++)
          part(pick([0xa99758,0x44584c,0x713630]),mid+.239*k,1.62,-1.76,.118,.38,.13)
        part(seat,mid,1.42,-1.73,span-.08,.093,.25)
      }
      if (height>6) {
        part(trim,mid,5.7,.088,span*.77,2.14,.151)
        part(0x47616a,mid,5.7,.19,span*.67,1.89,.082)
        part(0xddd0a8,mid,5.7,.251,.056,1.93,.091)
        part(0xddd0a8,mid,5.96,.251,span*.67,.081,.091)
      }
    }
    part(trim,length/2,height,.16,length+.19,.25,.42)
    if (caption) {
      const [x,z] = at(length/2,.202)
      label(caption,x,3.89,z,length*.8,.86,yaw,'#ffedc2',bg,'bold 112px Georgia')
    }
  }
  storefront(site.station,7,6,4.7,0xab7956,0x364939,'Tigardville Station','#354839')
  storefront(site.infill,2,1,4.97,0xcdba9d,0x4d4137)
  storefront(site.allegro,3,2,9,0xa4654b,0x66372d,'Café Allegro','#762d23')
  storefront(site.clinic,6,5,5.7,0xddd1b2,0x436663,'Tigard Chiropractic Clinic','#395751')
  storefront(site.shops,2,1,5.81,0xba9371,0x604f47)
  storefront(site.jewelry,3,2,5.38,0xb8a288,0x415660)
  storefront(site.eastBlock,5,4,6.2,0xa5795d,0x51332a)

  function tree(x, z, h, evergreen = false) {
    obstacle(x, z, 0.42, 0.42)
    rod(0x594631, x, h * 0.34, z, h * 0.046, h * 0.68, h * 0.046)
    if (evergreen) {
      for (let j = 0; j < 6; j++) {
        const w = h * (0.45 - j * 0.052)
        fir([0x29463d, 0x305345, 0x38604d, 0x456853, 0x497159, 0x598263][j],
          x, h * (0.31 + j * 0.107), z, w, 0.398 * h, w, rand())
      }
      return
    }
    const colors = pick([[0x863829, 0xb34e29, 0xe18434], [0xab672e, 0xd68d35, 0xe5af50],
      [0x5b632e, 0x898439, 0xaea853], [0x73303b, 0xa63633, 0xc95935]])
    for (let i = 0; i < 6; i++) {
      const theta = i * 2.4, r = h * (0.12 + rand() * 0.104)
      const px = x + Math.cos(theta) * r, pz = z + Math.sin(theta) * r
      rod(0x504331, (px + x) / 2, h * 0.476, (pz + z) / 2, 0.128, 0.387 * h, 0.128, -theta, -0.51)
      crown(colors[i % 2], px, h * (0.64 + rand() * 0.075), pz, h * 0.395, h * 0.448, h * 0.39, theta)
      tuft(colors[2], px + 0.18, h * 0.799, pz + 0.32, h * 0.27, h * 0.314, h * 0.30)
    }
    crown(colors[2], x, h * 0.89, z, h * 0.384, h * 0.37, h * 0.424)
  }


  function border(x,z,w,d,angle=0) {
    obstacle(x,z,w,d,angle)
    box(0xbcad97,x,.115,z,w,.27,d,angle)
    box(0x594a32,x,.238,z,w-.21,.055,d-.21,angle)
    for (let n=0; n<w*d; n++) {
      const dx = (rand()-.5)*(w-.67), dz = (rand()-.5)*(d-.67)
      const u = x+dx*Math.cos(angle)+dz*Math.sin(angle)
      const v = z+dz*Math.cos(angle)-dx*Math.sin(angle)
      const h = .36+rand()*.66
      tuft(pick([0x486337,0x446749,0x5c7739]),u,.19+h*.38,v,h*1.49,h,h*1.19,n)
      tuft(0x929644,u,.23+h*.6,v,h*.85,h*.62,h*.74)
      if (n%2) for (let i=0; i<4; i++)
        tuft(i%2?0xb4503c:0xe5ac52,u+.18*Math.sin(i*2.4),.24+h*.93,v+.2*Math.cos(i*2.4),.12,.084,.11,i)
    }
  }
  border(-8.01,-2.47,2.1,4.29)
  border(17.9,4,6.7,2.2,-.22)
  border(12.98,-15.72,2.33,7.32)
  border(-9.14,-18.6,1.36,9,-.058)
  border(-31.13,-6.68,4.33,1.41,-.17)
  for (let i=0;i<43;i++) {
    const x=.87+i*.487, z=12.53+.234*x+rand()*.28
    const h=.21+rand()*.4
    tuft(pick([0x68743e,0x87914a,0x525e36]),x,h*.39,z,.717,h,.734,i)
  }
  for (const [x,z,h] of [[-7.93,-3.31,8.7],[-9.1,-16.24,7.58],[13.06,-14.4,8.2],[13,-18,7.9],
    [18.24,3.82,7.1],[8.7,14.23,8.3],[-6.41,9.88,6.77],[-18.21,15.87,7.69],
    [-33.23,11.83,7.38],[-31.71,-6.73,6.94],[-2.01,22.12,8.7],[18.27,29.22,7.69]])
    tree(x,z,h)
  for (let i=0; i<16; i++) {
    tree(22+2.31*rand(),-6-i*4.3,8+rand()*5,i%2===0)
    tree(-42+i*4.1,54+rand()*6,8+rand()*6,i%3===0)
    if (i!==9 && i!==10) tree(45+rand()*1.3,-35+i*4.7,10+rand()*7,i%4!==0)
    if (i<8) tree(-49+4.46*i,-33-rand()*2,8+rand()*5,true)
  }

  // Continue the street wall and verge behind the SW Tigard St junction.
  for (const {path, first, last, height} of site.blocks)
    storefront(path,first,last,height,pick([0xac7651,0xd9b689,0xc29572]),pick([0x794735,0x3d5148,0x35403d]))
  for (let i=0; i<11; i++) {
    const x=-37-i*5.81
    tree(x,x*.299+3.46,6.3+rand()*3,i>6)
    tree(x,x*.32+20.32,5.7+rand()*2.9)
    if (i<6) tree(59+i*4.05,13.26+i*1.14,6.6+rand()*4)
  }
  for (let i=0; i<5; i++) {
    tree(-94-i*5,-38-i*1.2,12+rand()*8,true)
    tree(-13+i*4.23,-48-rand()*5,7+rand()*5,true)
  }

  // A solid dark base, slatted iron bench and brass rails at the mapped seats.
  function bench(x,z,angle) {
    const at = (col,u,y,v,w,h,d) =>
      box(col,x+u*Math.cos(angle)+v*Math.sin(angle),y,z+v*Math.cos(angle)-u*Math.sin(angle),w,h,d,angle)
    obstacle(x,z,1.83,.63,angle)
    for (let j=-2; j<=2; j++) {
      at(iron,0,.458,j*.1,1.77,.038,.081)
      at(iron,0,.75+.083*j,-.229-.011*j,1.77,.065,.04)
    }
    for (const side of [-1,1]) {
      at(iron,.69*side,.44,-.23,.062,.907,.086)
      at(iron,.69*side,.327,.204,.062,.65,.086)
      at(0x926738,.69*side,.651,0,.069,.054,.53)
    }
  }
  site.benches.forEach(([x,z],i)=>bench(x,z,[pi-.198,pi-.05,-.05,-.2][i]))

  const canopy = shape(new T.CylinderGeometry(.025,.5,1,8))
  const cup = shape(new T.CylinderGeometry(.5,.38,1,12))
  function patio(x,z,angle,shade) {
    obstacle(x,z,.96,.96)
    rod(iron,x,.361,z,.098,.72,.098)
    rod(iron,x,.049,z,.56,.073,.56)
    rod(iron,x,.732,z,.98,.056,.98)
    rod(0x956139,x,.762,z,.937,.021,.937)
    for (let j=0; j<3; j++) {
      const a = angle+j*pi*2/3
      const c = Math.cos(a), s = Math.sin(a)
      const px = x+s*.806, pz = z+c*.806
      obstacle(px,pz,.422,.466,a)
      const chair = (u,y,v,w,h,d) => box(iron,px+c*u+s*v,y,pz+c*v-s*u,w,h,d,a)
      for (const k of [-1,1]) {
        chair(.178*k,.428,.183,.035,.878,.036)
        chair(.178*k,.213,-.178,.035,.431,.036)
      }
      for (let k=-2; k<=2; k++) chair(0,.435,k*.079,.445,.037,.067)
      for (let k=0; k<3; k++) chair(0,.646+.089*k,.183,.422,.063,.032)
      if (j===2) continue
      const u = x+s*.29, v = z+c*.29
      rod(0xe7daca,u,.784,v,.177,.024,.177)
      cup(0xf3e2c9,u,.852,v,.106,.124,.106)
      rod(0x694330,u,.915,v,.091,.005,.091)
    }
    if (shade) {
      rod(iron,x,1.296,z,.041,2.6,.041)
      canopy(shade,x,2.422,z,2.72,.5,2.72,angle)
      rod(shade,x,2.133,z,2.67,.089,2.67,angle)
      rod(0x755844,x,2.718,z,.088,.133,.088)
    }
  }
  patio(7.71,-1.34,.09,0x19534c)
  patio(8.15,-4.79,-.7,0)
  patio(8.2,-8.21,1.87,0xad593d)
  patio(12.42,-6.6,.38,0x245751)
  patio(8.67,-12.29,.82,0)
  patio(8.21,-16.2,1.41,0xbc653b)

  // Geared clock at the trailhead, with raised hands and twelve hour markers.
  const cx=12.63, cz=-2.31, cy=3.61, bronze=0x9e7648
  obstacle(cx,cz,1.41,1.06)
  tuft(0x8a8076,cx,.32,cz,1.7,1.3,1.29)
  rod(iron,cx,1.71,cz,.246,3.32,.246)
  box(iron,cx,2.24,cz,2.33,.433,.16)
  label('ROTARY  PLAZA',cx,2.24,cz+.087,2.26,.38,0,'#f6db95','#20383e')
  rod(0x586460,cx,cy,cz,1.89,.31,1.89,pi/2,pi/2)
  rod(bronze,cx,cy,cz,1.713,.32,1.713,pi/2,pi/2)
  rod(0xf0e8c9,cx,cy,cz,1.58,.33,1.58,pi/2,pi/2)
  for (let j=0; j<24; j++) {
    const a = j*pi/12
    box(0x586460,cx-.976*Math.sin(a),cy+.976*Math.cos(a),cz,.135,.171,.24,0,a)
    if (j%2) continue
    box(iron,cx-.637*Math.sin(a),cy+.637*Math.cos(a),cz,.036,.135,.35,0,a)
  }
  box(iron,cx-.139,cy+.093,cz,.045,.401,.372,0,.969)
  box(iron,cx+.196,cy+.162,cz,.039,.58,.37,0,-.894)
  rod(bronze,cx,cy,cz,.136,.391,.136,pi/2,pi/2)
  // Interpretive panels and a simple twisted loop at OSM's artwork marker.
  for (const z of [-9.49,-20.93,-27.12]) {
    const x=14.2
    obstacle(x,z,.69,1.77)
    box(0x823e29,x,.922,z,.19,1.884,1.57)
    box(0xd6b784,x-.13,1.17,z,.089,.94,1.25)
    for (let i=0; i<4; i++) box(0x645846,x-.19,1.22-i*.085,z,.019,.037,.93-.09*i)
    label('TIGARD  HERITAGE  TRAIL',x-.2,1.49,z,1.23,.202,-pi/2,'#fcda96','#473728')
  }
  const [mx,mz] = site.mobius
  obstacle(mx,mz,1.37,1.19)
  rod(concrete,mx,.19,mz,1.28,.37,1.28)
  for (let j=0; j<52; j++) {
    const a=2*pi*j/52
    box(j%4 ? 0x9b6042 : 0xb87e50,mx+Math.cos(a)*.8,1.38+Math.sin(a)*1.02,
      mz+.29*Math.sin(a*2),.284,.181,.104,a*.5,a)
  }

  function lamp(x,z) {
    obstacle(x,z,.31,.31)
    rod(iron,x,2.073,z,.127,4.19,.127)
    rod(iron,x,.314,z,.302,.663,.302)
    rod(bronze,x,.681,z,.241,.068,.241)
    for (const y of [3.66,4.48]) rod(iron,x,y,z,.548,.087,.548)
    cup(0xffe3a1,x,4.06,z,.472,.723,.472)
    for (let i=0; i<4; i++) rod(iron,x+.218*Math.cos(i*pi/2),4.082,z+.218*Math.sin(i*pi/2),.024,.81,.024)
    fir(iron,x,4.66,z,.718,.372,.718)
    rod(bronze,x,4.86,z,.048,.141,.048)
  }
  for (let x=-37; x>-96; x-=11.62) lamp(x+2,x*.31+20.03)
  for (const [x,z] of [[-9.71,1.14],[6.44,3.1],[20.62,6.73],[-25.77,-6.37],
    [-23.84,13.97],[-6.18,18.89],[9.69,26.11],[14.12,-24.86],[14.18,-36.84]]) lamp(x,z)
  for (const [x,z] of [[-10.36,-2.4],[-26.9,12.16]]) {
    obstacle(x,z,.16,.16)
    rod(iron,x,1.69,z,.091,3.38,.091)
    for (const side of [0,1]) {
      const a=side===0 ? -.245 : 1.47, y=3.16-.327*side
      box(0x174842,x,y,z,1.59,.294,.084,a)
      for (const r of [a,a+pi]) label(side?'SW TIGARD ST':'SW MAIN ST',x+Math.sin(r)*.05,y,
        z+Math.cos(r)*.05,1.561,.278,r,'#f9f3d2','#21493f')
    }
  }
  for (let i=0; i<224; i++) {
    const x = rand()*28-10, z = 1.6+x*.184+rand()*1.7
    tuft(pick([0xa05531,0xb48437,0x9a4b32,0x8a512f]),x,.016,z,.124,.014,.077,rand()*pi)
  }

  const surfaces = new T.Mesh(mergeGeometries(footprints), new T.MeshStandardMaterial({
    vertexColors:true, roughness:.79, flatShading:true,
  }))
  const streetColors = surfaces.material
  surfaces.castShadow = surfaces.receiveShadow = true
  footprints.forEach(g=>g.dispose())
  group.add(surfaces)
  const model = new T.MeshStandardMaterial({ color: 0xe9e7df, roughness: 0.86, flatShading: true })
  const matte = new T.MeshStandardMaterial({ roughness: 0.79, flatShading: true })
  const glass = new T.MeshStandardMaterial({ roughness: 0.21, transparent: true, opacity: 0.38, depthWrite: false })
  for (const [geometry, items] of batches) {
    const material = geometry === glazing ? glass : matte
    const mesh = new T.InstancedMesh(geometry, material, items.length)
    mesh.castShadow = mesh.receiveShadow = material !== glass
    const color = new T.Color()
    items.forEach(([matrix, value], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color.set(value))
    })
    solids.push([mesh, material, mesh.instanceColor])
    group.add(mesh)
  }

  return {
    blocked(x, z) {
      for (const path of walls) {
        let inside = false
        for (let i=0; i<path.length; i++) {
          const [a,b] = path[i], [c,d] = path[(i+1)%path.length]
          if ((b>z)!==(d>z) && x<a+(z-b)*(c-a)/(d-b)) inside = !inside
          const u = c-a, v = d-b
          const t = Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
          if ((x-a-u*t)**2+(z-b-v*t)**2 < .28**2) return true
        }
        if (inside) return true
      }
      return colliders.some(([a, b, w, d, c, s]) =>
        Math.abs((x - a) * c - (z - b) * s) < w && Math.abs((z - b) * c + (x - a) * s) < d)
    },
    style(styled) {
      lot.material = styled ? asphalt : model
      surfaces.material = styled ? streetColors : model
      for (const [mesh, normal, colors] of solids) {
        mesh.instanceColor = styled ? colors : null
        mesh.material = styled ? normal : model
      }
      for (const sign of signs) sign.visible = styled
    },
  }
}
