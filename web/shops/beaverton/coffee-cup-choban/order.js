import plan from '../../../../assets/shops/beaverton/coffee-cup-choban/interactions.json' with { type: 'json' }
import { text as t } from '../../../language.js'

export { plan }
export const name = (id) => t(...plan.menu[id])
export const fresh = () => ({
  stage: 'hello',
  pastry: null,
  bagel: false,
  cream: false,
  tomato: false,
  tasted: [],
})
export const items = (o) => [o.pastry, o.bagel && 'bagel'].filter(Boolean)
export function ticket(o) {
  return items(o).map((id) =>
    [name(id), id === 'bagel' && o.cream && name('cream'), id === 'bagel' && o.tomato && name('tomato')]
      .filter(Boolean)
      .join(' + '),
  )
}

// Options are actions, with locale applied only when drawing the prompt.
export function conversation(o) {
  const say = (zh, en, options = []) => ({ line: t(zh, en), options })
  const add = ['bagel', t('再来一个贝果', 'Add a bagel')]
  const finish = ['finish', t('谢谢，就这些', 'That’s all, thanks')]
  switch (o.stage) {
    case 'hello':
      return say(
        '早！今天最推荐蓝莓可颂，酥皮里裹着蓝莓。想吃点什么？',
        'Morning! My pick is the blueberry croissant. What sounds good?',
        [
          ['scone', t('来一块蓝莓司康', 'One blueberry scone')],
          [plan.special, t('试试蓝莓可颂', 'Try the blueberry croissant')],
          ['bagel', t('我要一个贝果', 'Just a bagel')],
        ],
      )
    case 'extra':
      return say('好嘞，还要别的吗？', 'Sure! Anything else?', [
        add,
        ['check', t('就这一块', 'Just the pastry')],
      ])
    case 'spread':
      return say('贝果要抹点什么？', 'What would you like on the bagel?', [
        ['cream', t('抹上酸奶油', 'Sour cream, please')],
        ['plain', t('不用抹酱', 'No spread')],
      ])
    case 'slices':
      return say('再切几片番茄放上去吗？', 'Sliced tomato on top?', [
        ['tomato', t('好，加番茄片', 'Yes, sliced tomato')],
        ['skip', t('不用了', 'No tomato')],
      ])
    case 'check':
      return say('我跟你对一下，点的是这些吗？', 'Let me read that back. Does this look right?', [
        ['confirm', t('没错，麻烦你了', 'That’s right')],
        ['restart', t('改一下', 'Change my order')],
      ])
    case 'walk':
      return say('好，跟我来，前面的窗口取餐！', 'Great! Follow me to the pickup window.')
    case 'serve':
      return say('趁热吃！', 'Here you go. Enjoy!')
    case 'taste':
      return say('先尝一口……', 'Taking a bite…')
    case 'ready': {
      const options = items(o)
        .filter((id) => !o.tasted.includes(id))
        .map((id) => [id, t('尝一口' + name(id), 'Taste the ' + name(id).toLowerCase())])
      const last = o.tasted.at(-1)
      const result =
        last === 'scone'
          ? t('酥松的司康里，蓝莓还是温的。', 'The blueberries are still warm inside the crumbly scone.')
          : last === 'croissant'
            ? t('酥皮簌簌落下，里面是酸甜的蓝莓。', 'Flakes of pastry give way to tart blueberries.')
            : last === 'bagel'
              ? t('刚烤过的贝果，外脆里韧。', 'The toasted bagel has a crisp edge and a chewy center.')
              : t('都齐了，想先尝哪个？', 'It’s all yours. What will you try first?')
      return { line: result, options: [...options, finish] }
    }
  }
}

export function choose(o, action) {
  if (!conversation(o).options.some(([key]) => key === action)) return o
  if (o.stage === 'ready')
    return action === 'finish' ? { ...o, stage: 'leave' } : { ...o, stage: 'taste', bite: action }
  if (action === 'restart') return fresh()
  if (action === 'bagel') return { ...o, stage: 'spread', bagel: true }
  if (o.stage === 'hello') return { ...o, stage: 'extra', pastry: action }
  if (o.stage === 'spread') return { ...o, stage: 'slices', cream: action === 'cream' }
  if (o.stage === 'slices') return { ...o, stage: 'check', tomato: action === 'tomato' }
  return { ...o, stage: action === 'confirm' ? 'walk' : 'check' }
}
