import * as T from 'three'
import data from '../world/map.json'

export function city(scene){
 const pos=[],colors=[],trees=[]
 function face(c,...pts){
  const col=new T.Color(c)
  for(const i of pts.length===3?[0,1,2]:[0,1,2,0,2,3]){
   pos.push(...pts[i]);colors.push(...col.toArray())
  }
 }
 function line(p,w,h,c,off=0,dash=false){
  for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z,l=Math.hypot(dx,dz)
   if(!l)continue
   const at=(a,b)=>[x+(dx*a-dz*(b+off))/l,h,z+(dz*a+dx*(b+off))/l]
   for(let a=dash?0:-w*.25;a<l;a+=dash?7:l+w){
    const b=dash?Math.min(a+3,l):l+w*.25
    face(c,at(a,-w/2),at(a,w/2),at(b,w/2),at(b,-w/2))
   }
  }
 }
 face(0xe5e2d9,[-4000,0,-4000],[-4000,0,4000],[4000,0,4000],[4000,0,-4000])
 for(const [k,w,p] of data){
  if(k==='tree'){trees.push(p[0]);continue}
  if(k==='road'){
   line(p,w+2,.13,0xfbf9f0);line(p,w,.17,0xa6adb0)
   if(w>=7)line(p,.24,.20,0xfff8e4,0,true)
  }else if(k==='rail'){
   line(p,3,.21,0xc4bfba)
   for(const s of [-.75,.75])line(p,.3,.23,0x727678,s)
  }else if(k==='path')line(p,w,.11,0xfaf8ed)
  else{
   const block=k==='block',y=block?w:{lot:.04,green:.06,water:.08}[k]
   const v=p.slice(1).map(([x,z])=>new T.Vector2(x,z))
   const pt=i=>[v[i].x,y,v[i].y]
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(v,[]))
    face({block:0xfffdf7,green:0xbad1ae,lot:0xc7ccca,water:0x96c6d4}[k],pt(a),pt(c),pt(b))
   if(block)for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],[a,b]=p[i]
    face(0xeeeae2,[x,0,z],[x,y,z],[a,y,b],[a,0,b])
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 const crowns=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:0x95b596,flatShading:true}),trees.length)
 const trunks=new T.InstancedMesh(new T.CylinderGeometry(.22,.3,5,6),new T.MeshLambertMaterial({color:0x867b70}),trees.length)
 trees.forEach(([x,z],i)=>{
  const r=2+i%9*.23
  crowns.setMatrixAt(i,new T.Matrix4().makeScale(r,r*1.2,r).setPosition(x,r+2,z))
  trunks.setMatrixAt(i,new T.Matrix4().makeTranslation(x,2.5,z))
 })
 crowns.castShadow=true;scene.add(crowns,trunks)
}
