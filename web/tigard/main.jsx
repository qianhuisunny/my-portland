import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { visit } from '../shops/tigard/symposium-coffee-main-street/visit.js'
import { plan } from '../shops/tigard/symposium-coffee-main-street/layout.js'
import '../shops/standalone.css'
import './style.css'

function MainStreet() {
  const canvas=useRef(), walk=useRef()
  const [white,setWhite]=useState(false)
  const [stage,setStage]=useState('loading')
  useEffect(()=>{
    walk.current=visit(canvas.current,setStage,setWhite)
    return ()=>walk.current.dispose()
  },[])
  const [note,action]={
    loading:['正在打开 Main Street…'],
    error:['街区加载失败。','重新载入'],
    explore:['店旁是 Rotary Plaza，沿着露台走回 Main Street 就能找到正门。','回到店前'],
    outside:['12345 SW Main St · 沿着落地窗走进咖啡馆。','进店'],
    back:['欢迎回来。窗边的位子还空着。','进店'],
    inside:['沿着木地板走到吧台，点杯咖啡吧。','去吧台'],
    walk:['沿着过道往里走…'],
    counter:['「想坐一会儿吗？推荐试试今天的拿铁。」','点一杯'+plan.item],
    pour:['咖啡师正在打奶泡、拉花。'],
    ready:['「做好了！窗边正好能看见 Main Street。」','去窗边坐'],
    carry:['端着拿铁，去窗边坐下。'],
    seat:['桌上有一杯刚做好的拿铁。','喝一口'],
    sip:['杯沿的奶泡碰到了鼻尖。'],
    done:['牛奶的甜味慢慢散开。坐在这里，可以看会儿街景。','起身出店'],
    leave:['走回 Main Street…'],
  }[stage]
  const atTable=['seat','done','sip'].includes(stage)
  return <main className={'tigard '+(atTable?'sitting':'')}>
    <canvas ref={canvas} aria-label="Tigard 老城咖啡馆，拖动观察街景" />
    <nav>
      <a href="../../">← 返回地图</a>
      <button onClick={()=>walk.current.toggle()}>{white?'雨后暖光':'白模'}</button>
    </nav>
    <div className="pad" aria-label="移动摇杆"><i /></div>
    <section>
      <div className="title"><b>{plan.name}</b><span>TIGARD · MAIN ST</span></div>
      <p aria-live="polite">{note}</p>
      {action && <button data-action={stage} onClick={()=>walk.current.act()}>{action}</button>}
      {['counter','ready','seat','inside'].includes(stage) &&
        <button className="leave" onClick={()=>walk.current.leave()}>出店</button>}
      <div className="hint">{action && (atTable?'拖动看窗外 · E 继续 · Esc 起身':'WASD 步行 · 拖动环顾 · E 继续')}</div>
    </section>
    <aside>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · 门面及布局为估算</aside>
  </main>
}
createRoot(document.getElementById('root')).render(<MainStreet />)
