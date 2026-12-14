import React from 'react'
import { plan } from './layout.js'
import './pocha.css'

export function PochaService() {
  return (
    <>
      <div id="pocha" hidden>
        <div><b>1st Street Pocha</b><small aria-live="polite" /></div>
        <button type="button" />
        <button type="button" hidden />
      </div>
      <dialog id="pocha-menu" aria-labelledby="pocha-title">
        <form method="dialog">
          <div className="pocha-head"><span lang="ko">일번가 포차</span><button aria-label="关闭菜单">×</button></div>
          <h2 id="pocha-title">今晚吃点什么？</h2>
          {plan.dishes.map(({ id, name, note, ko }, i) => (
            <button key={id} value={id} data-dish={id}>
              <em>0{i + 1}</em>
              <span><strong>{name}</strong> <i lang="ko">{ko}</i><small>{note}</small></span>
            </button>
          ))}
          <div className="pocha-foot">1ST STREET POCHA　·　游戏内试吃，无需付款</div>
        </form>
      </dialog>
    </>
  )
}
