import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'
import { readInventory, inventoryRows, nextShop } from './shop-inventory.mjs'

const { values, positionals } = parseArgs({ options: { next: { type: 'boolean' } }, allowPositionals: true })
const [district] = positionals
const registries = readInventory().filter((row) => !district || row.district === district)
if (!registries.length || positionals.length > 1) {
  console.error('用法  npm run shops -- [--next] [片区]')
  process.exitCode = 1
} else {
  const worktrees = execFileSync('git', ['worktree', 'list', '--porcelain'], { encoding: 'utf8' })
  const rows = inventoryRows(registries, worktrees)
  const list = values.next ? [nextShop(rows)].filter(Boolean) : rows
  if (!list.length) console.log('暂无未认领的 S 级收藏店。')
  for (const shop of list) {
    const status = shop.status === 'playable' ? '可进入' : shop.claimed ? '本机已认领' : '待建'
    const map = shop.entry?.district ? '独立地图' : shop.frontage ? '已有门面' : '需补地图'
    console.log([shop.priority ?? '✓', shop.district, shop.name, shop.area, status, map].join('  '))
    if (values.next) {
      console.log(shop.address)
      console.log('清单  assets/shops/' + shop.district + '/favorites.json')
      console.log('工作树  ' + shop.prefix + '<会话短ID>')
    }
  }
}
