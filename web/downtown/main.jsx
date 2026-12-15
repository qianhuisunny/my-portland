import { mountExplorer } from '../city/explorer.jsx'
import { shops, lookingAt } from './district.js'
import { stops, shopNote } from './itinerary.js'
import './style.css'
import { createTour } from '../city/tour.js'
import { renderStreet } from './scene.js'
import * as navigation from './navigation.js'
import * as maps from './map.js'
import skyUrl from '../../world/downtown/sky.png'

const startTour = createTour({ lookingAt, renderStreet, navigation, maps, skyUrl, start: 'pioneer' })

mountExplorer({
  id: 'downtown',
  area: 'Downtown Portland',
  title: 'Pioneer · PSU · South Waterfront',
  shops,
  stops,
  shopNote,
  startTour,
  kilometres: navigation.kilometres,
  frame: maps.frame,
  markers: maps.markers,
  scale: 1,
})
