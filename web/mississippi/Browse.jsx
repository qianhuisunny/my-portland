import React, { useEffect, useRef, useState } from 'react'
import { frame } from './map.js'
import { shops } from './district.js'
import { nearby, nextPlace, toggleWish, wishes } from './browse.js'

function Favorite({ shop, onToggle }) {
  const chosen = wishes.has(shop.slug)
  return (
    <button
      className="wish"
      aria-pressed={chosen}
      aria-label={shop.name + ' 加入想去'}
      title={chosen ? '移出想去' : '加入想去'}
      onClick={() => {
        toggleWish(shop.slug)
        onToggle()
      }}
    >
      {chosen ? '★' : '☆'}
    </button>
  )
}
export function Continue({ shop, found, land }) {
  const [, refresh] = useState(0)
  const next = nextPlace(shop, found)
  return (
    <div className="continue">
      <Favorite shop={shop} onToggle={() => refresh((i) => i + 1)} />
      {next ? (
        <button onClick={() => land('shop-' + next.slug)}>
          <span>
            {wishes.has(next.slug) ? '下一处想去' : '最近未发现'} ·{' '}
            {Math.round(Math.hypot(next.x - shop.x, next.z - shop.z))} m
          </span>
          {next.name} ↗
        </button>
      ) : (
        <span>已读完全部手记</span>
      )}
    </div>
  )
}
export function Browse({ tour, found, land, stations }) {
  const [term, search] = useState('')
  const [filter, select] = useState('all')
  const [area, zone] = useState('')
  const [point, pin] = useState()
  const [, refresh] = useState(0)
  const chart = useRef()
  const pos = tour.position()
  const rows = nearby(point ?? pos, found, { filter, term, area })
  const first = rows[0]
  const remaining = shops.length - found.size
  const go = (s) => {
    tour.look(true)
    land('shop-' + s.slug)
  }
  const controls = [
    ['all', '全部', shops.length],
    ['new', '未发现', remaining],
    ['saved', '想去', wishes.size],
    ['read', '已读', found.size],
  ]
  useEffect(() => tour.overview(chart.current, null, { rows, first, found, wishes }))
  function pick(e) {
    const b = chart.current.getBoundingClientRect()
    pin({
      x: frame[0] + ((e.clientX - b.left) * frame[2]) / b.width,
      z: frame[1] + ((e.clientY - b.top) * frame[3]) / b.height,
    })
  }
  return (
    <>
      <small>MY PORTLAND　/　NORTH PORTLAND</small>
      <h2>Mississippi & Williams</h2>
      <p className="scope">
        共 {shops.length} 处，含沿街地点和 9 辆餐车。点地图查看附近地点，点名字直达门前。打开手记算一次发现。
      </p>
      <div className="atlas north">
        <div className="area-map">
          <canvas
            ref={chart}
            onClick={pick}
            width={frame[2] * 2}
            height={frame[3] * 2}
            aria-label="选取地图上的位置，按距离查看地点"
          />
          <div className="pin-detail">
            {first ? (
              <button onClick={() => go(first)}>
                <strong>{first.name}</strong> ↗
              </button>
            ) : (
              <span>没有匹配的地点</span>
            )}
            {point && <button onClick={() => pin(null)}>回到附近</button>}
          </div>
        </div>
        <div className="index">
          <div className="tabs">
            <button aria-pressed="true">
              地点 {found.size}/{shops.length}
            </button>
            <button aria-pressed="false" onClick={stations}>
              漫步站 →
            </button>
          </div>
          <div className="find">
            <input
              type="search"
              value={term}
              aria-label="搜索店名、街道或门牌"
              placeholder="搜店名、街道或门牌"
              onChange={(e) => search(e.target.value)}
            />
            <select aria-label="区域" value={area} onChange={(e) => zone(e.target.value)}>
              <option value="">全街区</option>
              {['Mississippi', 'Williams', 'Failing'].map((a) => (
                <option key={a} value={a}>
                  {a} · {shops.filter((s) => s.avenue === a).length}
                </option>
              ))}
              <option value="cart">餐车 · 9</option>
            </select>
          </div>
          <div className="filters">
            {controls.map(([key, label, n]) => (
              <button key={key} aria-pressed={key === filter} onClick={() => select(key)}>
                {label} {n}
              </button>
            ))}
          </div>
          <div className="caption" aria-live="polite">
            {rows.length} 处 · {point ? '按选点距离排序' : '离我最近'} · 直线距离
          </div>
          <div className="list" key={[term, area, filter, point?.x, point?.z].join('/')}>
            {rows.map((s) => (
              <div className="result" key={s.slug}>
                <button onClick={() => go(s)}>
                  <span>
                    {found.has(s.slug) ? '✓ ' : ''}
                    {s.name}
                    <em>{s.address}</em>
                  </span>
                  <small>{Math.round(Math.hypot(s.x - pos.x, s.z - pos.z))} m</small>
                </button>
                <Favorite shop={s} onToggle={() => refresh((i) => i + 1)} />
              </div>
            ))}
            {!rows.length && (
              <p>
                {filter === 'saved' && !wishes.size
                  ? '点地点旁的 ☆ 保存想去的店。'
                  : filter === 'new' && !remaining
                    ? '已读完全部手记。'
                    : '没有匹配的地点。'}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
