export function lookAndMove(canvas,on,keys,turn) {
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
  on(window,'blur',()=>{keys.clear();drag=null})
}
