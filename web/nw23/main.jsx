import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { walk } from './walk.js'
import { drawPlan, framing } from './plan.js'
import { catalog, distance, avenueLength, stops } from './map.js'
import './style.css'
import { createJourney } from '../journey/guide.js'
import { WalkMenu } from '../journey/WalkMenu.jsx'

const journey = createJourney('nw23')

const storeKey = 'my-portland.nw23.discoveries.v1'
function saved() {
  try {
    const ids = JSON.parse(localStorage.getItem(storeKey) || '[]')
    return new Set(ids.filter((id) => catalog.has(id)))
  } catch {
    return new Set()
  }
}

function Icon({ type }) {
  const paths = {
    book: 'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14',
    map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15',
    play: 'M7 4l12 8-12 8z',
    pause: 'M8 5v14M16 5v14',
    close: 'M5 5l14 14M19 5L5 19',
    marker: 'M12 21s-7-7-7-12a7 7 0 0114 0c0 5-7 12-7 12ZM9 9a3 3 0 106 0 3 3 0 10-6 0',
    sun: 'M7 12a5 5 0 1010 0 5 5 0 10-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12l1 1M5 19l1-1M18 6l1-1',
    model: 'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
  }
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[type]} />
    </svg>
  )
}
function StreetPlan({ stop }) {
  const map = useRef()
  const [index, select] = useState(stops.indexOf(stop))
  const [close, zoom] = useState(index === stops.length - 1)
  const [picks, pick] = useState([])
  const a = stops[index],
    b = stops[index + 1]
  const title = close ? a.name : a.name + ' → ' + b.name
  function show(i, detail) {
    select(Math.min(i, stops.length - (detail ? 1 : 2)))
    zoom(detail)
    pick([])
  }
  useEffect(() => {
    const canvas = map.current
    const resize = new ResizeObserver(() => drawPlan(canvas, a, b, close, picks))
    resize.observe(canvas)
    return () => resize.disconnect()
  }, [a, b, close, picks])
  function measure(e) {
    const { width, height, left, top } = map.current.getBoundingClientRect()
    const p = framing(width, height, a, b, close).meters(e.clientX - left, e.clientY - top)
    pick(picks.length === 1 ? [...picks, p] : [p])
  }
  return (
    <section className="plan" aria-label="街道比例图">
      <div className="plan-tabs">
        <button aria-pressed={!close} onClick={() => show(index, false)}>
          街段
        </button>
        <button aria-pressed={close} onClick={() => show(index, true)}>
          路口
        </button>
      </div>
      <div className="plan-nav">
        <button aria-label="往南一段" disabled={!index} onClick={() => show(index - 1, close)}>
          <Icon type="arrow" />
        </button>
        <div aria-live="polite">
          <b>{title}</b>
          <span>{close ? '路口放大图' : '沿道路中心线 ' + a.leg.toFixed(2) + ' m'}</span>
        </div>
        <button
          aria-label="往北一段"
          disabled={index >= stops.length - (close ? 1 : 2)}
          onClick={() => show(index + 1, close)}
        >
          <Icon type="arrow" />
        </button>
      </div>
      <canvas ref={map} className="plan-map" onClick={measure} aria-label={title + '，北向上，点两处量距'} />
      <div className="measure" aria-live="polite">
        {picks.length === 0
          ? '点选两处，测量图上直线距离'
          : picks.length === 1
            ? '再选一点'
            : '两点直线距离 ' +
              Math.hypot(picks[0][0] - picks[1][0], picks[0][1] - picks[1][1]).toFixed(1) +
              ' m'}
        {picks.length > 0 && <button onClick={() => pick([])}>清除</button>}
      </div>
    </section>
  )
}

function App() {
  const canvas = useRef(),
    mini = useRef(),
    stick = useRef(),
    tour = useRef(),
    dialog = useRef()
  const [view, report] = useState({ stop: stops[8] })
  const [book, setBook] = useState(null)
  const [visited, save] = useState(saved)
  const [offline, setOffline] = useState(false)
  const discoveries = useRef(visited)
  function close() {
    dialog.current.close()
    tour.current?.pause(false)
    setBook(null)
  }
  function show(item) {
    tour.current?.pause(true)
    setBook(item)
    dialog.current.showModal()
    dialog.current.querySelector('article').scrollTop = 0
  }
  function discover(shop) {
    const ids = new Set(discoveries.current).add(shop.id)
    discoveries.current = ids
    save(ids)
    try {
      localStorage.setItem(storeKey, JSON.stringify([...ids]))
      setOffline(false)
    } catch {
      setOffline(true)
    }
    show(shop)
  }
  useEffect(() => {
    tour.current = walk(canvas.current, mini.current, stick.current, report, {
      journey,
      discover,
      close,
      menu: (far) => show(far ? 'far' : 'route'),
    })
    return () => tour.current.dispose()
  }, [])
  const { white, current, walking, focus, stop, remain } = view
  return (
    <main className={focus ? 'focus' : ''}>
      <canvas ref={canvas} className="scene" aria-label="NW 23rd 三维街景" />
      <div className="hud">
        <button className="mast" onClick={() => show('route')} aria-label="探索街区">
          <Icon type="map" />
          <span>
            <small>MY PORTLAND　/　NOB HILL</small>
            <b>NW 23rd Avenue</b>
          </span>
        </button>
        <div className="modes">
          <button aria-pressed={!white} onClick={() => tour.current.look(false)}>
            <Icon type="sun" />
            雨后暖光
          </button>
          <button aria-pressed={!!white} onClick={() => tour.current.look(true)}>
            <Icon type="model" />
            白模
          </button>
        </div>
        <WalkMenu journey={journey} toggle={() => tour.current.toggle()}>
          <canvas ref={mini} width="320" height="320" />
        </WalkMenu>
        <div className="controls">
          <button className="go" aria-pressed={!!walking} onClick={() => tour.current.toggle()}>
            <Icon type={walking ? 'pause' : 'play'} />
            {walking ? '暂停漫步' : '沿线漫步'}
            {walking && remain ? ' · ' + remain + ' m' : ''}
          </button>
          <button className="notes" onClick={() => show('log')}>
            <Icon type="book" />
            手记 {visited.size}/{catalog.size}
          </button>
        </div>
        {current && (
          <button className="callout" onClick={() => discover(current)}>
            <Icon type="marker" />
            {current.name}
            <kbd>E</kbd>
          </button>
        )}
        <div ref={stick} className="stick" role="group" aria-label="步行摇杆">
          <div />
        </div>
        <div className="tips">WASD 步行　Shift + W 冲刺　G 直走　拖动转头　E 手记　H 隐藏</div>
      </div>
      <div className="credit">
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          © OpenStreetMap contributors
        </a>
        {' · '}
        <a
          href="https://www.portlandmaps.com/od/rest/services/COP_OpenData_Transportation/MapServer"
          target="_blank"
          rel="noreferrer"
        >
          City of Portland
        </a>
        {' · '}
        <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">
          USGS / Mapzen
        </a>
      </div>
      <dialog
        className={book === 'route' || book === 'far' ? 'atlas-open' : ''}
        ref={dialog}
        onCancel={close}
        onClick={(e) => {
          if (e.target === dialog.current) close()
        }}
      >
        <article>
          <button className="close" onClick={close} aria-label="关闭">
            <Icon type="close" />
          </button>
          <small>MY PORTLAND　/　NOB HILL</small>
          {book?.id ? (
            <>
              <h1>{book.name}</h1>
              <strong>{book.address} · Portland, OR</strong>
              <p>{book.note}</p>
              <div className="links">
                <a
                  href={
                    'https://www.google.com/maps/search/?api=1&query=' +
                    encodeURIComponent(book.name + ', ' + book.address + ', Portland OR')
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  查看地图 ↗
                </a>
                {book.source && (
                  <a href={book.source} target="_blank" rel="noreferrer">
                    核对来源 ↗
                  </a>
                )}
              </div>
              <footer>
                {offline ? '本次浏览已记录' : '已在本机记录'} · 发现 {visited.size} 家店
              </footer>
            </>
          ) : book === 'log' ? (
            <>
              <h1>商店手记</h1>
              <p>
                对准橱窗，点击店名或按 E 收录手记。已发现 {visited.size} / {catalog.size} 家。
              </p>
              <div className="list">
                {Array.from(visited)
                  .reverse()
                  .map((id) => (
                    <button key={id} onClick={() => show(catalog.get(id))}>
                      {catalog.get(id).name}
                      <Icon type="book" />
                    </button>
                  ))}
              </div>
              {!!visited.size && (
                <button className="more" onClick={() => tour.current.jump('shop-' + [...visited].at(-1))}>
                  回到上次发现的店 <Icon type="arrow" />
                </button>
              )}
              {!visited.size && (
                <button className="more" onClick={() => tour.current.jump('shop-838')}>
                  去看看 Salt &amp; Straw <Icon type="arrow" />
                </button>
              )}
            </>
          ) : (
            <div className="explore">
              <aside>
                <h1>探索街区</h1>
                <p>
                  {book === 'far'
                    ? '离路线较远，请选一个起点。'
                    : 'Burnside 至 Lovejoy 沿街道中心线约 ' +
                      Math.round(avenueLength) +
                      ' 米，沿橙线步行约 ' +
                      Math.round(distance) +
                      ' 米。可从 Lovejoy 反向出发。'}
                </p>
                <div className="list starts">
                  {stops.map((s) => (
                    <button key={s.key} onClick={() => tour.current.jump(s.key)}>
                      {(s.key === 'burnside' ? 'W ' : 'NW ') + s.name} <Icon type="arrow" />
                    </button>
                  ))}
                </div>
                <footer>
                  拖动转头，WASD 步行，Shift + W 冲刺，G 自动直走或停止，V 转身，B
                  切换白模。道路按市府图层重建，局部补线、坡口尺寸和店面为估算。
                </footer>
              </aside>
              <StreetPlan stop={stop} />
            </div>
          )}
        </article>
      </dialog>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
