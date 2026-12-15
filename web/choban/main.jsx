import React, { useState, useSyncExternalStore, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { text as t, getLanguage, onLanguageChange } from '../language.js'
import { LanguageToggle } from '../LanguageToggle.jsx'
import { visit } from '../shops/beaverton/coffee-cup-choban/visit.js'
import { ticket, conversation } from '../shops/beaverton/coffee-cup-choban/order.js'
import './style.css'

function Stand() {
  const canvas = useRef(null)
  const [{ order, action, close, returning }, update] = useState({ order: { stage: 'loading' } })
  const language = useSyncExternalStore(onLanguageChange, getLanguage)
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])
  useEffect(() => {
    visit(canvas.current, (order, action, close, returning) =>
      update({ order, action, close, returning }),
    ).catch((e) => {
      console.error(e)
      update({ order: { stage: 'error' } })
    })
  }, [])
  const { stage } = order
  const explore = stage === 'explore'
  const talk = conversation(order)
  const line =
    talk?.line ??
    {
      loading: t('正在前往咖啡亭…', 'On the way to the coffee stand…'),
      error: t('咖啡亭加载失败，请刷新。', 'Could not load the stand. Please refresh.'),
      approach: t('走向侧门旁的店员…', 'Walking over to the barista…'),
      explore: returning
        ? t('店员回侧门了，沿亭子往回走吧。', 'Head back to the side door to order again.')
        : order.blocked
          ? t('先走到车道旁的空地。', 'Move into the clearing by the drive.')
          : close
            ? t('高个店员向你招了招手。', 'The tall barista waves at you.')
            : t('高个店员在蓝色咖啡亭的侧门旁。', 'Meet the tall barista by the blue stand’s side door.'),
    }[stage]
  const options = returning
    ? []
    : explore
      ? [['meet', close ? t('打个招呼', 'Say hello') : t('过去点单', 'Walk over')]]
      : talk?.options
  return (
    <main>
      <canvas ref={canvas} aria-label={t('拖动环顾咖啡亭', 'Drag to look around the stand')} />
      <nav>
        <a href="../../">{t('← 回地图', '← Map')}</a>
        <div className="brand">
          Coffee.Cup<small>SW CHOBAN LN</small>
        </div>
        <LanguageToggle />
      </nav>
      {explore && <aside>{t('WASD 走动　·　拖动转头', 'WASD to move　·　Drag to look')}</aside>}
      {talk && ticket(order).length > 0 && (
        <section aria-label={t('点单小票', 'Order slip')}>
          <b>{t('你的点单', 'Your order')}</b>
          {ticket(order).map((row) => (
            <div key={row}>1 × {row}</div>
          ))}
        </section>
      )}
      <div className="credit">
        © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> ·{' '}
        {t('位置与尺寸为估算', 'Approximate dimensions')}
      </div>
      <footer>
        <div className="speaker">{talk ? t('高个店员', 'Barista') : 'Coffee.Cup'}</div>
        <p aria-live="polite">{line}</p>
        <div className="choices">
          {options?.map(([id, label], i) => (
            <button key={id} onClick={() => action(id)}>
              <kbd>{i ? i + 1 : 'E'}</kbd>
              {label}
            </button>
          ))}
          {talk && !['serve', 'taste', 'ready', 'walk'].includes(stage) && (
            <button className="cancel" onClick={() => action('cancel')}>
              {t('先不点了', 'Cancel')}
            </button>
          )}
        </div>
      </footer>
    </main>
  )
}
createRoot(document.querySelector('#root')).render(<Stand />)
