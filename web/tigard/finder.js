import { locations, shops, returns, departments } from '../../world/tigard/plan.js'
import { mallName, genericIcon } from '../../world/tigard/tenants.js'
import { viewpoint, stops } from './navigation.js'
import { roomByID, rooms } from '../../world/tigard/rooms.js'
import { drawMark } from './lettering.js'

const anchors = [
  ['NORDSTROM', '南廊 · Ebar', [-9.8, 109.8, -1, 0, 0, -0.095]],
  ['NORDSTROM', '西廊 · Pottery Barn', [-75.075, 39, 0, 1, 0, 0.079]],
  ['macy’s', '北翼', [-3, -112, 2, -11.25, 0, 0.113]],
  ['JCPenney', '东北门', [139.1, -116.5, 1, 0, 0, 0.14]],
  ['DICK’S', '东北廊', [92.88, -115.34, -3.48, -15.59, 0, 0.153]],
].map(([name, wing, camera], i) => ({
  name,
  wing,
  camera,
  id: departments[name],
  level: 0,
  key: 'anchor-' + i,
}))

export function wing(s) {
  if (s.wing) return s.wing
  if (s.id === 18872) return '北翼'
  if (s.z < -105) return s.x > 39 ? '东北廊' : '北翼'
  if (s.x < -63 && s.z > -94) return '西廊'
  if (s.z < -89) return '西北廊'
  if (s.z < -12) return '北翼'
  if (s.z < 15) return s.x < -12 ? '西门通道' : '中庭'
  if (s.z > 95 && s.z < 125 && s.x < -9.9) return 'Nordstrom 廊'
  if (s.z > 95 && s.z < 125 && s.x >= 10) return '东南门'
  return '南翼'
}
export const accessible = (s) => roomByID.has(s.id)
export const status = (s) =>
  s.camera || s.kind === 'anchor' ? '主力店' : accessible(s) ? '可进入' : s.kiosk ? '中岛' : '橱窗'
export const byLocation = [
  ...rooms.map((r) => r.unit),
  ...[...locations.filter((s) => !accessible(s)), ...anchors].sort((a, b) =>
    a.name.localeCompare(b.name, 'en'),
  ),
]
export const targetKey = (s) => s.key || 'shop-' + s.id
export function cameraFor(key, aspect) {
  const s = byLocation.find((v) => targetKey(v) === key)
  if (accessible(s ?? {})) {
    const room = roomByID.get(s.id)
    const [, , x, z] = stops.find((stop) => stop[0] === room.slug)
    return [x, z, s.x - x, s.z - z, 0, Math.atan2(0.435, Math.hypot(s.x - x, s.z - z))]
  }
  if (s) return s.camera || viewpoint(s, aspect)
}

function nearby(s, dir) {
  const c = Math.cos(s.a),
    n = Math.sin(s.a)
  let near,
    dist = 1
  for (const other of [...shops, ...returns]) {
    if (other.id === s.id || s.level !== other.level || Math.cos(other.a - s.a) < 0.999) continue
    const dx = other.x - s.x,
      dz = other.z - s.z
    if (Math.abs(dz * c - dx * n) > 0.1) continue
    const gap = dir * (dx * c + dz * n) - (s.w + other.w) * 0.5
    if (gap < -0.01 || gap > dist) continue
    near = other
    dist = gap
  }
  return near?.name
}

export function frontage(s) {
  const label = (s.level ? '2F' : '1F') + ' · ' + wing(s) + ' · ' + status(s)
  const holding = genericIcon.has(s.id) ? '官网只列分类图标，现场招牌待核。' : ''
  const spelled = mallName(s) !== s.name ? mallName(s) : ''
  if (s.kiosk) return [label, spelled, '中岛尺寸按通道比例估算', holding].filter(Boolean).join('\n')
  if (s.kind === 'anchor') return label + ' · 门厅展示\n廊内开口约 ' + s.w.toFixed(1) + ' 米（图估）'
  const wings = returns.filter((b) => b.id === s.id)
  const segments = [s, ...wings].map((b) => b.w.toFixed(1))
  const width =
    '沿廊正面约 ' +
    segments[0] +
    ' 米' +
    (wings.length ? '，另有侧面约 ' + segments.slice(1).join(' 和 ') + ' 米' : '')
  const left = nearby(s, -1),
    right = nearby(s, 1)
  const next = [left && '左侧 ' + left, right && '右侧 ' + right].filter(Boolean)
  return [label, spelled, width + '（图估）', holding, next.length ? '面向店铺，' + next.join('，') : '']
    .filter(Boolean)
    .join('\n')
}

const searchKey = (s) =>
  s
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\p{P}\p{S}\s\p{M}]/gu, '')
const aliases = {
  'Din Tai Fung': '鼎泰丰',
  SEPHORA: '丝芙兰',
  Apple: '苹果',
  Starbucks: '星巴克',
  UNIQLO: '优衣库',
  'Kiehl’s': '科颜氏',
  LEGO: '乐高',
  OAKLEY: '欧克利',
}
// One directory is shared between the overhead map and first-person view.
// Keep the special photo angles as deep links, not duplicate shop entries.
const destinations = new Set([
  'west',
  'gallery',
  'court',
  'food',
  'lift',
  'holiday',
  'north',
  'bus',
  'east',
  'southeast',
])
export const landmarks = stops
  .filter(([id]) => destinations.has(id))
  .map(([key, name, x, z, , , level, note]) => ({
    key,
    name,
    x,
    z,
    level,
    note,
    landmark: true,
  }))
export const entries = [...byLocation, ...landmarks]
export const filters = ['全部', '可进入', '橱窗', '中岛', '主力店', '已发现', '地点与出入口']
const index = new Map(
  entries.map((s) => [
    s,
    searchKey(
      [
        s.name,
        s.landmark ? s.note : mallName(s),
        s.landmark ? '' : wing(s),
        s.landmark ? '地点与出入口' : status(s),
        aliases[s.name] || '',
        roomByID.get(s.id)?.aliases || '',
        s.key === 'food'
          ? '施工 围挡 2F 食阁 餐厅 餐饮区 美食广场 food court Summit'
          : s.landmark
            ? ''
            : '1F 一楼',
        s.key === 'holiday' ? '圣诞 节日' : '',
      ].join(' '),
    ),
  ]),
)
export function matches(s, query, filter, discovered) {
  if (
    s.landmark
      ? filter !== '地点与出入口' && !(filter === '全部' && query)
      : !(filter === '全部' || filter === status(s) || (filter === '已发现' && discovered(s.name)))
  )
    return false
  return index.get(s).includes(query)
}
export const searchDirectory = (text, filter = '全部', discovered = () => false) => {
  const query = searchKey(text)
  return entries.filter((s) => matches(s, query, filter, discovered))
}

export function bindDirectory(dialog, walk, discovered, visited) {
  const field = dialog.querySelector('input'),
    list = dialog.querySelector('ul')
  const facets = dialog.querySelectorAll('[data-facet]'),
    rows = Array.from(list.children)
  let filter = '全部',
    painted = false
  function update() {
    const result = new Set(searchDirectory(field.value, filter, discovered))
    for (const [i, s] of entries.entries()) {
      const row = rows[i]
      row.hidden = !result.has(s)
      row.classList.toggle('visited', s.landmark ? visited(s.key) : discovered(s.name))
    }
    for (const b of facets) b.setAttribute('aria-pressed', String(b.dataset.facet === filter))
    dialog.querySelector('output').textContent = result.size
      ? result.size + ' 处' + (filter === '全部' && !field.value ? ' · 可进店的排在前面' : '')
      : '没有找到，试试其他名称或区域'
    list.scrollTop = 0
  }
  for (const b of facets)
    b.onclick = () => {
      filter = b.dataset.facet
      field.value = ''
      update()
      field.focus()
    }
  field.oninput = () => {
    if (filter === '地点与出入口' && field.value) filter = '全部'
    update()
  }
  dialog.onkeydown = (e) => {
    if (e.isComposing) return
    if (e.target === field && e.key === 'Enter') {
      e.preventDefault()
      list.querySelector('li:not([hidden]) button')?.click()
    }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && (e.target === field || list.contains(e.target))) {
      e.preventDefault()
      const targets = [field, ...list.querySelectorAll('li:not([hidden]) button')]
      targets[
        (targets.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1) + targets.length) % targets.length
      ].focus()
    }
  }
  dialog.onclick = (e) => {
    const key = e.target.closest('[data-target]')?.dataset.target
    if (!key) return
    dialog.close()
    walk(key)
  }
  return (showPlaces = false) => {
    if (!painted) {
      for (const [i, s] of byLocation.entries()) drawMark(rows[i].querySelector('canvas'), s.brand || s.name)
      painted = true
    }
    filter = showPlaces ? '地点与出入口' : '全部'
    field.value = ''
    update()
    dialog.querySelector('#progress').textContent =
      byLocation.filter((s) => discovered(s.name)).length + ' / ' + byLocation.length
    dialog.showModal()
    field.focus({ preventScroll: true })
  }
}
