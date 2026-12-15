import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { getLanguage, onLanguageChange, text as t } from '../language.js'
import { bookmark } from './guide.js'
import { cityURL, districts, lucky, trips, walks, walkURL } from './routes.js'
import './walk.css'

const icons = {
  dice: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM7.5 7.5h.4m4 4.5h.4m4.1 4.5h.4',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  route: 'M8 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm0 0h9a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h9m-1-3 4 3-4 3',
  close: 'M6 6l12 12M18 6 6 18',
  arrow: 'M12 21V3M5 10l7-7 7 7',
  next: 'm9 5 7 7-7 7',
  pause: 'M8 5v14m8-14v14',
  play: 'M6 4v16l13-8Z',
  done: 'm4 12 5 5L20 6',
}
function Icon({ name, angle }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      style={angle ? { transform: 'rotate(' + angle + 'deg)' } : undefined}
    >
      <path d={icons[name]} />
    </svg>
  )
}

const href = (area, trip, key) => walkURL(area, trip, key, location.href).href
const shuffle = (area) => location.assign(href(area, { id: 'lucky' }, lucky(area)))
function save(trip, key) {
  if (trip.id === 'lucky') return
  try {
    if (key) localStorage.setItem(bookmark(trip.id), key)
    else localStorage.removeItem(bookmark(trip.id))
  } catch {}
}
function saved(trip) {
  try {
    const key = localStorage.getItem(bookmark(trip.id))
    if (trip.legs.includes(key)) return key
  } catch {}
}

function Routes({ area }) {
  return trips.map((trip) => {
    const current = saved(trip)
    const key = current || trip.legs[0]
    const stops = trip.legs.map((id) => walks[id])
    return (
      <div className="mp-package" key={trip.id}>
        <div className="mp-row">
          <strong>{t(...trip.title)}</strong>
          <span>
            {stops.length} {t('站 · 试走', 'stops · preview')}
          </span>
        </div>
        <div className="mp-itinerary">
          {trip.legs.map((id, i) => (
            <a href={href(area, trip, id)} key={id} aria-current={id === current ? 'step' : undefined}>
              <b>{i + 1}</b>
              <span>{stops[i].name}</span>
              <small>{districts[stops[i].area]}</small>
            </a>
          ))}
        </div>
        <a href={href(area, trip, key)} className="mp-action">
          {current
            ? t(
                '继续第 ' + (trip.legs.indexOf(key) + 1) + ' 站',
                'Resume stop ' + (trip.legs.indexOf(key) + 1),
              )
            : t('从第一站出发', 'Start at stop 1')}
          <Icon name="next" />
        </a>
      </div>
    )
  })
}

const normalize = (s) => s.toLowerCase().replace(/[’']/g, '').trim()
function Directory({ area, close }) {
  const [list, setList] = useState()
  const [filter, setFilter] = useState('')
  const [query, setQuery] = useState('')
  const [onlyS, setOnlyS] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const endpoint = new URL('web/places.json', cityURL(area, 'beaverton', location.href))
    fetch(endpoint, { signal: controller.signal })
      .then((res) => res.json())
      .then(setList)
      .catch(() => {
        if (!controller.signal.aborted) setList(null)
      })
    return () => controller.abort()
  }, [area])
  const matches = []
  for (const [id, places] of Object.entries(list || {})) {
    if (filter && id !== filter) continue
    for (const [key, name, address, interactive] of places) {
      if (onlyS && !interactive) continue
      if (!normalize([districts[id], name, address].join(' ')).includes(normalize(query))) continue
      const url = cityURL(area, id, location.href)
      url.hash = key
      matches.push(
        <a
          className="mp-result"
          key={id + '/' + key}
          href={url.href}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return
            close()
            if (url.href === location.href) location.reload()
          }}
        >
          <span>
            <strong>{name}</strong>
            <small>{[districts[id], address].filter(Boolean).join(' · ')}</small>
          </span>
          {interactive && <b className="mp-rank">{t('S · 可进店点单', 'S · Order inside')}</b>}
          <Icon name="next" />
        </a>,
      )
    }
  }
  return (
    <>
      <input
        type="search"
        placeholder={t('搜店名、街区或地址', 'Search places, districts and addresses')}
        value={query}
        aria-label={t('搜索地点', 'Search places')}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="mp-row">
        <select value={filter} aria-label={t('街区', 'District')} onChange={(e) => setFilter(e.target.value)}>
          <option value="">{t('所有街区', 'All districts')}</option>
          {Object.entries(districts).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <button className="mp-rank" aria-pressed={onlyS} onClick={() => setOnlyS(!onlyS)}>
          {t('只看 S 级', 'S only')}
        </button>
        <span>{list && matches.length + t(' 个地点', ' places')}</span>
      </div>
      <div className="mp-scroll">
        {list === null
          ? t('地点暂时无法载入，请重新打开。', 'Could not load places. Reopen to retry.')
          : !list
            ? t('正在加载地点…', 'Loading places…')
            : matches.length
              ? matches
              : t('没有匹配地点，换个关键词试试。', 'No matches. Try a different search.')}
      </div>
    </>
  )
}

function StopCard({ journey, toggle }) {
  const { route, active, remaining, bearing, arrived, outside } = useSyncExternalStore(
    journey.subscribe,
    journey.read,
  )
  if (!route) return null
  const { trip, leg, index, key } = route
  const next = trip.legs[index + 1]
  const random = trip.id === 'lucky'
  function leave() {
    if (active) toggle()
    journey.leave()
  }
  return (
    <div className="mp-card" data-state={arrived ? 'arrived' : active ? 'walking' : 'paused'}>
      <div className="mp-row">
        <span>
          {t(...trip.title)}
          {!random && '　' + (index + 1) + ' / ' + trip.legs.length}
        </span>
        <button
          className="mp-close"
          onClick={leave}
          aria-label={t('结束引路，留在这里', 'End directions and stay here')}
        >
          <Icon name="close" />
        </button>
      </div>
      <strong>{leg.name}</strong>
      <p>
        {arrived
          ? t('到啦！可以在附近自由逛逛。', 'You’re here. Take a look around.')
          : outside
            ? t('离路线有点远，可以回到街角。', 'Off the path. Return to the corner to resume.')
            : t(...leg.cue)}
      </p>
      <div className="mp-row">
        <span className="mp-distance">
          <Icon name={arrived ? 'done' : 'arrow'} angle={arrived ? 0 : bearing} />
          {arrived ? t('已到达', 'Arrived') : remaining + ' m'}
        </span>
        {!arrived &&
          (outside ? (
            <a className="mp-action" href={href(journey.area, trip, key)}>
              {t('回到街角', 'Restart')}
            </a>
          ) : (
            <button className="mp-action" onClick={toggle}>
              <Icon name={active ? 'pause' : 'play'} />
              {active ? t('暂停引路', 'Pause') : t('继续引路', 'Resume')}
            </button>
          ))}
        {arrived &&
          (next ? (
            <a className="mp-action" href={href(journey.area, trip, next)} title={walks[next].name}>
              {t('下一站', 'Next stop')}
              <Icon name="next" />
            </a>
          ) : random ? (
            <button className="mp-action" onClick={() => shuffle(journey.area)}>
              {t('再摇一次', 'Roll again')}
              <Icon name="dice" />
            </button>
          ) : (
            <button
              className="mp-action"
              onClick={() => {
                save(trip)
                leave()
              }}
            >
              {t('完成路线', 'Finish walk')}
            </button>
          ))}
      </div>
      {arrived && next && (
        <small>
          {districts[walks[next].area]} · {walks[next].name}
        </small>
      )}
    </div>
  )
}

export function WalkMenu({ journey, toggle, children }) {
  useSyncExternalStore(onLanguageChange, getLanguage)
  const route = useSyncExternalStore(journey.subscribe, () => journey.read().route)
  const straight = useSyncExternalStore(journey.subscribe, () => journey.read().straight)
  const [expanded, setExpanded] = useState(false)
  const [panel, setPanel] = useState('')
  const dialog = useRef()
  useEffect(() => {
    if (route) save(route.trip, route.key)
  }, [route])
  useEffect(() => {
    journey.browsing = !!panel
    if (panel) {
      dialog.current.showModal()
      dialog.current.querySelector('input')?.focus()
    }
    return () => {
      journey.browsing = false
    }
  }, [journey, panel])
  if (location.protocol === 'file:') return children
  const close = () => dialog.current.close()
  const area = journey.area
  return (
    <div className="mp-walk" data-trip={route?.trip.id}>
      <div className="mp-tabs">
        <button onClick={() => shuffle(area)}>
          <Icon name="dice" />
          {t('试试手气', 'Feeling lucky')}
        </button>
        <button aria-expanded={panel === 'places'} onClick={() => setPanel('places')}>
          <Icon name="pin" />
          {t('地点', 'Places')}
        </button>
        <button aria-expanded={panel === 'routes'} onClick={() => setPanel('routes')}>
          <Icon name="route" />
          {t('路线', 'Walks')}
        </button>
      </div>
      <button
        className="mp-map"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        aria-label={
          expanded ? t('缩小街区小地图', 'Shrink mini-map') : t('放大街区小地图', 'Enlarge mini-map')
        }
      >
        {children}
        <span>N</span>
        <b>{districts[area]}</b>
      </button>
      {straight && (
        <div role="status" className="mp-straight">
          <Icon name="arrow" />
          {t('自动直走 · 按 G 停下', 'Walking straight · G to stop')}
        </div>
      )}
      {route && <StopCard journey={journey} toggle={toggle} />}
      <dialog
        className="mp-panel"
        ref={dialog}
        onClose={() => setPanel('')}
        aria-labelledby="mp-heading"
        onKeyDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          if (e.target === dialog.current) close()
        }}
      >
        <div className="mp-inner">
          <div className="mp-row">
            <strong id="mp-heading">{panel === 'places' ? t('地点', 'Places') : t('路线', 'Walks')}</strong>
            <button className="mp-close" aria-label={t('关闭', 'Close')} onClick={close}>
              <Icon name="close" />
            </button>
          </div>
          {panel === 'places' && <Directory area={area} close={close} />}
          {panel === 'routes' && (
            <>
              <div>
                {t(
                  '选任意一站，从街角走到目的地。用方向键或拖动画面随时接手。',
                  'Pick any stop. Walk in from the corner. Steer or drag to take over.',
                )}
              </div>
              <div className="mp-scroll">
                <Routes area={area} />
              </div>
            </>
          )}
        </div>
      </dialog>
    </div>
  )
}
