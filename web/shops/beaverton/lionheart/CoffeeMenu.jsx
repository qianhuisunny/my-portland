import './order.css'
import React, { useEffect, useRef, useState } from 'react'
import { dollars, drinks, pastries, menu, ticket } from './menu.js'

const portraits = import.meta.glob('../../../../assets/shops/beaverton/lionheart/cards/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
})
const portrait = ({ id }) => portraits['../../../../assets/shops/beaverton/lionheart/cards/' + id + '.webp']
const wrap = (n) => (n + drinks.length) % drinks.length
const number = (n) => String(n).padStart(2, '0')
const palettes = ['#285648', '#915036', '#466168', '#713e39', '#405d66', '#446c62', '#29504c', '#543e38']

function Arrow({ back = false }) {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={back ? { transform: 'rotate(180deg)' } : undefined}
    >
      <path d="M4 12h16m-7-7 7 7-7 7" />
    </svg>
  )
}

function Carousel({ index, setIndex }) {
  const start = useRef(null)
  const wheel = useRef({ delta: 0, last: 0, lock: 0 })
  const [shift, setShift] = useState(0)
  const move = (change) => setIndex((i) => wrap(i + change))
  function drag(e) {
    if (e.button !== 0 || !e.isPrimary || e.target.closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    start.current = { x: e.clientX, id: e.pointerId }
  }
  function slide(e) {
    if (start.current?.id === e.pointerId) setShift(e.clientX - start.current.x)
  }
  function drop(e) {
    if (start.current?.id !== e.pointerId) return
    const dx = e.clientX - start.current.x
    if (e.type === 'pointerup' && Math.abs(dx) > Math.min(e.currentTarget.clientWidth * 0.13, 47))
      move(-Math.sign(dx))
    start.current = null
    setShift(0)
  }
  function scroll(e) {
    const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX
    if (!e.shiftKey && Math.abs(dx) <= Math.abs(e.deltaY)) return
    const w = wheel.current,
      now = performance.now()
    if (now < w.lock) return
    if (now - w.last > 160 || dx * w.delta < 0) w.delta = 0
    w.last = now
    w.delta += dx
    if (Math.abs(w.delta) > 36) {
      move(Math.sign(w.delta))
      w.delta = 0
      w.lock = now + 420
    }
  }
  return (
    <div
      className="beans"
      role="region"
      aria-label="左右滑动选择咖啡"
      aria-roledescription="轮播"
      onPointerDown={drag}
      onPointerMove={slide}
      onPointerUp={drop}
      onLostPointerCapture={drop}
      onPointerCancel={drop}
      onWheel={scroll}
      style={{ '--roast': palettes[index] }}
    >
      <div className="stamp">
        <i>Lionheart</i>
        <span>COFFEE COMPANY</span>
      </div>
      <div className="cups" data-dragging={!!shift}>
        {[-1, 0, 1].map((offset) => {
          const d = drinks[wrap(index + offset)]
          return (
            <div
              key={d.id}
              className="portrait"
              aria-hidden="true"
              style={{ transform: 'translate3d(calc(' + offset * 100 + '% + ' + shift + 'px),0,0)' }}
            >
              <img draggable={false} src={portrait(d)} alt="" style={{ '--size': 0.54 + 0.46 * d.size }} />
            </div>
          )
        })}
      </div>
      <button className="pass prev" aria-label="上一杯" onClick={() => move(-1)}>
        <Arrow back />
      </button>
      <button className="pass next" aria-label="下一杯" onClick={() => move(1)}>
        <Arrow />
      </button>
      <div className="shelf">
        <div className="bean-index" aria-label="饮品选项">
          {drinks.map((d, i) => (
            <button
              key={d.id}
              aria-label={d.name + ' ' + d.en + ' ' + dollars(d.priceCents)}
              title={d.name}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
        <span>
          {number(index + 1)} / {number(drinks.length)}　左右滑动选咖啡
        </span>
      </div>
    </div>
  )
}

export function CoffeeMenu() {
  const dialog = useRef(null)
  const [index, setIndex] = useState(0)
  const [extra, setExtra] = useState(null)
  const [active, setActive] = useState(false)
  const [visited, setVisited] = useState('')
  const [declined, setDeclined] = useState(false)
  const current = drinks[index]
  const receipt = ticket(current.id, extra)
  useEffect(() => {
    const node = dialog.current
    const start = (event) => {
      setVisited(event.detail.visited)
      setIndex(
        Math.max(
          0,
          drinks.findIndex((d) => d.name === event.detail.visited),
        ),
      )
      setExtra(event.detail.pastryId ?? null)
      setDeclined(false)
      setActive(true)
    }
    node.addEventListener('menu-open', start)
    return () => node.removeEventListener('menu-open', start)
  }, [])
  function submit() {
    if (!dialog.current.open) return
    const accepted = dialog.current.dispatchEvent(
      new CustomEvent('coffee-order', {
        detail: { drinkId: current.id, pastryId: extra },
        cancelable: true,
      }),
    )
    setDeclined(!accepted)
  }
  function choose(e) {
    if (e.altKey || e.metaKey || e.ctrlKey) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      setDeclined(false)
      setIndex((i) => wrap(i + (e.key === 'ArrowRight' ? 1 : -1)))
    } else if (e.key === 'Enter' && e.target === dialog.current && !e.repeat) {
      e.preventDefault()
      submit()
    }
  }
  return (
    <dialog
      id="coffee-menu"
      ref={dialog}
      aria-label="Lionheart Coffee 点单"
      onKeyDown={choose}
      onClose={() => setActive(false)}
    >
      {active && (
        <div className="order-sheet">
          <Carousel
            index={index}
            setIndex={(i) => {
              setDeclined(false)
              setIndex(i)
            }}
          />
          <div className="check">
            <div className="station">
              <a href={menu.source} target="_blank" rel="noreferrer" title={'核价日期 ' + menu.checkedAt}>
                4590 SW WATSON AVE ↗
              </a>
              {visited && <span>上次 · {visited}</span>}
            </div>
            <div aria-live="polite" aria-atomic="true" className="variety">
              <div>
                <i lang="en">{current.en}</i>
                <b>{dollars(current.priceCents)}</b>
              </div>
              <strong>{current.name}</strong>
              <span>{current.note}</span>
            </div>
            <div className="pairing">
              配一份甜点<span>可选一份</span>
            </div>
            <div className="treats">
              {pastries.map((p) => (
                <button
                  key={p.id}
                  aria-pressed={p.id === extra}
                  onClick={() => {
                    setDeclined(false)
                    setExtra(extra === p.id ? null : p.id)
                  }}
                >
                  <img alt="" draggable={false} src={portrait(p)} />
                  <span>
                    {p.name}
                    <small lang="en">{p.en}</small>
                  </span>
                  <b>+{dollars(p.priceCents)}</b>
                  <span className="pick" aria-hidden="true">
                    {extra === p.id ? '✓' : '+'}
                  </span>
                </button>
              ))}
            </div>
            <button className="confirm" onClick={submit}>
              <span>确认点单</span>
              <b aria-live="polite">
                {dollars(receipt.totalCents)} <Arrow />
              </b>
            </button>
            <div className="fineprint">
              {declined ? '订单未提交，请重新选择' : '店内享用　·　美元标价　·　游戏内点单，不会扣款'}
            </div>
          </div>
          <button className="dismiss" aria-label="取消点单" onClick={() => dialog.current.close()}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 2l12 12M2 14L14 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      )}
    </dialog>
  )
}
