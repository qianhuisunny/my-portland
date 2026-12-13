import React, { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { init } from './walk.js'
import { stops, length } from './navigation.js'
import '../style.css'
import './style.css'

function Tigard() {
  useEffect(init, [])
  return (
    <main className="tigard">
      <header>
        <small>MY PORTLAND　 /　 TIGARD</small>
        <h1>Washington Square</h1>
        <button data-jump="west">从西门停车区出发 ↗</button>
      </header>
      {stops.map(([key, name]) => (
        <button className="pin" key={key} data-jump={key}>
          {name}
        </button>
      ))}
      <section>
        <button id="north" title="正北俯视">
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
        <button data-jump="bus">公交站</button>
        <button data-jump="court">中庭</button>
        <button data-jump="food">餐饮层</button>
        <button id="walk">步行</button>
      </nav>
      <footer>双击选点步行 · 右键旋转 · 滚轮缩放 · WASD 移动</footer>
      <div id="tour">
        <button id="back">← 地图</button>
        <button id="info" aria-haspopup="dialog" title="地点手记 (E)">
          <strong id="where" />
          <span id="meters" />
        </button>
        <dialog id="story" aria-labelledby="story-title">
          <small />
          <h2 id="story-title" />
          <p />
          <a id="find-shop" target="_blank" rel="noreferrer">
            查看官方导览 ↗
          </a>
          <form method="dialog">
            <button>继续漫步</button>
          </form>
        </dialog>
        <canvas id="mini" width="300" height="300" aria-label="附近路线" />
        <div id="pad" aria-label="方向摇杆" />
        <div id="sample">
          <button data-look="gold">雨后暖光</button>
          <button data-look="white">白模</button>
        </div>
        <dialog id="postcard">
          <img alt="当前街景" />
          <div>
            <button id="dismiss">继续步行</button>
            <a id="save" download="Washington-Square.jpg">
              下载照片 ↓
            </a>
          </div>
        </dialog>
        <div id="guide">
          <button id="auto" title="沿橙线步行，移动即可接手">
            沿线漫步
          </button>
          <button id="choose" aria-expanded="false" aria-controls="stops">
            探索商场 <span id="progress" />⌃
          </button>
          <div id="stops" hidden>
            <p>西门环线 {Math.round(length)} 米 · WASD 移动 · 拖动转头 · E 手记</p>
            {stops.map(([key, name, , , , , , note]) => (
              <button data-jump={key} key={key}>
                <b>{name}</b>
                <span>{note}</span>
              </button>
            ))}
          </div>
        </div>
        <div id="hint">WASD 步行　·　拖动转头　·　E 手记　·　P 拍照</div>
      </div>
      <div id="credit">
        <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
      </div>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<Tigard />)
