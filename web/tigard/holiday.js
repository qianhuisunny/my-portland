// Center Court at the holidays. Built only when visiting the memory stop.
// Measurements and set dressing are artistic estimates. No photo textures.
import * as T from 'three'
import { half, randomStream } from '../city/kit.js'

const gold = 0xe7a526, vermilion = 0xaa1021, moss = 0x82a124,
 forest = 0x0e3e30, steel = 0xa5b4b0, snow = 0xf5f1e8
const sides = [-1,1]
const turn = Math.PI * 2
const arcPoint = (r,t)=>[Math.sin(t)*r,Math.cos(t)*r]

// Local XY plane, angle measured clockwise from the crown. These are solid
// pieces with rolled edges and their own side faces, including the letter
// counters, gear cut-outs and the underside of the arch.
function brasswork(root,x,y,z){
 const vertices=[], colors=[], tint=new T.Color()
 function stamp(shape,color,depth,dx,dy,dz,angle=0,scale=1,bevel=.008){
   const g=new T.ExtrudeGeometry(shape,{
     depth:depth/scale,curveSegments:8,steps:1,
     bevelThickness:bevel/scale,bevelSize:bevel/scale,bevelSegments:2
   })
   g.scale(scale,scale,scale)
   g.rotateZ(-angle)
   g.translate(x+dx,y+dy,z+dz)
   const coords=g.attributes.position.array
   tint.set(color)
   for(let i=0;i<coords.length;i+=3){
     vertices.push(coords[i],coords[i+1],coords[i+2])
     colors.push(tint.r,tint.g,tint.b)
   }
   g.dispose()
 }
 function band(inner,outer,start,end,color,dz,depth,bevel=.009){
   const p=new T.Shape()
   p.moveTo(...arcPoint(outer,start))
   p.absarc(0,0,outer,half-start,half-end,true)
   p.lineTo(...arcPoint(inner,end))
   p.absarc(0,0,inner,half-end,half-start,false)
   p.closePath()
   stamp(p,color,depth,0,0,dz,0,1,bevel)
 }
 band(1.424,2.062,-half,half,gold,-.181,.381,.016)
 band(1.509,1.971,-half,half,moss,.198,.019)
 band(1.446,1.468,-half,half,0xffcc4a,.208,.034)
 band(2.011,2.043,-half,half,0xffcb32,.205,.034)
 // Copper gears. Each has five lobes of actual negative space.
 function gear(radius,teeth,angle,base,color){
   const wheel=new T.Shape()
   for(let j=0;j<teeth*4;j++){
     const xy=arcPoint(j%4<2?radius:radius*.874,j*turn/(teeth*4))
     if(!j)wheel.moveTo(...xy)
     else wheel.lineTo(...xy)
   }
   wheel.closePath()
   for(let i=0;i<5;i++){
     const a=i*turn/5+angle, h=new T.Path()
     h.moveTo(...arcPoint(radius*.227,a))
     h.bezierCurveTo(...arcPoint(radius*.65,a-.679),...arcPoint(radius*.736,a-.467),...arcPoint(radius*.747,a))
     h.bezierCurveTo(...arcPoint(radius*.736,a+.467),...arcPoint(radius*.65,a+.679),...arcPoint(radius*.227,a))
     h.closePath()
     wheel.holes.push(h)
   }
   const [u,v]=arcPoint(1.832,angle)
   stamp(wheel,color,.095,u,v,base,-angle,1,.007)
   const hub=new T.Shape()
   hub.absarc(0,0,.154*radius,0,turn,false)
   stamp(hub,gold,.049,u,v,base+.112,0,1,.011)
 }
 gear(.429,15,-.826,.264,0xd58b24)
 gear(.383,14,.978,.288,0xe09e2b)
 gear(.467,16,-1.465,.216,0xab2530)
 gear(.482,16,1.479,.216,0xb81e1c)

 // A separate gilded ribbon holds the six raised red serif letters.
 const first=-.402, last=.743
 band(1.968,2.477,first,last,0xf2b528,.059,.235,.021)
 for(const a of [first,last]){
   const tab=new T.Shape()
   tab.absarc(0,0,.2544,0,turn,false)
   stamp(tab,0xf2b528,.235,...arcPoint(2.222,a),.059,0,1,.019)
 }
 // Paths are in a hand-lettered, 100-unit cap-height coordinate system.
 const S=new T.Shape()
 S.moveTo(67,95)
 S.bezierCurveTo(46,105,4,104,4,75)
 S.bezierCurveTo(4,39,55,53,55,25)
 S.bezierCurveTo(55,5,17,3,12,33)
 S.lineTo(3,33);S.lineTo(3,6)
 S.bezierCurveTo(21,-6,74,-6,74,28)
 S.bezierCurveTo(74,65,22,55,22,77)
 S.bezierCurveTo(22,96,55,94,59,72)
 S.lineTo(67,72);S.closePath()
 const a=new T.Shape()
 a.moveTo(63,11);a.lineTo(63,47)
 a.bezierCurveTo(63,81,7,78,6,54)
 a.bezierCurveTo(6,37,32,43,21,56)
 a.bezierCurveTo(27,67,46,63,46,46)
 a.lineTo(46,41)
 a.bezierCurveTo(-17,43,-6,-20,47,5)
 a.lineTo(49,0);a.lineTo(70,0);a.lineTo(70,9);a.closePath()
 const counter=new T.Path()
 counter.moveTo(46,33);counter.lineTo(46,16)
 counter.bezierCurveTo(20,0,7,30,46,33);counter.closePath()
 a.holes.push(counter)
 const n=new T.Shape()
 n.moveTo(0,0);n.lineTo(0,9);n.lineTo(9,10);n.lineTo(9,59);n.lineTo(0,60)
 n.lineTo(0,68);n.lineTo(24,71);n.lineTo(25,61)
 n.bezierCurveTo(46,83,72,68,70,43)
 n.lineTo(70,10);n.lineTo(78,9);n.lineTo(78,0);n.lineTo(44,0);n.lineTo(44,9)
 n.lineTo(53,10);n.lineTo(53,44)
 n.bezierCurveTo(53,68,26,60,26,46)
 n.lineTo(26,10);n.lineTo(35,9);n.lineTo(35,0);n.closePath()
 const t=new T.Shape()
 t.moveTo(12,27);t.lineTo(12,59);t.lineTo(1,59);t.lineTo(1,68)
 t.bezierCurveTo(13,69,17,77,18,90)
 t.lineTo(29,90);t.lineTo(29,69);t.lineTo(49,69);t.lineTo(49,58)
 t.lineTo(29,58);t.lineTo(29,23);t.bezierCurveTo(29,7,39,9,44,23)
 t.lineTo(52,20);t.bezierCurveTo(47,-9,11,-8,12,27);t.closePath()
 const H=new T.Shape()
 for(const [i,[u,v]] of [[0,0],[0,10],[11,10],[11,90],[0,90],[0,100],[40,100],[40,90],[29,90],[29,57],[68,57],[68,90],[57,90],[57,100],[97,100],[97,90],[86,90],[86,10],[97,10],[97,0],[57,0],[57,10],[68,10],[68,45],[29,45],[29,10],[40,10],[40,0]].entries()) {
    if(i===0)H.moveTo(u,v)
    else H.lineTo(u,v)
 }
 H.closePath()
 const Q=new T.Shape()
 Q.absellipse(45,51,44,50,0,turn,false)
 const eye=new T.Path()
 eye.absellipse(45,51,25,39,0,turn,true)
 Q.holes.push(eye)
 const tail=new T.Shape()
 tail.moveTo(42,29);tail.lineTo(53,32);tail.quadraticCurveTo(73,-5,93,-2)
 tail.lineTo(93,-13);tail.quadraticCurveTo(61,-15,42,29);tail.closePath()
 const letters=[[S,74],[a,70],[n,78],[t,50],[a,70],[null,19],[H,97],[Q,90]]
 let origin=first-.024
 const scale=.00429
 for(const [letter,width] of letters){
   const phi=origin+width*scale/4.383
   if(letter){
     const [u,v]=arcPoint(2.018,phi)
     const x0=u-width*scale*.5*Math.cos(phi),y0=v+width*scale*.5*Math.sin(phi)
     for(const part of letter===Q?[Q,tail]:[letter]){
       stamp(part,0xffdb69,.016,x0,y0,.325,phi,scale,.012)
       stamp(part,0xb0101c,.06,x0,y0,.351,phi,scale,.004)
     }
   }
   origin+=(width+7)*scale/2.19
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 const metal=new T.MeshPhongMaterial({vertexColors:true,specular:0xffdf9d,shininess:68,emissive:0x281609})
 const mesh=new T.Mesh(g,metal)
 mesh.castShadow=true
 root.add(mesh)
 root.userData.metal=metal
}

function parcel(f,t,y,s,size,color){
 const h=size*.853
 f.box(color,t,y+h*.5,s,size,h,size*.856)
 f.box(color,t,y+h-.043,s,size+.031,.112,size*.856+.023)
 for(const k of sides){
    f.box(gold,t,y+h*.5,s+k*size*.439,size*.13,h+.019,.032)
    f.box(gold,t+k*size*.51,y+h*.5,s,.031,h+.019,size*.132)
    f.detail('loop',gold,t+k*size*.112,y+h+.05,s,size*.28,size*.147,.131,k*.43)
 }
 f.box(gold,t,y+h+.007,s,size+.033,.021,size*.133)
 f.box(gold,t,y+h+.007,s,size*.134,.021,size*.868)
}

function fir(f,t,s,h,r){
 const pine=[0x1d4b29,0x083820,0x316236,0x1c5133,0x103c28]
 const orbs=[0xab1826,0xc18e2b,0xf3c945,0xc7cfd0,0x65974b,0xf3efdb]
 f.rod(0x643922,t,.351,s,.109,.64)
 f.detail('sphere',snow,t,.179,s,h*.507,.211,h*.469)
 for(let j=0;j<8;j++){
   const top=h*(.337+j*.094)
   const width=h*(.543-.054*j)
   f.detail('fir',pine[j%5],t,top-h*.126,s,width,h*.265,width)
   for(let i=0;i<13;i++){
     const a=i*2.3999+j*.59
     const radius=width*(.289+r()*.13)
     const x=t+radius*Math.cos(a),z=s+radius*Math.sin(a)
     const y=top-h*.186+r()*.067
     f.detail('pearl',pine[(i+j)%5],x,y,z,width*.397,h*.115,width*.226,a,-.286)
     if(i%3===1){
       const d=.068+r()*.107
       f.detail('sphere',orbs[(i+j*2)%6],x+Math.cos(a)*.103,y,z+Math.sin(a)*.103,d,d,d)
     }else f.part('bulb',i%2?0xffd882:0xfff2c4,x+Math.cos(a)*.123,y+.024,z+Math.sin(a)*.123,.035,.041,.035)
   }
 }
 f.detail('sphere',gold,t,h+.006,s,.152,.153,.152)
 f.part('bulb',0xffedb1,t,h+.095,s,.044,.047,.044)
}

// A slim, gently waving metal fence. Each post, foot and top rail is
// visible in silhouette from either side of the installation.
function fence(f,t,s,w){
 const spans=Math.ceil(w/1.46)
 const height=(x)=>.979+.064*Math.sin(turn*x*spans+.25)
 const count=spans*9
 f.box(steel,t,.17,s,w,.049,.047)
 for(let i=0;i<=count;i++){
   const u=t+w*(i/count-.5),top=height(i/count)
   const post=i%9===0
   f.rod(steel,u,(.152+top)/2,s,post ? .043 : .019,top-.152)
   if(post){
     f.box(steel,u,.104,s,.112,.041,.367)
     f.box(steel,u,.141,s,.077,.128,.084)
     f.detail('sphere',steel,u,top,s,.073,.073,.073)
   }
   if(i)for(const offset of [0,.129])f.link(steel,.023,
     [u-w/count,height((i-1)/count)-offset,s],[u,top-offset,s])
 }
}

function chair(f){
 // Green velvet settee with brass piping and a semicircular crest.
 f.detail('cushion',vermilion,0,.421,0,1.671,.327,.859)
 f.detail('cushion',forest,0,.622,.081,1.47,.154,.749)
 f.detail('cushion',gold,0,1.003,-.363,1.644,1.278,.163)
 f.detail('cushion',forest,0,1.001,-.293,1.567,1.207,.149)
 f.detail('sphere',vermilion,0,1.592,-.304,1.751,.411,.242)
 for(const k of sides){
   f.rod(gold,k*.821,.749,.396,.126,.639)
   f.box(vermilion,k*.804,.837,0,.152,.264,.822)
   f.detail('sphere',gold,k*.822,1.065,.396,.191,.199,.181)
   for(const j of sides)f.rod(gold,k*.719,.212,.303*j,.094,.25)
 }
 for(const i of [-1,0,1])for(const y of [.964,1.229])
   f.part('tire',0xd8b65d,i*.393,y,-.21,.038,.038,.029)
 for(let i=0;i<5;i++)parcel(f,(i-2)*.296,1.74,-.417,.194+.025*(i%3),i%2?0xb10d21:0xc75137)
}

export function holiday(root,batch){
 const f=batch.frame(2.86,0),r=randomStream(1201)
 brasswork(root,2.86,1.229,3.411)
 f.box(0xd7cbc0,0,.061,0,6.41,.074,7.79)
 f.box(0x884234,0,.106,0,5.823,.027,7.294)
 f.box(0xbfb8a6,0,.125,.31,5.69,.018,6.534)
 for(const k of sides){
   f.box(0x7d502b,k*1.747,.701,3.406,.524,1.171,.392)
   f.box(gold,k*1.747,.682,3.414,.569,1.233,.418)
   f.box(moss,k*1.747,.699,3.424,.421,1.202,.427)
   f.detail('round',vermilion,k*1.854,.224,3.299,1.031,.243,.964)
   f.detail('round',gold,k*1.854,.379,3.301,.984,.074,.915)
   f.detail('taper',0xd4ad79,k*1.854,.743,3.301,.596,.698,.612)
   f.detail('cushion',vermilion,k*1.941,1.23,3.633,.988,.792,.129)
   f.box(gold,k*1.941,1.23,3.704,.842,.581,.026)
   f.sign('SANTA   PHOTOS',k*1.941,1.286,3.723,.806,.428,'#163d2a','#fcf1db')
   f.box(0x184834,k*1.941,1.037,3.727,.8,.094,.029)
   for(let i=-3;i<=3;i++)f.part('bulb',0xfde5a8,k*1.941+i*.129,1.547,3.709,.024,.024,.031)
   fence(batch.frame(2.86+k*3.137,0,half),0,0,7.652)
   fence(f,k*2.287,3.826,1.701)
 }
 fence(f,0,-3.829,6.312)
 // Small brass curls spiral across the green fascia, within the arch.
 for(let i=-14;i<=14;i++){
   const a=i*.103
   for(const [j,radius] of [1.617,1.832].entries()){
     const [t,y]=arcPoint(radius,a+j*.047)
     f.detail('loop',0xa0b53d,t,1.229+y,3.637,.136,.133,.035)
     f.detail('pearl',0xc7d16a,t+.023,1.262+y,3.645,.034,.031,.014)
   }
 }
 f.box(0x1a4826,.727,1.213,-2.932,4.131,2.214,.442)
 f.box(0xd9b69d,.628,1.619,-3.24,4.726,3.027,.173)
 f.veneer('brick',0xb66152,.628,1.62,-3.147,4.679,2.982)
 f.box(snow,.621,3.157,-3.24,4.852,.107,.249)
 f.print('winter-art',.627,2.698,-3.141,1.362,.645)
 chair(batch.frame(3.834,-.16,half))
 for(const [t,s,h] of [[-2.362,-2.941,2.622],[-2.427,-1.21,2.11],[-2.368,.364,2.754],
    [-2.529,1.698,1.666],[2.33,-1.737,2.176],[2.36,.374,2.481],[2.356,2.027,2.095],
    [-.524,-2.056,1.861]]){
   fir(f,t,s,h,r)
   for(let j=0;j<2;j++)parcel(f,t+(t<0 ? .47 : -.47),.136,s+j*.371-.158,.353+.136*r(),j===0?0xc42724:0x1f7446)
 }
}
