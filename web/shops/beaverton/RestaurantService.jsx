import { text as t } from '../../language.js'
import React from 'react'
import './restaurant.css'

export function RestaurantService({ plan }) {
  return (
    <div id={plan.slug} className="restaurant" hidden>
      <div>
        <b>{t(plan.name, plan.nameEn ?? plan.name)}</b>
        <span aria-live="polite" />
      </div>
      <button />
      <button hidden>{t('出店', 'Exit')}</button>
    </div>
  )
}
