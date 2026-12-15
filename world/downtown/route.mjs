// Authored game route. Prefer mapped footways, not a public wayfinding service.
import * as T from 'three'
import { writeFileSync } from 'node:fs'
import { district } from '../../web/downtown/scene.js'
import { detail } from '../../web/downtown/district.js'
import { stops } from '../../web/downtown/itinerary.js'
import { measure, guidedWalk } from '../../web/city/guide.js'
import { sidewalk } from '../city/sidewalk.mjs'

const model = district(new T.Scene())
const via = Object.fromEntries(stops.map(({ id, x, z }) => [id, [x, z]]))
// Keep the sidewalk line independent of the viewing angle across a road.
const controls = [
  // Out and back on opposite sides of Yamhill. Continue south on Sixth.
  via.pioneer,
  [-136, -1306],
  [-143, -1272],
  [-79, -1247],
  [-65, -1242],
  [-37, -1219],
  [-68, -1227],
  [-94, -1237],
  [-149, -1255],
  [-156, -1237],
  [-174, -1200],
  [-197, -1192],
  [-254, -1214],
  [-276, -1154],
  [-288, -1135],
  // Main to the park blocks and east through campus on Montgomery.
  [-305, -1081],
  [-325, -1086],
  [-359, -1092],
  [-389, -1103],
  [-413, -1112],
  [-438, -1040],
  [-472, -963],
  [-500, -891],
  [-529, -818],
  [-557, -741],
  [-584, -669],
  via.market,
  [-587, -587],
  [-529, -560],
  [-518, -534],
  [-509, -547],
  [-450, -524],
  [-429, -518],
  via.urban,
  [-364, -511],
  [-339, -567],
  [-295, -637],
  [-229, -615],
  [-205, -616],
  [-175, -603],
  via.keller,
  // Clay, Naito, then the RiverPlace waterfront path (OSM way 144943361).
  [-126, -655],
  [-36, -622],
  [36, -594],
  [111, -566],
  [134, -569],
  [191, -539],
  via.riverplace,
  [239, -477],
  [239, -441],
  via.marina,
  [251, -365],
  [284, -289],
  [300, -260],
  [310, -251],
  [338, -239],
  via.waterfront,
  // South Waterfront Park to Bond, via the grade beneath the Marquam span.
  [386, -83],
  [405, -26],
  via.marquam,
  [456, 82],
  [492, 194],
  [530, 298],
  [529, 341],
  [506, 422],
  [509, 431],
  [554, 417],
  via.tilikum,
  // Follow the station approach to Moody. Stay west of the industrial site.
  [561, 441],
  [521, 459],
  [496, 473],
  [402, 512],
  [384, 521],
  [401, 565],
  [411, 597],
  [419, 638],
  [422, 667],
  [423, 690],
  [421, 768],
  [419, 855],
  via.tram,
  [448, 872],
  [479, 878],
  [478, 928],
  [477, 950],
  [476, 1008],
  // Curry crosses Bond and River Parkway on the way to the greenway.
  via.caruthers,
  [493, 1025],
  [558, 1027],
  [581, 1027],
  [638, 1027],
  via.greenway,
]
const { pts } = sidewalk(model, detail, controls)
const route = measure(pts)
for (const stop of stops) {
  if (!model.open(stop.x, stop.z) || !guidedWalk({ ...stop }, model.open, undefined, route).start()) {
    throw Error('Blocked stop: ' + stop.id)
  }
}
console.log(pts.length, 'points,', Math.round(route.metres), 'm')
writeFileSync(new URL('walk.json', import.meta.url), JSON.stringify(pts) + '\n')
