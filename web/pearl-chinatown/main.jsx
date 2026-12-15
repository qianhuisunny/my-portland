import React, { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { places, shops } from '../../world/pearl-chinatown/places.js'
import { track } from './district.js'
import { start } from './walk.js'
import '../style.css'
import './style.css'
import { createJourney } from '../journey/guide.js'
import { WalkMenu } from '../journey/WalkMenu.jsx'

const journey = createJourney('pearl-chinatown')

function App() {
  useEffect(() => start(journey), [])
  return (
    <main className="walking">
      <canvas id="world" aria-label="Pearl District 和 Old Town Chinatown 三维街景" />
      <header>
        <small>MY PORTLAND</small>
        <h1>
          Pearl District
          <br />
          Old Town Chinatown
        </h1>
        <button id="begin">从 Powell’s 出发 ↗</button>
      </header>
      {places.map((p) => (
        <button className="pin" data-jump={p.id} key={p.id}>
          {p.name}
        </button>
      ))}
      <section>
        <button id="north" aria-label="正北俯视">
          <span id="needle">▲</span>N
        </button>
        <button id="plus" aria-label="放大">
          +
        </button>
        <button id="minus" aria-label="缩小">
          −
        </button>
      </section>
      <nav>
        <button data-area="west">Pearl</button>
        <button data-area="east">Chinatown</button>
        <button data-area="all">全景</button>
        <button id="walk">步行</button>
      </nav>
      <aside />
      <footer>双击选点步行 · 右键旋转 · 滚轮缩放</footer>
      <div id="tour">
        <button id="back">街区地图</button>
        <button id="ruler" aria-haspopup="dialog" aria-controls="survey">
          街口标尺
        </button>
        <dialog id="survey" aria-labelledby="surveyTitle">
          <form method="dialog">
            <strong id="surveyTitle">Powell’s · 街口标尺</strong>
            <output aria-live="polite" />
            <button
              type="button"
              id="measure-doors"
              title="量取 Powell’s 主入口和 Shake Shack 入口间的直线距离"
            >
              量两店间距
            </button>
            <button type="button" id="clear-ruler">
              清除
            </button>
            <button>关闭</button>
          </form>
          <canvas aria-label="Powell’s 街块平面图，正北朝上，点选两点查看直线距离" />
          <p>
            街长按路口中心距计算。<b>绿色</b>为路缘间距，黑线为两排车架区之间的净宽。红点为估算门位。
          </p>
        </dialog>
        <button id="info" title="阅读手记 (E)" aria-haspopup="dialog">
          <strong id="where" />
          <span id="meters" />
        </button>
        <div id="sample">
          <button data-look="gold">雨后暖光</button>
          <button data-look="white">白模</button>
        </div>
        <WalkMenu journey={journey} toggle={() => document.getElementById('auto').click()}>
          <canvas id="mini" width="300" height="300" />
        </WalkMenu>
        <div id="pad" role="group" aria-label="拖动摇杆步行" />
        <div id="guide">
          <button id="auto" aria-pressed="false">
            沿线漫步
          </button>
          <button id="choose" aria-expanded="false" aria-controls="stops">
            本区足迹 <span id="progress" /> ⌃
          </button>
          <div id="stops" hidden>
            <p>选择起点 · 橙线全长 {(track.metres / 1000).toFixed(2)} 公里</p>
            {places.map((p) => (
              <button key={p.id} data-jump={p.id}>
                <b>{p.name}</b>
                <span>{p.subtitle}</span>
              </button>
            ))}
            <p id="journal" />
            {shops.map((s) => (
              <button key={s.id} data-jump={'shop-' + s.id}>
                <b>{s.name}</b>
                <span>{s.address}</span>
              </button>
            ))}
          </div>
        </div>
        <div id="controls">WASD 步行 · Shift + W 冲刺 · G 直走 · 拖动转头 · E 手记 · P 照片</div>
        <dialog id="story" aria-labelledby="story-title">
          <small />
          <h2 id="story-title" />
          <p />
          <a id="find-shop" target="_blank" rel="noreferrer">
            在地图查看 ↗
          </a>
          <form method="dialog">
            <button>继续漫步</button>
          </form>
        </dialog>
        <dialog id="postcard">
          <img alt="街区漫步照片" />
          <div>
            <button id="dismiss">继续步行</button>
            <a id="save" download>
              下载照片 ↓
            </a>
          </div>
        </dialog>
      </div>
      <div id="credit">
        <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
        {' · '}
        <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">USGS / Mapzen</a>
        {' · '}
        <a href="https://www.portlandmaps.com/od/rest/services/COP_OpenData_Transportation/MapServer">
          City of Portland
        </a>
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
