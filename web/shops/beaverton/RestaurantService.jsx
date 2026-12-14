import React from 'react'
import './restaurant.css'

export function RestaurantService({plan}) {
  return <div id={plan.slug} className="restaurant" hidden>
    <div><b>{plan.name}</b><span aria-live="polite" /></div>
    <button />
    <button hidden>出店</button>
  </div>
}
