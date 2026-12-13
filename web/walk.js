import * as T from 'three'
import data from '../world/map.json'
import roads from '../world/roads.json'

function nearest(x,z,segments){
 let best=Infinity,result
 for(const [[a,b],[c,d]] of segments){
  const u=c-a,v=d-b,t=T.MathUtils.clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1)
  const X=a+t*u,Z=b+t*v,r=Math.hypot(X-x,Z-z)
  if(r<best){best=r;result={x:X,z:Z,r,u,v}}
 }
 return result
}
const edges=p=>p.slice(1).map((b,i)=>[p[i],b])
const lanes=data.filter(([k])=>k==='road'||k==='path').flatMap(([,w,p])=>edges(p))
const blocks=data.filter(([k])=>k==='block').map(([,h,p])=>{
 const x=p.map(a=>a[0]),z=p.map(a=>a[1])
 return [Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z),edges(p)]
})
function clear(x,z){
 if(x< -780||x>1014||z< -998||z>443)return false
 for(const [l,r,t,b,e] of blocks){
  if(x<l-.35||x>r+.35||z<t-.35||z>b+.35)continue
  let inside=false
  for(const [[a,c],[d,f]] of e)
   if((c>z)!=(f>z)&&x<a+(z-c)*(d-a)/(f-c))inside=!inside
  if(inside||nearest(x,z,e).r<.35)return false
 }
 return true
}
export function walker(scene,renderer,ctl,keys,reset){
 const el=renderer.domElement,main=el.parentElement,eye=new T.PerspectiveCamera(65,1,.08,1400)
 const mini=document.querySelector('#mini').getContext('2d'),pos=eye.position
 let yaw,pitch,distance,drag,stick=[0,0],active=false,changed=false
 const sky=new T.Color(0xd2e5ed)
 function start(x,z){
  let p=nearest(x,z,lanes)
  if(!clear(p.x,p.z))p=nearest(x,z,lanes.filter(([a,b])=>clear(...a)&&clear(...b)))
  if(!p||!clear(p.x,p.z))return
  pos.set(p.x,1.82,p.z)
  yaw=Math.atan2(-p.u,-p.v);pitch=-.08;distance=0
  active=changed=true;ctl.enabled=false;keys.clear()
  main.classList.add('walking')
  scene.background=sky;scene.fog=new T.Fog(sky,65,440)
 }
 function stop(){
  if(!active)return
  active=false;ctl.enabled=true;keys.clear();drag=null;stick=[0,0]
  scene.background=scene.fog=null;main.classList.remove('walking')
  reset(pos.x,pos.z)
 }
 document.querySelector('#walk').onclick=()=>start(ctl.target.x,ctl.target.z)
 document.querySelector('#back').onclick=stop
 window.addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
 el.ondblclick=e=>{
  if(active)return
  const ray=new T.Raycaster()
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},ctl.object)
  const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
  if(p)start(p.x,p.z)
 }
 el.onpointerdown=e=>{
  if(active){drag=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)}
 }
 el.onpointermove=e=>{
  if(!drag)return
  yaw-=(e.clientX-drag[0])*.005
  pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.004,-1.4,1.4)
  drag=[e.clientX,e.clientY];changed=true
 }
 el.onlostpointercapture=()=>drag=null
 const pad=document.querySelector('#pad')
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
 pad.onpointermove=e=>{
  if(!pad.hasPointerCapture(e.pointerId))return
  const b=pad.getBoundingClientRect()
  stick=[(e.clientX-b.left-45)/30,(e.clientY-b.top-45)/30]
 }
 pad.onlostpointercapture=()=>stick=[0,0]
 function hud(){
  const {x,z}=pos
  const [name,r]=Object.entries(roads).map(([n,s])=>[n,nearest(x,z,s).r]).sort((a,b)=>a[1]-b[1])[0]
  document.querySelector('#where').textContent=r<19?name:x>475&&z< -370&&x<730&&z> -710?'Canyon Place':'Beaverton'
  document.querySelector('#meters').textContent='视高 1.65 m · 已走 '+distance.toFixed(1)+' m'
  mini.setTransform(2,0,0,2,150-x*2,150-z*2)
  mini.fillStyle='#e7e5dc';mini.fillRect(x-76,z-76,152,152)
  for(const [k,w,p] of data){
   if(!['block','road','green'].includes(k)||!p.some(([a,b])=>Math.abs(x-a)<160&&Math.abs(z-b)<160))continue
   mini.beginPath();for(const a of p)mini.lineTo(...a)
   if(k==='road'){mini.strokeStyle='#a9b6b8';mini.lineWidth=w;mini.stroke()}
   else{mini.fillStyle=k==='block'?'white':'#a8c6a2';mini.fill()}
  }
  mini.setTransform(2,0,0,2,150,150);mini.rotate(-yaw)
  mini.fillStyle='#e45221';mini.beginPath();mini.moveTo(0,-11);mini.lineTo(8,8);mini.lineTo(0,5);mini.lineTo(-8,8);mini.fill()
 }
 window.addEventListener('resize',()=>changed=true)
 return dt=>{
  if(!active)return false
  const k=n=>Number(keys.has(n))
  yaw+=dt*1.7*(k('arrowleft')-k('arrowright'))
  const v=new T.Vector3(k('d')-k('a')+stick[0],0,k('s')-k('w')+k('arrowdown')-k('arrowup')+stick[1])
  if(v.lengthSq()||keys.size){
   v.clampLength(0,1).applyAxisAngle(new T.Vector3(0,1,0),yaw).multiplyScalar(dt*(k('shift')?4:1.45))
   const x=pos.x,z=pos.z
   if(clear(x+v.x,z))pos.x+=v.x
   if(clear(pos.x,z+v.z))pos.z+=v.z
   distance+=Math.hypot(pos.x-x,pos.z-z);changed=true
  }
  if(changed){
   eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix()
   eye.rotation.set(pitch,yaw,0,'YXZ')
   renderer.render(scene,eye);hud();changed=false
  }
  return true
 }
}
