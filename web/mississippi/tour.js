import { createTour } from '../city/tour.js'
import { lookingAt } from './district.js'
import { renderStreet } from './scene.js'
import * as navigation from './navigation.js'
import * as maps from './map.js'
import skyUrl from '../../world/mississippi/sky.png'

export const startTour = createTour({ lookingAt, renderStreet, navigation, maps, skyUrl, start: 'studios' })
