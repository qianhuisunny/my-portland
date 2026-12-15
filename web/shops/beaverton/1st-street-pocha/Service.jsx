import { text as t } from '../../../language.js'
import { LanguageToggle } from '../../../LanguageToggle.jsx'
import React from 'react'
import { plan } from './layout.js'
import './pocha.css'

export function PochaService() {
  return (
    <>
      <div id="pocha" hidden>
        <div>
          <b>1st Street Pocha</b>
          <small aria-live="polite" />
        </div>
        <button type="button" />
        <button type="button" hidden />
      </div>
      <dialog id="pocha-menu" aria-labelledby="pocha-title">
        <form method="dialog">
          <div className="pocha-head">
            <span lang="ko">일번가 포차</span>
            <LanguageToggle />
            <button aria-label={t('关闭菜单', 'Close menu')}>×</button>
          </div>
          <h2 id="pocha-title">{t('今晚吃点什么？', 'What sounds good tonight?')}</h2>
          {plan.dishes.map(({ id, name, nameEn, note, noteEn, ko }, i) => (
            <button key={id} value={id} data-dish={id}>
              <em>0{i + 1}</em>
              <span>
                <strong>{t(name, nameEn)}</strong> <i lang="ko">{ko}</i>
                <small>{t(note, noteEn)}</small>
              </span>
            </button>
          ))}
          <div className="pocha-foot">
            1ST STREET POCHA　·　{t('游戏内试吃，无需付款', 'In-game tasting · No payment')}
          </div>
        </form>
      </dialog>
    </>
  )
}
