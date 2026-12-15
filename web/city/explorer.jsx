import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createJourney } from '../journey/guide.js'
import { WalkMenu } from '../journey/WalkMenu.jsx'

const symbols = {
  map: 'M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2ZM8 3v15M16 6v15',
  steps:
    'M7 3a3 3 0 0 0-3 3.4L5 13l5-1V7a4 4 0 0 0-3-4ZM5.6 16l4.6-.9c.7 4-4 5-4.6.9ZM17 6a3 3 0 0 1 3 3.4L19 16l-5-1v-5a4 4 0 0 1 3-4ZM18.4 19l-4.6-.9c-.7 4 4 5 4.6.9Z',
  pause: 'M8 5v14M16 5v14',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
  close: 'M5 5l14 14M5 19L19 5',
  sun: 'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0Z',
  cube: 'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10',
}
function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={symbols[name]} />
    </svg>
  )
}

// Each entry mounts once, with its own route, journal and local progress.
export function mountExplorer({
  id,
  title,
  area,
  shops,
  stops,
  shopNote,
  startTour,
  kilometres,
  frame,
  scale = 2,
  markers = stops,
  history,
  Merchant,
  Browse,
  credit,
}) {
  const journey = createJourney(id)
  const prefix = 'my-portland.' + id + '.'
  function progress(key, list) {
    if (history) return history.progress(key, list)
    let known
    try {
      known = JSON.parse(localStorage.getItem(prefix + key))
    } catch {}
    return new Set(list.filter((k) => Array.isArray(known) && known.includes(k)))
  }
  function record(set, key, value) {
    if (history) return history.record(set, key, value)
    if (set.has(value)) return
    set.add(value)
    try {
      localStorage.setItem(prefix + key, JSON.stringify([...set]))
    } catch {}
  }
  const seen = progress(
    'stops',
    stops.map((s) => s.id),
  )
  const found = progress(
    'shops',
    shops.map((s) => s.slug),
  )

  function Directory({ tour, land, offRoute }) {
    const chart = useRef()
    const [stores, switchList] = useState(Boolean(Browse) && !offRoute)
    const [query, filter] = useState('')
    useEffect(() => {
      if (chart.current) tour.overview(chart.current, seen)
    }, [stores, tour])
    if (stores && Browse)
      return <Browse tour={tour} found={found} land={land} stations={() => switchList(false)} />
    function choose(e) {
      const b = e.currentTarget.getBoundingClientRect()
      const x = frame[0] + ((e.clientX - b.left) / b.width) * frame[2]
      const z = frame[1] + ((e.clientY - b.top) / b.height) * frame[3]
      const nearest = markers.reduce((a, s) =>
        Math.hypot(s.x - x, s.z - z) < Math.hypot(a.x - x, a.z - z) ? s : a,
      )
      land(nearest.id)
    }
    const matched = shops.filter((s) =>
      [s.name, s.address, s.evidence?.former].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
    )
    return (
      <>
        <small>MY PORTLAND　/　{area}</small>
        <h2>{title}</h2>
        <p>
          {offRoute ? '离路线较远，先选一个起点。' : '点地图上的站点或从列表出发。'}橙线全长 {kilometres}{' '}
          公里。
        </p>
        <div className="atlas">
          <canvas
            ref={chart}
            width={frame[2] * scale}
            height={frame[3] * scale}
            onClick={choose}
            aria-label="沿线地图，点击选取最近的漫步站"
          />
          <div className="index">
            <div className="tabs">
              <button aria-pressed={!stores} onClick={() => switchList(false)}>
                漫步站 {seen.size}/{stops.length}
              </button>
              <button aria-pressed={stores} onClick={() => switchList(true)}>
                发现 {found.size}/{shops.length}
              </button>
            </div>
            {stores && (
              <input
                type="search"
                aria-label="搜索店名、街道或门牌"
                placeholder="搜店名、街道或门牌"
                value={query}
                onChange={(e) => filter(e.target.value)}
              />
            )}
            <div className="list" key={String(stores)}>
              {stores
                ? matched.map((s) => (
                    <button key={s.slug} onClick={() => land('shop-' + s.slug)}>
                      <span>
                        {s.name}
                        <em>{s.address}</em>
                      </span>
                      {found.has(s.slug) ? '✓' : '↗'}
                    </button>
                  ))
                : stops.map((s, i) => (
                    <button key={s.id} onClick={() => land(s.id)}>
                      <i>{i + 1}</i>
                      <span>{s.name}</span>
                      {seen.has(s.id) ? '✓' : '↗'}
                    </button>
                  ))}
              {stores && !matched.length && <p>没有匹配的店铺</p>}
            </div>
          </div>
        </div>
        <p className="hint">走近店面，点店名或按 E 阅读手记。到访和发现保存在本机。</p>
      </>
    )
  }
  function App() {
    const canvas = useRef(),
      mini = useRef(),
      stick = useRef(),
      game = useRef(),
      dialog = useRef()
    const [ready, setReady] = useState(false),
      [error, setError] = useState(false)
    const [hud, update] = useState({ stop: stops[0], dist: 0, road: '', metres: '0.0' })
    const [gold, setGold] = useState(true),
      [walking, setWalking] = useState(false)
    const [panel, setPanel] = useState(''),
      [clean, hide] = useState(false),
      [photo, setPhoto] = useState(null)
    const [profile, meter] = useState('')
    const readButton = useRef()
    const target = hud.shop || (hud.dist < 34 ? hud.stop : null)
    function show(name) {
      if (!game.current) return
      if (name === 'photo') setPhoto(game.current.photo())
      game.current.pause(true)
      setPanel(name)
      dialog.current.showModal()
    }
    function close() {
      dialog.current.close()
    }
    function land(key) {
      if (game.current.go(key)) close()
    }
    useEffect(() => {
      let mounted = true
      startTour(canvas.current, mini.current, stick.current, {
        journey,
        ready: () => setReady(true),
        walking: setWalking,
        gold: setGold,
        profile: meter,
        read: () => readButton.current?.click(),
        places: () => show('map'),
        offRoute: () => show('off'),
        clean: () => hide((s) => !s),
        photo: () => show('photo'),
        position: (h) => {
          if (h.dist < 24) record(seen, 'stops', h.stop.id)
          update(h)
        },
      })
        .then((tour) => {
          if (mounted) game.current = tour
          else tour.dispose()
        })
        .catch((e) => {
          console.error(e)
          setError(true)
        })
      return () => {
        mounted = false
        game.current?.dispose()
      }
    }, [])
    return (
      <main className={clean ? 'clean' : ''}>
        <canvas ref={canvas} className="world" aria-label={title + ' 街区第一人称街景'} />
        {!ready && (
          <div className="loading">
            <small>MY PORTLAND　/　{area}</small>
            <h1>{title}</h1>
            {error ? (
              <>
                <p>街景未能加载，请确认浏览器支持 WebGL 2。</p>
                <button onClick={() => location.reload()}>重新加载</button>
              </>
            ) : (
              <p>正在铺开街区…</p>
            )}
          </div>
        )}
        <div className="hud" hidden={!ready}>
          <button
            className="place"
            ref={readButton}
            disabled={!target}
            onClick={() => {
              if (hud.shop) record(found, 'shops', hud.shop.slug)
              show('story')
            }}
          >
            <div>
              <small>
                {hud.road} · {hud.metres} m {hud.left > 0 ? '· 余 ' + hud.left + ' m' : ''}
              </small>
              <strong>{target?.name || title}</strong>
            </div>
            {target && (
              <b>
                <Icon name="book" />
                <span>E</span>
              </b>
            )}
          </button>
          <WalkMenu journey={journey} toggle={() => game.current?.toggle()}>
            <canvas width="288" height="288" ref={mini} />
          </WalkMenu>
          <div className="mode" aria-label="画面">
            <button aria-pressed={gold} onClick={() => game.current.look(true)}>
              <Icon name="sun" />
              雨后暖光
            </button>
            <button aria-pressed={!gold} onClick={() => game.current.look(false)}>
              <Icon name="cube" />
              白模
            </button>
          </div>
          <div ref={stick} className="stick" aria-label="触控移动摇杆">
            <span />
          </div>
          <nav>
            <button className="walk" aria-pressed={walking} onClick={() => game.current.toggle()}>
              <Icon name={walking ? 'pause' : 'steps'} />
              {walking ? '暂停漫步' : '沿线漫步'}
            </button>
            <button onClick={() => show('map')}>
              <Icon name="map" />
              {Browse ? '本区手记' : '本区地图'}{' '}
              <span>
                {Browse ? found.size : seen.size}/{Browse ? shops.length : stops.length}
              </span>
            </button>
            <button aria-label="拍照" title="拍照 (P)" onClick={() => show('photo')}>
              <Icon name="camera" />
            </button>
          </nav>
          <div className="keys">
            WASD 步行　·　Shift + W 冲刺　·　G 直走　·　拖动转头　·　V 转身　·　H 隐藏
          </div>
          <footer>
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
              © OpenStreetMap contributors
            </a>{' '}
            ·{' '}
            <a
              href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md"
              target="_blank"
              rel="noreferrer"
            >
              USGS / Mapzen
            </a>
            {credit && <> · {credit}</>}
          </footer>
        </div>
        {profile && <output>{profile}</output>}
        <dialog
          ref={dialog}
          className={panel}
          onClose={() => {
            game.current?.pause(false)
            setPanel('')
            setPhoto(null)
          }}
          onClick={(e) => {
            if (e.target === dialog.current) close()
          }}
        >
          <article>
            <button className="close" aria-label="关闭" onClick={close}>
              <Icon name="close" />
            </button>
            {(panel === 'map' || panel === 'off') && (
              <Directory tour={game.current} land={land} offRoute={panel === 'off'} />
            )}
            {panel === 'story' && target && (
              <>
                <small>
                  {hud.shop
                    ? '已发现 ' + found.size + ' / ' + shops.length + (Merchant ? ' 处' : ' 家店')
                    : 'MY PORTLAND　/　街区手记'}
                </small>
                <h2>{target.name}</h2>
                {hud.shop && <address>{hud.shop.address} · Portland, OR</address>}
                <p>{hud.shop ? shopNote(hud.shop) : target.note}</p>
                {hud.shop && Merchant && <Merchant shop={hud.shop} found={found} land={land} />}
                {hud.shop && !Merchant && (
                  <div className="evidence">
                    {hud.shop.kind === 'cart'
                      ? '摊位位置按资料估算'
                      : hud.shop.site
                        ? '店招与橱窗为示意重建'
                        : '按地图记录重建，门面待核实'}{' '}
                    · 营业情况请向店方确认
                  </div>
                )}
                {hud.shop && !Merchant && (
                  <div className="links">
                    {hud.shop.site && (
                      <a target="_blank" rel="noreferrer" href={hud.shop.site}>
                        商户资料 ↗
                      </a>
                    )}
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={
                        'https://www.google.com/maps/search/?api=1&query=' +
                        encodeURIComponent(hud.shop.name + ', ' + hud.shop.address + ', Portland OR')
                      }
                    >
                      在地图查看 ↗
                    </a>
                  </div>
                )}
                <button className="resume" onClick={close}>
                  继续漫步
                </button>
              </>
            )}
            {panel === 'photo' && (
              <>
                <img src={photo} alt="刚刚拍下的街景" />
                <a
                  className="resume"
                  href={photo}
                  download={area.replaceAll(' ', '-') + '-' + hud.stop.id + '.jpg'}
                >
                  保存照片 ↓
                </a>
              </>
            )}
          </article>
        </dialog>
      </main>
    )
  }
  createRoot(document.getElementById('root')).render(<App />)
}
