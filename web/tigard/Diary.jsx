import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { postcardTitles } from '../../shops/washington-square-made-in-oregon/art.js'
import { visits } from './visits.js'
import { frontage, wing } from './finder.js'
import { drawMark } from './lettering.js'
import { shopArt, wallpaper, setWallpaper } from './shop-art.js'
import './diary.css'

const choices = [
  ['紫藤', '#8961ae'],
  ['松绿', '#33796b'],
  ['晚霞', '#e77955'],
  ['月光', '#657190'],
]
const labelOf = (id) => (id < 0 ? '原配' : choices[id][0])
function Preview({ item, skin }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const { sheet, frames } = shopArt()
    const canvas = ref.current
    const c = canvas.getContext('2d')
    const { id, art } = item
    c.clearRect(0, 0, 196, 196)
    c.fillStyle = '#f4eee4'
    c.fillRect(0, 0, 196, 196)
    function fill(color, x, y, w, h, r = 0) {
      c.fillStyle = color
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      c.fill()
    }
    function image(key, x, y, w, h) {
      c.drawImage(sheet, ...frames.get(key), x, y, w, h)
    }
    if (id === 'taro' || id === 'brioche') {
      c.save()
      c.translate(98, 102)
      c.rotate(-0.21)
      const taro = id === 'taro'
      for (let j = 0; j < (taro ? 1 : 3); j++) {
        const x = taro ? 0 : (j - 1) * 39
        c.beginPath()
        const g = c.createLinearGradient(0, -54, 0, 54)
        for (const [n, p] of [
          [0, '#8f471e'],
          [0.15, '#bf6b25'],
          [0.44, taro ? '#d99651' : '#dd903d'],
          [0.7, '#fbcb78'],
          [1, '#9d5324'],
        ])
          g.addColorStop(n, p)
        c.fillStyle = g
        c.ellipse(x, 0, taro ? 78 : 35, taro ? 49 : j === 1 ? 57 : 48, 0, 0, Math.PI * 2)
        c.fill()
        c.beginPath()
        c.fillStyle = '#fff8bc90'
        c.ellipse(x - 8, -27, 12, 4, -0.4, 0, Math.PI * 2)
        c.fill()
      }
      if (taro)
        for (let j = -2; j <= 2; j++) {
          const x = j * 24
          c.beginPath()
          c.moveTo(x + 5, -43 + 3 * j * j)
          c.bezierCurveTo(x - 21, -22, x + 9, 8, x - 13, 41 - 4 * j * j)
          c.strokeStyle = '#ffe4ae'
          c.lineWidth = 10
          c.stroke()
          c.strokeStyle = '#885071'
          c.lineWidth = 5
          c.stroke()
        }
      c.restore()
    } else if (art === 'bakery-cafe') {
      const [x, y, w, h] = frames.get(art)
      c.drawImage(sheet, x + w * 0.5, y, w * 0.5, h, 0, 0, 196, 196)
    } else if (id === 'watch') {
      fill('#536875', 72, 7, 52, 183, 13)
      fill('#b6b0a3', 43, 33, 110, 128, 26)
      fill('#1c1c1e', 49, 39, 98, 116, 21)
      for (const [i, ink] of ['#ed583e', '#6ede95', '#78dcff'].entries()) {
        c.beginPath()
        c.strokeStyle = ink
        c.lineWidth = 7
        c.arc(98, 98, 35 - i * 9, -Math.PI / 2, 3.98 - i * 0.73)
        c.stroke()
      }
    } else if (id === 'mac') {
      fill('#29292c', 19, 42, 158, 107, 9)
      image(art, 24, 47, 148, 94)
      fill('#acb1b2', 8, 145, 180, 8, 3)
      fill('#747676', 76, 145, 44, 4, 2)
    } else if (id === 'iphone' || id === 'ipad') {
      const w = id === 'iphone' ? 82 : 119
      fill('#222228', 98 - w / 2 - 6, 13, w + 12, 170, 17)
      c.save()
      c.beginPath()
      c.roundRect(98 - w / 2, 19, w, 158, 12)
      c.clip()
      image(art, 98 - w / 2, 19, w, 158)
      c.restore()
      fill('#222228', 85, 22, 26, 7, 4)
    } else if (art === 'blanket') {
      for (let k = 0; k < 3; k++) {
        const y = 119 - 36 * k
        fill(['#24554f', '#9c4140', '#c18c4b'][k], 22, y, 148, 38, 12)
        for (const x of [41, 55, 132, 146]) fill('#ebd6ae', x, y, x === 55 || x === 132 ? 9 : 5, 38)
        fill('#f8e8c3', 83, y + 11, 32, 16, 3)
      }
    } else if (art.startsWith('post-')) image(art, 9, 29, 178, 138)
    else if (id === 'jam') {
      fill('#b58c5c', 57, 27, 82, 29, 6)
      fill('#512436', 49, 51, 98, 120, 15)
      image(art, 56, 56, 84, 105)
    } else image(art, 15, 0, 166, 196)
  }, [item, skin])
  return <canvas ref={ref} width="196" height="196" aria-hidden="true" />
}

function readList(key, items) {
  try {
    const ids = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(ids)) return items.filter((item) => ids.includes(item.id)).map((item) => item.id)
  } catch {}
  return []
}
export function Diary({ room, x, z, inside, go, redraw, dismiss }) {
  const dialog = useRef(),
    mark = useRef()
  const data = visits[room.slug]
  const tray = room.slug === '85c',
    key = 'tigard.picks.' + room.slug
  const [saved, setSaved] = useState(() => readList(key, data.items))
  const [message, notify] = useState('')
  const [item, select] = useState(() => {
    let best = 0.69,
      choice = data.items[0]
    for (const i of data.items) {
      const [u, v] = room.point(...i.goal)
      const range = Math.hypot(u - x, v - z)
      if (range < best) {
        choice = i
        best = range
      }
    }
    return choice
  })
  const family =
    item.id === 'mac' ? 'desktop' : item.id === 'iphone' ? 'mobile' : item.id === 'ipad' ? 'tablet' : ''
  const [skins, update] = useState(() => ({
    mobile: wallpaper('mobile'),
    desktop: wallpaper('desktop'),
    tablet: wallpaper('tablet'),
  }))
  const cardKey = key + '.print'
  const [keptCard, keepCard] = useState(() => {
    try {
      const id = Number(localStorage.getItem(cardKey))
      if (postcardTitles[id]) return id
    } catch {}
    return 0
  })
  const [card, pickCard] = useState(keptCard)
  const postcard = item.id === 'card'
  const isSaved = saved.includes(item.id) && (!postcard || keptCard === card)
  const shown = postcard ? { ...item, art: 'post-' + card, title: postcardTitles[card] } : item
  useLayoutEffect(() => {
    if (mark.current) drawMark(mark.current, room.unit.brand)
    dialog.current.showModal()
    dialog.current.querySelector('.primary').focus({ preventScroll: true })
  }, [room])
  useEffect(() => {
    window.addEventListener('hashchange', close)
    return () => window.removeEventListener('hashchange', close)
  }, [])
  function close() {
    dialog.current?.close()
    dismiss()
  }
  function walk(goal) {
    if (go(goal)) close()
    else notify('这里暂时过不去。往通道中间挪一步再试。')
  }
  function remember() {
    const others = saved.filter((id) => id !== item.id)
    const next = isSaved ? others : [...others, item.id]
    if (postcard && !isSaved) keepCard(card)
    setSaved(next)
    try {
      if (postcard && !isSaved) localStorage.setItem(cardKey, String(card))
      localStorage.setItem(key, JSON.stringify(next))
      notify('')
    } catch {
      notify('浏览器未允许保存，本次选择只在面板内保留。')
    }
  }
  function change(id) {
    update({ ...skins, [family]: id })
    setWallpaper(family, id)
    redraw()
  }
  const names = saved
    .map((id) =>
      id === 'card' ? postcardTitles[keptCard] + ' 明信片' : data.items.find((q) => q.id === id)?.name,
    )
    .join('、')
  return (
    <dialog
      id="shop-diary"
      aria-labelledby="diary-title"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      style={{ '--ink': data.color }}
    >
      <div className="diary-top">
        <span>WASHINGTON SQUARE</span>
        <button aria-label="关闭手记" className="dismiss" onClick={close}>
          ×
        </button>
      </div>
      <h2 id="diary-title">{data.name}</h2>
      <div className="sub">
        1F　/　{wing(room.unit)}　/　{inside ? '店内' : '入口'}
      </div>
      {inside ? (
        <>
          <p>{data.inside}</p>
          <div className="tabs" role="group" aria-label={tray ? '选择面包和饮料' : '选择展品'}>
            {data.items.map((i) => (
              <button
                key={i.id}
                aria-pressed={i === item}
                data-item={i.id}
                onClick={() => {
                  select(i)
                  notify('')
                }}
              >
                {i.name}
              </button>
            ))}
          </div>
          <div className="product">
            <Preview item={shown} skin={skins[family]} />
            <div>
              <strong>{shown.title}</strong>
              <p>{item.detail}</p>
            </div>
          </div>
          {postcard && (
            <div className="prints" role="group" aria-label="选择明信片">
              <button
                aria-label="上一张明信片"
                onClick={() => pickCard((card + postcardTitles.length - 1) % postcardTitles.length)}
              >
                ←　上一张
              </button>
              <span role="status">
                {card + 1} / {postcardTitles.length}
              </span>
              <button aria-label="下一张明信片" onClick={() => pickCard((card + 1) % postcardTitles.length)}>
                下一张　→
              </button>
            </div>
          )}
          {family && (
            <div className="swatches" role="group" aria-label="演示屏幕颜色">
              <span>屏幕 · {labelOf(skins[family])}</span>
              {choices.map(([name, color], i) => (
                <button
                  key={name}
                  style={{ '--swatch': color }}
                  title={name}
                  aria-label={'屏幕换成' + name}
                  aria-pressed={i === skins[family]}
                  onClick={() => change(i)}
                />
              ))}
              <button className="restore" onClick={() => change(-1)}>
                复原
              </button>
            </div>
          )}
          <div className="diary-actions">
            <button className="primary" onClick={() => walk(item.goal)}>
              {tray ? '走到柜台' : '走到展台'}　↗
            </button>
            <button className="keep" onClick={remember} aria-pressed={isSaved}>
              {tray
                ? isSaved
                  ? '移出托盘'
                  : '放上托盘'
                : isSaved
                  ? '取消收藏'
                  : postcard && saved.includes('card')
                    ? '换成这张'
                    : '收藏到手记'}
            </button>
          </div>
          <div className="picks" role="status">
            <b>
              {tray ? '托盘' : '收藏'} · {saved.length}
            </b>
            　{names || '还没有选择'}
          </div>
          <div className="exits">
            {data.exits.map((e) => (
              <button key={e.name} onClick={() => walk(e.goal)}>
                ← {tray ? '从' + e.name + '出去' : e.name}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <canvas width="196" height="102" className="brand-mark" aria-hidden="true" ref={mark} />
          <p>{data.note}</p>
          <div className="dimensions">
            {frontage(room.unit)
              .split('\n')
              .filter((s) => s.includes('约') || s.startsWith('面向'))
              .join('\n')}
          </div>
          <button className="primary" onClick={() => walk(data.enter)}>
            走进店里　↗
          </button>
        </>
      )}
      {message && <output>{message}</output>}
      <div className="diary-bottom">
        <a href={data.url} target="_blank" rel="noreferrer">
          门店信息 ↗
        </a>
        <button onClick={close}>
          继续漫步　<kbd>Esc</kbd>
        </button>
      </div>
    </dialog>
  )
}
