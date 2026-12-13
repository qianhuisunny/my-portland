import { map, baseMap, blocks, rise, grade, inBounds } from './district.js'
import { buildDistrict, renderDistrict } from '../city/districtScene.js'
import { landmarks } from './landmarks.js'
import { waterfront } from './waterfront.js'
import { drawBlock, makeAtlas, facade } from './fronts.js'
import { market } from './market.js'
import { arts } from './arts.js'

const options = {
  map,
  baseMap,
  blocks,
  rise,
  grade,
  inBounds,
  drawBlock,
  makeAtlas,
  facade,
  landmarks(index, context) {
    landmarks(index, context, rise)
    waterfront(index, context, rise)
    arts(index, context)
    market(index, context)
  },
}
export const district = (scene, display) => buildDistrict(scene, display, options)
export const renderStreet = (...args) => renderDistrict(options, ...args)
