import { map, baseMap, blocks, rise, grade } from './district.js'
import { courtyards } from './courts.js'
import { facade, makeAtlas } from './fronts.js'
import { buildDistrict, renderDistrict } from '../city/districtScene.js'

const options = {
  map,
  baseMap,
  blocks,
  rise,
  grade,
  facade,
  makeAtlas,
  landmarks: courtyards,
  inBounds: (x, z) => x >= -140 && x <= 785 && z >= -487 && z <= 407,
}
export const district = (scene, display) => buildDistrict(scene, display, options)
export const renderStreet = (...args) => renderDistrict(options, ...args)
