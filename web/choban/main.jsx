import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { visit } from '../shops/beaverton/coffee-cup-choban/visit.js'
import { plan } from '../shops/beaverton/coffee-cup-choban/layout.js'
import './style.css'

function Walk() {
  const canvas = useRef(null)
  const game = useRef(null)
  const [white, setWhite] = useState(false)
  const [{ mode, item, bites, previous }, setVisit] = useState({ mode: 'loading' })
  useEffect(() => {
    game.current = visit(canvas.current, setVisit, setWhite)
    return () => game.current.dispose()
  }, [])
  const title = {
    loading: '咖啡亭准备中…', error: '咖啡亭加载失败', street: '在 Life Time 对面找到小绿房子',
    walking: '沿窗口走近咖啡亭', counter: previous ? '还想再来一份' + previous + '吗？' : '刚烤好的，想尝哪一种？',
    tray: item?.name + ' · 正在装盘', eat: item?.name + '　' + bites + ' / 2', tasting: '品尝中…', done: '慢走，下次见！',
  }[mode]
  const action = (fn, text) => <button onClick={() => game.current[fn]()}>{text}</button>
  return <main>
    <canvas ref={canvas} aria-label="Choban Lane 咖啡亭，拖动观察四周" />
    <nav>
      <a href="../../">← 返回地图</a>
      <button onClick={() => game.current.toggle()}>{white ? '雨后暖光' : '白模'}</button>
    </nav>
    <div className="pad" aria-label="移动摇杆"><i /></div>
    <section>
      <div className="title"><b>Coffee.Cup</b><span>SW CHOBAN LN</span></div>
      <p aria-live="polite">{title}</p>
      {mode === 'error' && <button onClick={()=>location.reload()}>重新加载</button>}
      {mode === 'street' && action('go','去取餐窗')}
      {mode === 'counter' && <div className="bakes">
        {plan.items.map((food, i) => <button key={food.id} data-item={food.id}
          onClick={() => game.current.choose(food.id)}>
          <small>{i+1}　{food.english}</small><strong>{food.name}</strong>
        </button>)}
      </div>}
      {mode === 'eat' && action('taste','尝一口')}
      {mode === 'done' && action('again','再选一份')}
      {['eat','counter','done'].includes(mode) && <button className="leave" onClick={() => game.current.leave()}>离开窗口</button>}
      <div className="hint">{mode === 'street' ? 'WASD 步行 · 拖动转头 · E 前往窗口' : mode === 'counter' ? '游戏试吃 · 无需付款' : item?.note}</div>
    </section>
    <aside>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · 位置及轮廓为估算</aside>
  </main>
}
createRoot(document.getElementById('root')).render(<Walk />)
