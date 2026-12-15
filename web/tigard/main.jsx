import React, { useEffect, useState } from 'react'
import { Diary } from './Diary.jsx'
import { createRoot } from 'react-dom/client'
import { init } from './walk.js'
import { length } from './navigation.js'
import '../style.css'
import { entries, filters, landmarks, targetKey, wing, status, accessible } from './finder.js'
import './style.css'

function Directory() {
  return (
    <dialog id="directory" aria-labelledby="directory-title">
      <div className="dir-side">
        <div className="dir-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 1 39 20 20 39 1 20Z M6 24 14 16 26 32 M10 28 14 24 20 32 M19 19 25 13 34 22 M23 24 26 21 30 25" />
          </svg>
        </div>
        <strong>
          Washington
          <br />
          Square
        </strong>
        <small>TIGARD · OREGON</small>
        <div className="facets" role="group" aria-label="筛选">
          {filters.map((f) => (
            <button key={f} aria-pressed={f === '全部'} data-facet={f}>
              {f === '全部' ? '全部商店' : f}
              {f === '已发现' && <span id="progress" />}
              <i aria-hidden="true">›</i>
            </button>
          ))}
        </div>
        <button data-target="food" className="renovation">
          <span>2F　餐饮区装修中</span>
          <span>查看围挡外环廊　↗</span>
        </button>
      </div>
      <div className="dir-main">
        <div className="directory-top">
          <h2 id="directory-title">
            商场导览 <small>Directory</small>
          </h2>
          <form method="dialog">
            <button aria-label="关闭商场导览">×</button>
          </form>
        </div>
        <label className="lookup">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            width="21"
            height="21"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
          >
            <circle cx="10" cy="10" r="6.6" />
            <path d="m15 15 6 6" />
          </svg>
          <input type="search" placeholder="搜店名、区域或入口" aria-label="店名、区域或入口" />
        </label>
        <output aria-live="polite" />
        <ul>
          {entries.map((s) => (
            <li key={targetKey(s)} className={s.landmark ? 'landmark' : accessible(s) ? 'enterable' : ''}>
              <button data-target={targetKey(s)}>
                {s.landmark ? (
                  <span className="symbol" aria-hidden="true">
                    ⌖
                  </span>
                ) : (
                  <canvas width="172" height="88" aria-hidden="true" />
                )}
                <span className="dir-name">
                  <b>{s.name}</b>
                  <span>{s.landmark ? s.note : '1F　' + wing(s)}</span>
                </span>
                <span className="dir-type">{s.landmark ? '前往' : status(s)}</span>
                <span className="go" aria-hidden="true">
                  ↗
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p>选择店铺到门口　·　W 前进　·　E 查看手记　·　Esc 关闭</p>
      </div>
    </dialog>
  )
}
function Tigard() {
  const [visit, setVisit] = useState(null)
  useEffect(() => init(setVisit), [])
  return (
    <main className="tigard">
      <header>
        <small>MY PORTLAND　 /　 TIGARD</small>
        <h1>Washington Square</h1>
        <button data-jump="court">从商场中庭出发 ↗</button>
      </header>
      {landmarks
        .filter((s) => s.key !== 'holiday')
        .map(({ key, name }) => (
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
      <Directory />
      {visit && <Diary {...visit} dismiss={() => setVisit(null)} />}
      <nav>
        <button id="map-search" aria-haspopup="dialog">
          商场导览　F
        </button>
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
          <div id="frontage" />
          <a id="find-shop" target="_blank" rel="noreferrer">
            查看官方导览 ↗
          </a>
          <form method="dialog">
            <button>继续漫步</button>
          </form>
        </dialog>
        <canvas id="mini" width="300" height="300" aria-label="附近路线" />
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
          <button
            id="search"
            aria-haspopup="dialog"
            aria-controls="directory"
            title={'商场导览 · 西门环线 ' + Math.round(length) + ' 米'}
          >
            <svg
              viewBox="0 0 20 20"
              width="16"
              height="16"
              stroke="currentColor"
              strokeWidth="1.7"
              fill="none"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="6" height="6" rx="1" />
              <rect x="12" y="2" width="6" height="6" rx="1" />
              <rect x="2" y="12" width="6" height="6" rx="1" />
              <rect x="12" y="12" width="6" height="6" rx="1" />
            </svg>
            商场导览 <span lang="en">Directory</span> <kbd>F</kbd>
          </button>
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
