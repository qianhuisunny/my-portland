export function lookAndMove(canvas,on,keys,stick,turn) {
  let drag
  on(canvas,'pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId)
    drag = [e.clientX,e.clientY]
  })
  on(canvas,'pointermove',e=>{
    if (!drag) return
    turn((drag[0]-e.clientX)*.004,(drag[1]-e.clientY)*.004)
    drag = [e.clientX,e.clientY]
  })
  on(canvas,'lostpointercapture',()=>drag=null)
  const pad = document.querySelector('.pad')
  const knob = pad.firstElementChild
  const push = (e) => {
    const box = pad.getBoundingClientRect()
    const x=e.clientX-box.left-box.width/2, y=e.clientY-box.top-box.height/2
    const scale = Math.max(32,Math.hypot(x,y))
    stick[0]=x/scale
    stick[1]=y/scale
    knob.style.transform='translate('+stick[0]*27+'px,'+stick[1]*27+'px)'
  }
  const stop = () => { stick.fill(0); knob.style.transform = '' }
  on(pad,'pointerdown',e=>{pad.setPointerCapture(e.pointerId);push(e)})
  on(pad,'pointermove',e=>{if(pad.hasPointerCapture(e.pointerId)) push(e)})
  on(pad,'lostpointercapture',stop)
  on(window,'blur',()=>{keys.clear();drag=null;stop()})
}
