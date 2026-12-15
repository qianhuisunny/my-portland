import React from 'react'
import { mountExplorer } from '../city/explorer.jsx'
import { startTour } from './tour.js'
import { shops } from './district.js'
import { stops, shopNote } from './itinerary.js'
import { kilometres } from './navigation.js'
import { frame } from './map.js'
import './style.css'
import * as history from './progress.js'

import { Browse, Continue } from './Browse.jsx'

function Merchant({ shop, found, land }) {
  return (
    <>
      <div className="evidence">
        {shop.evidence?.status ?? (shop.kind === 'cart' ? '摊位位置按资料估算' : '店招与橱窗为示意重建')}
        {shop.kind !== 'landmark' && ' · 营业情况请向店方确认'}
      </div>
      <div className="links">
        {shop.site && (
          <a target="_blank" rel="noreferrer" href={shop.site}>
            {shop.evidence?.label ?? '商户资料'} ↗
          </a>
        )}
        {shop.evidence?.update && (
          <a target="_blank" rel="noreferrer" href={shop.evidence.update}>
            近况资料 ↗
          </a>
        )}
        {shop.evidence?.camera && (
          <a target="_blank" rel="noreferrer" href={shop.evidence.camera.source}>
            街景 {shop.evidence.camera.month} ↗
          </a>
        )}
        {shop.kind !== 'landmark' && (
          <a
            target="_blank"
            rel="noreferrer"
            href={
              'https://www.google.com/maps/search/?api=1&query=' +
              encodeURIComponent(shop.name + ', ' + shop.address + ', Portland OR')
            }
          >
            在地图查看 ↗
          </a>
        )}
      </div>
      <Continue shop={shop} found={found} land={land} />
    </>
  )
}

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
  history,
  Merchant,
  Browse,
  credit: (
    <a href="https://www.portlandmaps.com/opendata/" target="_blank" rel="noreferrer">
      City of Portland
    </a>
  ),
})
