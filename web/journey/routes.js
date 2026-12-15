// Each stop is a directed walk, in metres in its own district. The last
// point is where to stop walking. The separate focus point is where to look.
export const districts = {
  beaverton: 'Beaverton',
  nw23: 'NW 23rd · Nob Hill',
  'pearl-chinatown': 'Pearl · Chinatown',
  downtown: 'Downtown · PSU',
  mississippi: 'Mississippi · Williams',
}

export const walks = {
  watson: {
    area: 'beaverton',
    name: 'Lionheart Coffee',
    cue: [
      '从 Watson 街角往东，沿左侧红砖店面的橱窗走到入口。',
      'Head east from Watson. Follow the windows of the brick building on your left.',
    ],
    path: [
      [58.9, -42.65],
      [77.264, -50.799],
    ],
    focus: [77.78, -54.34],
  },
  kearney: {
    area: 'nw23',
    name: 'Salt & Straw',
    cue: [
      '沿 23 街向北，留意右手边 838 号的冰淇淋柜。',
      'Walk north on 23rd. Look to the right for the ice cream counter at number 838.',
    ],
    path: [
      [3.771, -262.554],
      [3.54, -272],
      [3.195, -284],
      [2.98, -291],
      [1.4, -296],
    ],
    focus: [4.845, -295.89],
  },
  books: {
    area: 'pearl-chinatown',
    name: 'Powell’s City of Books',
    cue: [
      '沿 10 街往南，绕过书店转角，再回望街口的灯箱。',
      'Follow 10th south, round the corner and look back at the bookstore sign.',
    ],
    path: [
      [-167.78, 61],
      [-167.44, 75],
      [-167.23, 79.88],
      [-166.9, 82.6],
      [-166.12, 98.32],
      [-150.3, 97.63],
      [-150.1, 99.1],
    ],
    focus: [-168.585, 79.139],
  },
  pioneer: {
    area: 'downtown',
    name: 'Pioneer Place',
    cue: [
      '沿 Yamhill 的轨道往东，在转角看玻璃后面的长桌。',
      'Follow the tracks east on Yamhill to the glass storefront on the corner.',
    ],
    path: [
      [-73, -1245],
      [-67, -1243],
      [-65, -1242],
      [-65, -1230],
      [-59, -1227],
      [-57, -1225],
      [-51, -1224],
      [-45, -1221],
      [-44, -1220],
      [-38, -1219],
    ],
    focus: [-39, -1213],
  },
  market: {
    area: 'mississippi',
    name: 'Prost Marketplace',
    cue: [
      '沿 Mississippi 往南，右转走进餐车庭院。',
      'Head south on Mississippi and turn right into the food cart courtyard.',
    ],
    path: [
      [-46, -396],
      [-47, -396],
      [-48, -390],
      [-47, -384],
      [-47, -378],
      [-48, -375],
      [-54, -375],
      [-60, -375],
    ],
    focus: [-68, -378],
  },
  davis: {
    area: 'pearl-chinatown',
    name: 'Fuller’s Coffee Shop',
    cue: [
      '沿 Davis 往东，在第九大道右转，走到咖啡店的长窗前。',
      'Go east on Davis. Turn right at 9th and walk up to the diner windows.',
    ],
    path: [
      [-122.9, -62.6],
      [-90.4, -63.5],
      [-76.93, -64.05],
      [-75.8, -53],
    ],
    focus: [-73.4, -53],
  },
  williams: {
    area: 'mississippi',
    name: 'Proud Mary Roastery',
    cue: [
      '沿 Williams 向南走，向右看咖啡店的门面。',
      'Walk south on Williams and look right for the roastery.',
    ],
    path: [
      [639, -110],
      [639, -104],
      [640, -98],
      [640, -76],
      [642, -71],
    ],
    focus: [637.735, -70.98],
  },
}

export const trips = [
  {
    id: 'highlights',
    title: ['一日精华游', 'Portland highlights'],
    legs: ['watson', 'kearney', 'books', 'pioneer', 'market'],
  },
  { id: 'coffee', title: ['咖啡店巡礼', 'Coffee walk'], legs: ['watson', 'davis', 'williams'] },
]

export function cityURL(current, target, here) {
  const root = new URL(current === 'beaverton' ? './' : '../../', here)
  return new URL(target === 'beaverton' ? './' : 'web/' + target + '/', root)
}

export function walkURL(current, trip, key, here) {
  const url = cityURL(current, walks[key].area, here)
  url.searchParams.set('walk', trip.id)
  url.searchParams.set('leg', key)
  return url
}

export function selectedWalk(area, here) {
  const { searchParams, hash } = new URL(here)
  const key = searchParams.get('leg')
  const trip =
    searchParams.get('walk') === 'lucky' && Object.hasOwn(walks, key)
      ? { id: 'lucky', title: ['试试手气', 'Feeling lucky'], legs: [key] }
      : trips.find((t) => t.id === searchParams.get('walk'))
  if (hash || !trip?.legs.includes(key) || walks[key].area !== area) return null
  return { trip, key, leg: walks[key], index: trip.legs.indexOf(key) }
}

// Deliberately pick from short walks, never arbitrary coordinates or walls.
export function lucky(area, random = Math.random) {
  const options = Object.keys(walks).filter((id) => walks[id].area !== area)
  return options[Math.floor(random() * options.length)]
}
