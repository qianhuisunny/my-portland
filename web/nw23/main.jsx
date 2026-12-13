import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { walk } from './walk.js'
import { catalog, distance, stops } from './map.js'
import './style.css'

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
        <button className="atlas" onClick={() => show('route')} aria-label="选择步行起点">
          <canvas ref={mini} width="320" height="320" />
          <i>N</i>
          <span>{stop.name === 'Burnside' ? 'W Burnside' : 'NW ' + stop.name}</span>
        </button>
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
        <div className="tips">WASD 移动　 拖动转头　 E 读手记　 H 隐藏界面</div>
      </div>
      <div className="credit">
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          © OpenStreetMap contributors
        </a>
        {' · '}
        <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">
          USGS / Mapzen
        </a>
      </div>
      <dialog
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
            <>
              <h1>探索街区</h1>
              <p>
                {book === 'far'
                  ? '离路线较远，请选一个起点。'
                  : '从 Burnside 到 Lovejoy，沿橙线走约 ' +
                    Math.round(distance) +
                    ' 米。在 Lovejoy 可反向出发。'}
              </p>
              <div className="list starts">
                {stops.map((s) => (
                  <button key={s.key} onClick={() => tour.current.jump(s.key)}>
                    {(s.key === 'burnside' ? 'W ' : 'NW ') + s.name} <Icon type="arrow" />
                  </button>
                ))}
              </div>
              <footer>
                拖动转头，摇杆或 WASD 步行，Shift 快走。按 V 转身，B
                切换白模。街区按地图重建，店面为估算，橱窗仅供外观探索。
              </footer>
            </>
          )}
        </article>
      </dialog>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
