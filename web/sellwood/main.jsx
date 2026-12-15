import React, { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { stops, length } from './district.js'
import { explore } from './walk.js'
import '../style.css'
import './sellwood.css'

function Sellwood() {
  useEffect(explore, [])
  return (
    <main className="walking">
      <canvas id="street" aria-label="Sellwood 三维街景，拖动看四周，WASD 步行" />
      <div id="tour">
        <button id="back" aria-haspopup="dialog">
          <small>MY PORTLAND</small>Sellwood <span>⌖</span>
        </button>
        <button id="info" title="阅读手记 (E)" aria-haspopup="dialog">
          <strong id="where" />
          <span id="meters" />
        </button>
        <dialog id="story" aria-labelledby="story-title">
          <small />
          <h2 id="story-title" />
          <p />
          <a id="find-shop" target="_blank" rel="noreferrer">
            在 Google 地图查看 ↗
          </a>
          <a id="source" target="_blank" rel="noreferrer">
            地点资料 ↗
          </a>
          <form method="dialog">
            <button>继续漫步</button>
          </form>
        </dialog>
        <dialog id="plan" aria-label="Sellwood 步行地图">
          <form method="dialog">
            <b>Sellwood</b>
            <button>继续步行</button>
          </form>
          <canvas id="area" width="860" height="1150" aria-label="点击街道选择步行起点" />
          <p>点街道出发 · 橙线约 {Math.round(length)} 米 · 北向上</p>
        </dialog>
        <dialog id="postcard">
          <img alt="当前街景" />
          <div>
            <form method="dialog">
              <button>继续步行</button>
            </form>
            <a id="save" download="Sellwood.jpg">
              下载照片 ↓
            </a>
          </div>
        </dialog>
        <canvas id="mini" width="300" height="300" aria-label="附近街道" />
        <div id="sample">
          <button data-look="gold" aria-pressed="true">
            雨后暖光
          </button>
          <button data-look="white" aria-pressed="false">
            白模
          </button>
        </div>
        <div id="pad" aria-label="拖动摇杆步行" />
        <div id="guide">
          <button id="auto" title="移动即可接手">
            沿线漫步
          </button>
          <button id="choose" aria-expanded="false" aria-controls="stops">
            探索街区 <span id="progress" /> ⌃
          </button>
          <div id="stops" aria-label="步行起点" hidden>
            <p id="route">从图书馆到 Umatilla · {Math.round(length)} 米</p>
            {stops.map(([key, name, , , , , note]) => (
              <button key={key} data-place={key}>
                <b>{name}</b>
                <span>{note}</span>
              </button>
            ))}
          </div>
        </div>
        <div id="keys">WASD 步行　拖动转头　E 手记　P 拍照　H 隐藏</div>
      </div>
      <div id="credit">
        <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> ·{' '}
        <a href="https://gis-pdx.opendata.arcgis.com/">City of Portland</a> ·{' '}
        <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">USGS / Mapzen</a>
      </div>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<Sellwood />)
