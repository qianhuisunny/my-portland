import './order.css'
import React, { useEffect, useRef, useState } from 'react'
import { text as t, getLanguage } from '../language.js'
import { LanguageToggle } from '../LanguageToggle.jsx'
import { dollars, drinks, pastries, menu, ticket, lastDrinkIndex } from './menu.js'

const portraits = import.meta.glob('../../assets/shops/beaverton/lionheart/cards/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
})
const portrait = ({ id }) => portraits['../../assets/shops/beaverton/lionheart/cards/' + id + '.webp']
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
      aria-label={t('选择咖啡', 'Choose a coffee')}
      aria-roledescription={t('轮播', 'carousel')}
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
      <button className="pass prev" aria-label={t('上一杯', 'Previous coffee')} onClick={() => move(-1)}>
        <Arrow back />
      </button>
      <button className="pass next" aria-label={t('下一杯', 'Next coffee')} onClick={() => move(1)}>
        <Arrow />
      </button>
      <div className="shelf">
        <div className="bean-index" aria-label={t('饮品选项', 'Coffees')}>
          {drinks.map((d, i) => (
            <button
              key={d.id}
              aria-label={t(d.name, d.en) + ' ' + dollars(d.priceCents)}
              title={t(d.name, d.en)}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
        <span>
          {number(index + 1)} / {number(drinks.length)}　{t('← → 或拖动换杯', '← → or drag to browse')}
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
  const english = getLanguage() === 'en'
  const [declined, setDeclined] = useState(false)
  const current = drinks[index]
  const receipt = ticket(current.id, extra)
  useEffect(() => {
    const node = dialog.current
    const start = (event) => {
      setIndex(lastDrinkIndex(event.detail.visited))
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
      aria-label={t('Lionheart Coffee 点单', 'Order at Lionheart Coffee')}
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
              <a
                href={menu.source}
                target="_blank"
                rel="noreferrer"
                title={t('查看门店菜单', 'View café menu')}
              >
                4590 SW WATSON AVE ↗
              </a>
              <LanguageToggle />
            </div>
            <div aria-live="polite" aria-atomic="true" className="variety">
              <div>
                <i lang="en">{current.en}</i>
                <b>{dollars(current.priceCents)}</b>
              </div>
              {!english && <strong>{current.name}</strong>}
              <span>{t(current.note, current.noteEn)}</span>
            </div>
            <div className="pairing">{t('配一份甜点', 'Add a pastry')}</div>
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
                    {t(p.name, p.en)}
                    {!english && <small lang="en">{p.en}</small>}
                  </span>
                  <b>+{dollars(p.priceCents)}</b>
                  <span className="pick" aria-hidden="true">
                    {extra === p.id ? '✓' : '+'}
                  </span>
                </button>
              ))}
            </div>
            <button className="confirm" onClick={submit}>
              <span>{t('确认点单', 'Place order')}</span>
              <b aria-live="polite">
                {dollars(receipt.totalCents)} <Arrow />
              </b>
            </button>
            {declined && (
              <div role="alert">{t('订单未提交，请重新选择', 'Order not placed. Please try again.')}</div>
            )}
          </div>
          <button
            className="dismiss"
            aria-label={t('取消点单', 'Close menu')}
            onClick={() => dialog.current.close()}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 2l12 12M2 14L14 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      )}
    </dialog>
  )
}
