import menu from '../../assets/shops/beaverton/lionheart/menu.json' with { type: 'json' }

export { menu }
export const { drinks, pastries } = menu
// Older saves stored the translated name. Keep that visit and remember IDs from now on.
export const lastDrinkIndex = (value) =>
  Math.max(
    0,
    drinks.findIndex((d) => d.id === value || d.name === value || d.en === value),
  )
export const dollars = (cents) => '$' + (cents / 100).toFixed(2)

// The catalogue is the sole authority for both the visual receipt and the
// future wallet. Never accept a price supplied by a button or a saved order.
export function ticket(drinkId, pastryId = null) {
  const coffee = drinks.find((item) => item.id === drinkId)
  const extra = pastries.find((item) => item.id === pastryId)
  if (!coffee || (pastryId !== null && !extra)) throw new RangeError('Unknown Watson menu item')
  const items = [coffee, extra].filter(Boolean).map(({ id, priceCents }) => Object.freeze({ id, priceCents }))
  return Object.freeze({
    storeId: menu.storeId,
    currency: menu.currency,
    items: Object.freeze(items),
    totalCents: items.reduce((sum, item) => sum + item.priceCents, 0),
  })
}

// Future game wallet may synchronously preventDefault(). No network checkout.
export function placeOrder(target, receipt) {
  return target.dispatchEvent(new CustomEvent('my-portland:order', { detail: receipt, cancelable: true }))
}
