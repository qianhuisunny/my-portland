import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { visit } from '../shops/tigard/symposium-coffee-main-street/visit.js'
import { plan } from '../shops/tigard/symposium-coffee-main-street/layout.js'
import '../shops/standalone.css'
import './style.css'

import { text as t, getLanguage, onLanguageChange } from '../language.js'
import { LanguageToggle } from '../LanguageToggle.jsx'

function MainStreet() {
  const canvas=useRef(), walk=useRef()
  const [stage,setStage]=useState('loading')
  const language=useSyncExternalStore(onLanguageChange,getLanguage)
  useEffect(()=>{document.documentElement.lang=language},[language])
  useEffect(()=>{
    walk.current=visit(canvas.current,setStage)
    return ()=>walk.current.dispose()
  },[])
  const [note,action]={
    loading:[t('正在打开 Main Street…','Opening Main Street…')],
    error:[t('街区加载失败。','Could not load the neighborhood.'),t('重新载入','Reload')],
    explore:[t('从 Rotary Plaza 沿露台走回 Main Street 就能找到正门。','Follow the patio from Rotary Plaza to the entrance on Main Street.'),t('回到店前','Return to the entrance')],
    outside:[t('12345 SW Main St · 木门就在深绿色挑檐下。','12345 SW Main St · Look for the wood door under the green canopy.'),t('进店','Enter')],
    back:[t('欢迎回来，窗边的位子还空着。','Welcome back. The window seat is free.'),t('进店','Enter')],
    inside:[t('绕过木梯，右边的糕点柜旁就能点单。','Order beside the pastry case to the right of the ladder.'),t('去吧台','Walk to the counter')],
    walk:[t('走向糕点柜旁的收银台…','Walking to the register beside the pastry case…')],
    counter:[t('「来杯热拿铁吗？点好以后到左边的圆台取。」','“A hot latte? Pick it up at the round counter on your left.”'),t('点一杯'+plan.item,'Order a hot latte')],
    pickup:[t('沿吧台转过弯，去圆台取咖啡。','Walking around the corner to the pickup counter…')],
    pour:[t('咖啡师正在倒奶、拉花。','The barista pours a rosetta into your latte.')],
    ready:[t('「拿铁好了！窗边正好能看见 Main Street。」','“Your latte is ready! The window seat looks out on Main Street.”'),t('去窗边坐','Take the window seat')],
    carry:[t('端着拿铁，走向窗边。','Carrying your latte to the window…')],
    seat:[t('桌上有一杯刚做好的拿铁。','Your latte is on the table.'),t('喝一口','Take a sip')],
    sip:[t('杯沿的奶泡碰到了鼻尖。','The foam tickles your nose.')],
    done:[t('慢慢喝，看一会儿街景。','Enjoy the view of Main Street.'),t('起身出店','Stand up and leave')],
    leave:[t('走回 Main Street…','Walking back to Main Street…')],
  }[stage]
  const seated=['seat','done','sip'].includes(stage)
  return <main className="tigard">
    <canvas ref={canvas} aria-label={t('拖动环顾 Tigard 老城咖啡馆','Drag to look around Symposium Coffee in Tigard')} />
    <nav>
      <a href="../../">{t('← 回地图','← Map')}</a>
      <LanguageToggle />
    </nav>
    <section>
      <div className="title"><b>{plan.name}</b><span>TIGARD · MAIN ST</span></div>
      <p aria-live="polite">{note}</p>
      {action && <button data-action={stage} onClick={()=>walk.current.act()}>{action}</button>}
      {['counter','ready','seat','inside'].includes(stage) &&
        <button className="leave" onClick={()=>walk.current.leave()}>{t('出店','Leave')}</button>}
      <div className="hint">{action && (seated?t('拖动看窗外 · E 继续 · Esc 起身','Drag to look · E to continue · Esc to stand'):t('WASD 步行 · 拖动环顾 · E 继续','WASD to move · Drag to look · E to continue'))}</div>
    </section>
    <aside>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · {t('门面及布局为估算','Approximate dimensions')}</aside>
  </main>
}
createRoot(document.getElementById('root')).render(<MainStreet />)
