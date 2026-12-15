import * as T from 'three'

// Keep the featured booth clear for a close-up. The other parties share
// one dynamic instanced draw, including their hands and chopsticks.
export function seatedGuests(room, tables) {
  const parts = [], heads = []
  const hair = [0x28212a,0x7c4035,0x251c21,0x473433]
  const coats = [0x55747e,0xcb7359,0xd8ba90,0x47526c,0xae5342,0x505445,0x89565d,0x42455d]
  const faces = [0xffcea9,0xcb8b5f,0xdca782,0xf3bc93]
  const rig = new T.Group()
  function piece(parent, x, y, z, w, h, depth, color, tilt=0) {
    const part = new T.Object3D()
    part.position.set(x,y,z)
    part.scale.set(w,h,depth)
    part.rotation.x = tilt
    parent.add(part)
    parts.push({part,color})
    return part
  }
  for (const [i,[x,d]] of tables.entries()) {
    for (const side of [-1,1]) {
      const k=i*2+(side>0 ? 1 : 0)
      const person = new T.Group()
      const shirt=coats[k%coats.length], skin=faces[k%4], cut=hair[k%4]
      person.position.set(x+(i%2 ? .15 : -.19),0,-d-.663*side)
      person.rotation.y = side<0 ? Math.PI : 0
      rig.add(person)
      piece(person,0,.786,0,.208,.316,.149,shirt,.15)
      piece(person,0,.965,.022,.241,.113,.132,shirt)
      piece(person,0,1.083,.048,.071,.109,.081,skin)
      for (const s of [-1,1]) {
        piece(person,s*.103,.539,.182,.087,.082,.238,0x353241)
        piece(person,s*.103,.302,.358,.074,.258,.075,0x353241)
        piece(person,s*.103,.08,.401,.078,.07,.13,0x231e22)
        piece(person,s*.199,.852,.103,.074,.198,.08,shirt,-.49)
        piece(person,s*.193,.805,.277,.06,.058,.151,shirt,-.28)
        piece(person,s*.181,.853,.414,.051,.046,.075,skin,-.27)
        for (const q of [-1,1]) {
          if (s<0) piece(person,s*.194+q*.008,.864,.46,.005,.005,.134,0x79422c,.4)
        }
      }
      const head = new T.Group()
      person.add(head)
      head.position.set(0,1.20+(k%3)*.029,.062)
      heads.push(head)
      piece(head,0,0,0,.132,.16,.127,skin)
      piece(head,0,.065,-.035,.141,.148,.136,cut)
      if (k%2) {
        piece(head,0,-.036,-.095,.156,.19,.068,cut)
        piece(head,0,.166,-.066,.081,.082,.091,cut)
      }
      for (const s of [-1,1]) {
        piece(head,s*.119,.014,.023,.025,.059,.053,cut)
        piece(head,s*.124,-.013,.006,.024,.038,.023,skin)
        piece(head,s*.048,.006,.117,.01,.014,.01,0x30241f)
      }
      piece(head,0,-.056,.114,.028,.006,.008,0xa05145)
      piece(head,0,-.016,.117,.018,.025,.019,skin)
    }
  }
  const draw = new T.InstancedMesh(new T.IcosahedronGeometry(1,1), new T.MeshLambertMaterial(), parts.length)
  draw.name='Happy Lamb diners'
  draw.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parts.forEach(({color},i)=>draw.setColorAt(i,new T.Color(color)))
  room.add(draw)
  return time=>{
    heads.forEach((head,i)=>{
      head.rotation.x=.13+.15*Math.sin(time*1.39+i*2.34)
      head.rotation.y=.13*Math.sin(time*.78+i*1.23)
    })
    rig.updateMatrixWorld()
    parts.forEach(({part},i)=>draw.setMatrixAt(i,part.matrixWorld))
    draw.instanceMatrix.needsUpdate=true
  }
}
