import { drinks } from './menu.js'

// UVs are mapped into the very same crema image used in the Cycles portraits.
export function finishCoffee(geo, drink) {
  const idx = drinks.filter((d) => !d.iced).indexOf(drink)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++)
    uv.setXY(
      i,
      ((idx % 3) + 0.006 + 0.988 * uv.getX(i)) / 3,
      (Math.floor(idx / 3) + 0.006 + 0.988 * uv.getY(i)) / 2,
    )
  return geo
}
