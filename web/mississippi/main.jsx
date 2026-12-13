import { mountExplorer } from '../city/explorer.jsx'
import { startTour } from './tour.js'
import { shops } from './district.js'
import { stops, shopNote } from './itinerary.js'
import { kilometres } from './navigation.js'
import { frame } from './map.js'
import './style.css'

mountExplorer({
  id: 'mississippi',
  area: 'North Portland',
  title: 'Mississippi & Williams',
  shops,
  stops,
  shopNote,
  startTour,
  kilometres,
  frame,
})
