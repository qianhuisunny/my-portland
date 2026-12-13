// Local redraws and typographic approximations. No remote images or fonts.
// [lettering, substrate, ink, face, motif, secondary line]. Transparent
// substrates are individual letters mounted directly on the facade.
const designs = {
  'Habitat for Humanity ReStore': ['ReStore', '#005694', '#fffefa', 'heavy', '', 'HABITAT FOR HUMANITY'],
  Qdoba: ['QDOBA', '#ef692b', '#fff9ec', 'heavy', '', 'MEXICAN EATS'],
  'Noodles & Company': ['NOODLES', '#c32425', '#ffefdd', 'heavy', '', '& COMPANY'],
  'USA Pawn and Jewelry': ['USA PAWN', '#103973', '#ffffff', 'heavy', '', 'AND JEWELRY'],
  'Bright Now! Dental': ['Bright Now!', '#f9f5ee', '#e23327', 'bold', '', 'DENTAL'],
  'Office Depot': ['Office Depot', null, '#cc1b21', 'heavy'],
  Pastini: ['PASTINI', '#392122', '#f8dab9', 'roman'],
  'Willamette Dental Group': ['Willamette', '#194955', '#fffdea', 'roman', '', 'DENTAL GROUP'],
  Jacksons: ['JACKSONS', '#b52335', '#ffffff', 'heavy'],
  'Olive Garden': ['Olive Garden', '#f6efdf', '#52642f', 'script', 'leaf', 'ITALIAN KITCHEN'],
  'Mud Bay': ['MUD BAY', '#db7637', '#191919', 'heavy'],
  "Papa Murphy's": ['Papa Murphy’s', '#b3222e', '#fffbec', 'script', '', 'TAKE N BAKE PIZZA'],
  'Einstein Bros. Bagels': ['EINSTEIN BROS.', '#f7b21f', '#252021', 'slab', '', 'BAGELS'],
  'Panda Express': ['PANDA EXPRESS', '#b91926', '#ffffff', 'heavy', '', 'CHINESE KITCHEN'],
  'Burger King': ['BURGER KING', '#ffb635', '#c12c1f', 'heavy'],
  'NAPA Auto Parts': ['NAPA', '#f7c838', '#193d78', 'heavy', '', 'AUTO PARTS'],
  'Safelite AutoGlass': ['Safelite', '#f7f7f5', '#bb1825', 'bold', '', 'AUTOGLASS'],
  'Black Bear Diner': ['BLACK BEAR DINER', '#543026', '#ffedba', 'slab', 'mountains'],
  'Comfort Inn': ['comfort', '#123c75', '#ffffff', 'bold', 'sun', 'INN'],
  'Damerow Ford Service': ['Ford', '#0b386d', '#fffefe', 'script', '', 'DAMEROW SERVICE'],
  Midas: ['MIDAS', '#ffcf30', '#1f1e19', 'heavy'],
  'Jiffy Lube': ['jiffy lube', '#971426', '#fcfcfa', 'bold'],
  'Pacific Pride': ['Pacific Pride', '#06388f', '#ffffff', 'bold'],
  'Sherwin-Williams': ['SHERWIN-WILLIAMS', '#154989', '#ffffff', 'bold'],
  "Wendy's": ['Wendy’s', '#bd162b', '#ffffff', 'script'],
  'Damerow Ford Truck Ranch': ['Ford', '#0b386d', '#fffefe', 'script', '', 'DAMEROW TRUCK RANCH'],
  'Beaverton Kia': ['KIA', null, '#141e29', 'bold', '', 'BEAVERTON'],
  'Beaverton Kia Used Cars': ['KIA', null, '#141e29', 'bold', '', 'BEAVERTON USED CARS'],
  'Hand & Stone Massage and Facial Spa': [
    'HAND & STONE',
    '#305454',
    '#f3eee5',
    'roman',
    '',
    'MASSAGE AND FACIAL SPA',
  ],
  'Veggie Grill': ['Veggie Grill', '#f08b20', '#fffef9', 'bold', 'leaf'],
  Firestone: ['Firestone', '#fff6e2', '#b91b26', 'slab'],
  'Kura Sushi': ['KURA SUSHI', '#ece0c0', '#2c2119', 'heavy', 'sun', 'REVOLVING SUSHI BAR'],
  'Cricket Wireless': ['cricket', '#171a1d', '#81bd47', 'heavy', '', 'WIRELESS'],
  'Sally Beauty': ['SALLY BEAUTY', null, '#c11220', 'bold'],
  'Carr Subaru': ['SUBARU', '#11478b', '#ffffff', 'heavy', '', 'CARR'],
  'Columbia Bank': ['Columbia Bank', '#21335e', '#ecddbe', 'roman', 'mountains'],
  Fastsigns: ['FASTSIGNS', '#f4f6f6', '#b32527', 'heavy'],
  'Batteries Plus Bulbs': ['Batteries Plus', '#163b36', '#e5ed44', 'bold', '', 'BULBS'],
  'Beaverton Hyundai': ['HYUNDAI', '#153869', '#ffffff', 'heavy', '', 'BEAVERTON'],
  ExtraMile: ['ExtraMile', '#1045a0', '#ffed8c', 'heavy'],
  'Beaverton Nissan': ['NISSAN', '#efefef', '#212123', 'heavy', '', 'BEAVERTON'],
  'Ten Seconds Yunnan Rice Noodle': [
    '十秒到  TEN SECONDS',
    '#a21921',
    '#ffeecc',
    'bold',
    '',
    'YUNNAN RICE NOODLE',
  ],
  'Honey Baked Ham': ['Honey Baked Ham', '#941d28', '#f2ce7a', 'roman'],
  'Nothing Bundt Cakes': ['Nothing Bundt Cakes', '#faf1e8', '#743f26', 'script'],
  Chimcking: ['CHIMCKING', '#ffc032', '#211a16', 'heavy'],
  Potbelly: ['Potbelly', '#d1202d', '#fff7ed', 'heavy', '', 'SANDWICH SHOP'],
  'Tous les Jours': ['TOUS les JOURS', '#144538', '#e9dfbf', 'roman', '', 'BAKERY  •  CAFÉ'],
  Trek: ['TREK', '#16171b', '#ffffff', 'heavy'],
  'YGF Malatang': ['杨国福   YGF MALATANG', '#066039', '#f9eaca', 'heavy'],
  'Metro by T-Mobile': ['metro', '#5b2786', '#ffffff', 'heavy', '', 'by T-Mobile'],
  'Tiger Sugar': ['TIGER SUGAR', '#171717', '#f5ce71', 'heavy', '', '老虎堂'],
  'Rodda Paint': ['RODDA PAINT', '#124477', '#ffffff', 'heavy'],
  'Video Only': ['VIDEO ONLY', '#003b91', '#ffe749', 'heavy'],
  Meineke: ['Meineke', '#f2bf2f', '#1f1d1a', 'heavy'],
  CosmoProf: ['CosmoProf', null, '#242322', 'roman'],
  'Hyatt House Portland/Beaverton': ['HYATT house', '#3a3431', '#ffffff', 'bold'],
  'Fred Meyer Jewelers': ['Fred Meyer', '#f1ece4', '#172a56', 'roman', '', 'J E W E L E R S'],
  'Fred Meyer Pharmacy': ['Fred Meyer', '#ffffff', '#c52c34', 'heavy', '', 'P H A R M A C Y'],
  'G Mart': ['G MART', '#ffffff', '#175788', 'heavy', '', 'KOREAN MARKET'],
  'Deadstock Coffee': ['DEADSTOCK', '#262523', '#ffefce', 'heavy', '', 'C O F F E E'],
  Canard: ['Canard', '#241c1b', '#f6eab8', 'script'],
  'La Hacienda Real': ['La Hacienda Real', '#b52f30', '#f1da85', 'roman'],
  'K-Town Korean BBQ': ['K-TOWN', '#121216', '#ec4b3d', 'heavy', '', 'KOREAN BBQ'],
  'Vanity Junkie': ['VANITY JUNKIE', '#19201e', '#ffffef', 'roman'],
  "March's Beauty Shop": ['March’s', '#fcf4eb', '#713232', 'script', '', 'B E A U T Y   S H O P'],
  'Black Hole Body Piercing & Tattoo': [
    'BLACK HOLE',
    '#11120e',
    '#e0bd7e',
    'slab',
    '',
    'BODY PIERCING  •  TATTOO',
  ],
  'Crystal Heart Books': ['Crystal Heart', '#583369', '#ffdfbd', 'roman', 'heart', 'B O O K S'],

  'Lionheart Coffee Company': ['Lionheart', '#fff8e6', '#20232a', 'script', 'heart', 'COFFEE COMPANY'],
  'The Whole Bowl': ['The Whole Bowl', '#fffef1', '#131d18', 'script', 'bowl'],
  'Bar June': ['J U N E', '#412027', '#f9b793', 'roman', '', 'BAR  •  BEAVERTON'],
  '1st Street Pocha': ['1ST ST POCHA', '#282421', '#ffcf8d', 'heavy', '', '일번가 포차'],
  'Koya Sushi': ['KOYA SUSHI', '#fbf3dc', '#302828', 'roman', 'sun'],
  'Nak Won': ['N A K   W O N', '#242729', '#fffbef', 'bold', '', 'KOREAN RESTAURANT'],
  'UR Mediterranean Restaurant': ['UR Mediterranean', '#114556', '#fbedc9', 'roman', 'leaf'],
  'La Floridita Latin Cafe': ['La Floridita', '#277983', '#fff7cc', 'script', '', 'LATIN CAFÉ'],
  Blutos: ['BLUTO’S', '#f4d299', '#9c3527', 'heavy', 'sun'],
  'Ate-Oh-Ate': ['Ate-Oh-Ate', '#8a281e', '#fcdea4', 'script', 'palm', 'HAWAIIAN'],
  'Hapa Pizza': ['HAPA PIZZA', '#f8ead5', '#be3827', 'heavy', 'slice'],
  'Top Burmese Bistro Royale': ['TOP BURMESE', '#102f30', '#f9d58c', 'roman', '', 'B I S T R O    R O Y A L E'],
  'Ava Roasteria': ['ava roasteria', '#4e2521', '#ffebc0', 'roman', 'cup'],
  'Loyal Legion': ['LOYAL LEGION', '#222628', '#f5c990', 'slab', '', 'OREGON  •  BEER HALL'],
  'Lazy Days': ['Lazy Days', '#385249', '#ffb865', 'script', 'sun', 'BREWING'],
  'Breakside Brewery': ['BREAKSIDE', '#243943', '#fff4de', 'heavy', 'mountains', 'BREWERY'],
  'Binary Brewing': ['BINARY', '#111c20', '#62d9b0', 'heavy', '', 'B R E W I N G   C O .'],
  'LoRo Coffee': ['loRo', '#d8e370', '#462513', 'heavy', '', 'C O F F E E'],
  'Ranch Pizza': ['ranch', '#f8ebe3', '#dc3829', 'heavy', 'slice', 'P I Z Z A'],
  'Family Cafe': ['Family Café', '#ffedcf', '#753023', 'script', 'cup'],
  'Forager Vintage': ['Forager', '#ebe1b9', '#404737', 'roman', 'leaf', 'V I N T A G E'],
  "Don's Favorite Foods": ['DON’S', '#efe8d0', '#822921', 'slab', '', 'FAVORITE FOODS'],
  "Ayman's Barbershop": ['AYMAN’S', '#192936', '#fff8df', 'bold', 'barber', 'B A R B E R S H O P'],
  "Vanek's Beaverton Shoe Repair": ['VANEK’S', '#6d3825', '#ffe8ab', 'slab', '', 'BEAVERTON   SHOE   REPAIR'],
  'Beaverton Sub Station': ['SUB STATION', '#dfb34b', '#3c251d', 'heavy', '', 'B E A V E R T O N'],
  "Chen's Dynasty": ['Chen’s Dynasty', '#a22218', '#ffda87', 'roman', 'seal'],
  'Clockwork Rose Tea Emporium': [
    'Clockwork Rose',
    '#262324',
    '#fbd598',
    'roman',
    'clock',
    'T E A   E M P O R I U M',
  ],
  Bootleggers: ['BOOTLEGGERS', '#322a2a', '#feedd3', 'slab', '', 'W H I S K E Y   B A R'],
  'Broadway Saloon': ['BROADWAY SALOON', '#58352d', '#ffe0a1', 'slab'],
  "Tito's Taquitos": ['Tito’s Taquitos', '#d3522a', '#fff5de', 'script', 'sun'],
  'Dos Hermanos Bakery': ['DOS HERMANOS', '#1e3938', '#ffe3b4', 'slab', 'wheat', 'B A K E R Y'],
  'Kitanda Espresso & Açaí': ['kitanda', '#672757', '#fff5df', 'heavy', 'leaf', 'ESPRESSO  &  AÇAÍ'],
  Mingo: ['MiNGO', '#28292a', '#fff5e4', 'roman', '', 'W E S T'],
  'Brickhaus Coffee': ['BRICKHAUS', '#182935', '#fff2df', 'heavy', 'cup', 'C O F F E E'],
  'Mio Sushi': ['mio sushi', '#2a1c1a', '#f8ede5', 'bold', 'sun'],
  'Siam Lotus': ['Siam Lotus', '#472034', '#f3ce87', 'script', 'leaf'],
  Kulfi: ['kulfi', '#ec7890', '#fff5d5', 'heavy', 'pop'],
  'Happy Lamb Hot Pot': ['快乐小羊  Happy Lamb Hot Pot', null, '#fffbeb', 'roman', 'lamb'],
  'Asian Family Market': ['亚洲超市  ASIAN FAMILY MARKET', null, '#ac231e', 'heavy'],
  Petco: ['petco', null, '#092d58', 'heavy'],
  'Teso Life': ['TESO LIFE', null, '#bc2422', 'heavy', '', 'テソライフ'],
  HomeGoods: ['HomeGoods', null, '#aa1c28', 'roman'],
  'Natural Grocers': ['Natural Grocers', null, '#196648', 'bold', 'leaf'],
  "Luke's Noodle House": ['Luke’s Noodle House', '#3a2522', '#f8e7be', 'roman', 'bowl'],
  'Akira Sushi': ['AKIRA SUSHI', '#171919', '#fbebd8', 'bold', 'sun'],
  'bb.q Chicken': ['bb.q  Chicken', '#fcf1e2', '#b91a23', 'heavy'],
  'Fashion Korea': ['FASHION KOREA', null, '#352136', 'bold'],
  GLISS: ['GLISS', null, '#213754', 'heavy'],
  'Big 5 Sporting Goods': ['BIG 5', '#d8292c', '#fffefa', 'heavy', '', 'SPORTING GOODS'],
  "Plato's Closet": ['plato’s closet', null, '#311a26', 'bold'],
  'Penzeys Spices': ['PENZEYS', '#fff5e6', '#9b2f28', 'slab', '', 'S P I C E S'],
  'Sola Salons': ['sola', null, '#204662', 'bold', '', 'S A L O N S'],
  'Phin Caphe & Boba': ['PHIN', '#15504a', '#ffe3c0', 'roman', '', 'CÀ PHÊ & BOBA'],
  Starbucks: ['STARBUCKS', '#006241', '#fffced', 'heavy', 'star', 'C O F F E E'],
  'New Seasons Market': ['NEW SEASONS', '#11452c', '#fff7df', 'bold', 'leaf', 'M A R K E T'],
  "Trader Joe's": ['TRADER JOE’S', null, '#ae2125', 'slab'],
  KeyBank: ['KeyBank', '#fff9f2', '#242021', 'bold', 'key'],
  'U.S. Bank': ['usbank', '#143c72', '#ffffff', 'heavy', 'shield'],
  'Bank of America': ['BANK OF AMERICA', '#fafafa', '#193d86', 'bold', 'flag'],
  Chase: ['CHASE', '#183454', '#ffffff', 'bold', 'octagon'],
  'Wells Fargo': ['WELLS FARGO', '#ce171d', '#ffe5a3', 'slab'],
  OnPoint: ['OnPoint', '#26442c', '#fff9dc', 'roman', 'leaf', 'COMMUNITY CREDIT UNION'],
  "McDonald's": ['McDonald’s', '#ba1b24', '#fff8eb', 'heavy', 'arches'],
  Chevron: ['Chevron', '#ffffff', '#0a4d9c', 'bold', 'chevron'],
  Shell: ['Shell', '#fff8e4', '#c72320', 'heavy', 'shell'],
  76: ['76', '#ef5a24', '#0b3682', 'heavy'],
  'Best Baguette': ['Best Baguette', '#fbdf7a', '#be2921', 'script', 'wheat'],
  'DQ Grill & Chill': ['DQ  Grill & Chill', '#a61c25', '#fffdf3', 'heavy'],
  'T-Mobile': ['T··Mobile', '#ce006a', '#ffffff', 'roman'],
  'AT&T': ['AT&T', '#ffffff', '#1a1d26', 'bold', 'globe'],
  'FedEx Office': ['FedEx Office', '#f9f7f5', '#482585', 'heavy'],
  'The UPS Store': ['The UPS Store', '#462c1a', '#ffcf64', 'bold', 'shield'],
  'Taco Bell': ['TACO BELL', '#6a2298', '#ffffff', 'heavy'],
  Goodwill: ['goodwill', '#094f95', '#ffffff', 'heavy'],
  'Fred Meyer': ['Fred Meyer', null, '#bd2530', 'heavy'],
  "Tammie's Hobbies": ['TAMMIE’S HOBBIES', '#b51f22', '#fffde7', 'heavy'],
  'Buffalo Wild Wings': ['BUFFALO WILD WINGS', '#ffbc25', '#181818', 'heavy'],
  "Carina's Bakery": ['Carina’s Bakery', '#276473', '#fbf4c3', 'script', 'wheat'],
}
const swatches = [
  ['#632a26', '#ffe0b1', 'slab'],
  ['#153945', '#faebd5', 'bold'],
  ['#fff2d6', '#353125', 'roman'],
  ['#304933', '#fbe1b5', 'roman'],
  ['#23212a', '#fff4dc', 'heavy'],
  ['#f2c376', '#522418', 'bold'],
  ['#385258', '#efdeb3', 'script'],
  ['#394136', '#ffd8a0', 'bold'],
  ['#faf0e0', '#803125', 'script'],
]
export const hasDesign = (name) => Object.hasOwn(designs, name)
export function lettering(name) {
  const known = designs[name]
  if (known) return known
  const hash = [...name].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 0)
  const [bg, fg, face] = swatches[hash % swatches.length]
  const words = name.split(' ')
  let caption = ''
  if (name.length > 19 && words.length > 1) {
    let i = 1
    while (i < words.length - 1 && words.slice(0, i).join(' ').length < name.length * 0.46) i++
    caption = words.splice(i).join(' ').toUpperCase()
  }
  const text = words.join(' ')
  return [face === 'bold' || face === 'slab' ? text.toUpperCase() : text, bg, fg, face, '', caption]
}

const typefaces = {
  script: 'italic bold 65px "Brush Script MT","URW Chancery L",Georgia,serif',
  roman: 'bold 59px Georgia,serif',
  slab: '900 55px Rockwell,Georgia,serif',
  bold: '700 58px Arial,sans-serif',
  heavy: '900 64px "Arial Black",Arial,sans-serif',
}

function motif(ctx, icon, ink) {
  const fill = (c, d) => {
    ctx.fillStyle = c
    ctx.fill(new Path2D(d))
  }
  const circle = (c, x, y, r) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = c
    ctx.fill()
  }
  const line = (d, w, c = ink) => {
    ctx.strokeStyle = c
    ctx.lineWidth = w
    ctx.lineCap = 'round'
    ctx.stroke(new Path2D(d))
  }
  if (icon === 'lamb') {
    fill(
      ink,
      'M11 39Q3 24 19 25Q16 17 30 19Q40 7 52 21Q62 14 65 24Q78 29 70 41L63 43Q62 56 45 55L41 67H34L33 51L23 51L17 64H11Z',
    )
    fill('#392e24', 'M45 26Q63 20 64 35L58 45L48 41Z')
    circle(ink, 57, 31, 2)
    line('M51 23C30 5 26 41 40 37Q49 33 41 28', 5, '#584438')
  } else if (icon === 'heart') {
    fill(ink, 'M40 67Q-6 35 15 19Q26 10 40 23Q54 10 65 19Q86 35 40 67')
    line('M18 35H30L35 42L41 26L47 48L52 35H61', 3, '#fff7e6')
  } else if (icon === 'bowl') {
    fill('#96bd36', 'M6 39H73Q70 67 40 67Q12 65 6 39')
    for (const x of [25, 40, 55]) line('M' + x + ' 31q8 -7 0 -12t1 -10', 3)
  } else if (icon === 'sun') {
    circle('#cf3627', 40, 40, 28)
    line('M12 48H67M21 57H60', 3, '#ffe1ad')
  } else if (icon === 'wheat' || icon === 'leaf') {
    line('M18 67L62 13', 4)
    fill(icon === 'leaf' ? '#84a150' : '#d99941', 'M16 58Q-1 16 65 10L16 58 M24 68L69 17Q73 66 24 68')
  } else if (icon === 'cup') {
    fill(ink, 'M10 33H57Q56 61 36 61Q13 61 10 33')
    line('M56 37Q79 33 60 50H51 M10 66H60 M27 24Q40 18 31 10 M43 24Q54 17 45 9', 4)
  } else if (icon === 'arches') line('M8 66C10 -9 37 -3 40 56C44 -3 70 -9 72 66', 9, '#ffc726')
  else if (icon === 'clock') {
    circle(ink, 40, 40, 33)
    circle('#272422', 40, 40, 29)
    for (let i = 0; i < 12; i++)
      circle(ink, 40 + 25 * Math.cos((i * Math.PI) / 6), 40 + 25 * Math.sin((i * Math.PI) / 6), 2)
    line('M40 22V40L55 46', 3)
  } else if (icon === 'slice') {
    fill('#df9435', 'M9 24Q40 4 71 24L40 73Z')
    for (const [x, y] of [
      [32, 29],
      [50, 30],
      [40, 49],
    ])
      circle('#ae2822', x, y, 6)
  } else if (icon === 'palm')
    line('M39 68Q30 29 46 21Q25 10 12 30 M45 22Q25 24 18 49 M44 21Q63 11 72 31 M43 23Q62 27 61 47', 6)
  else if (icon === 'barber') {
    fill('#fff4df', 'M24 8H56V72H24Z')
    for (let j = 0; j < 3; j++)
      fill(j === 1 ? '#145599' : '#c02322', 'M24 ' + (25 + j * 19) + 'l32 -14v9l-32 14Z')
  } else if (icon === 'mountains') line('M8 59L29 28L43 46L56 19L74 59Z', 5)
  else if (icon === 'star') {
    circle(ink, 40, 40, 34)
    circle('#006241', 40, 40, 30)
    fill(ink, 'M40 12L46 23H59L49 33L53 46L40 39L28 46L31 33L21 23H34Z')
    line('M20 43Q13 60 34 56L40 48L46 56Q67 60 60 43 M27 60Q40 67 53 60', 3)
  } else if (icon === 'octagon') {
    for (let i = 0; i < 4; i++) {
      ctx.save()
      ctx.translate(40, 40)
      ctx.rotate((i * Math.PI) / 2)
      fill('#1382d0', 'M-25 -12V-22L-14 -33H18V-12Z')
      ctx.restore()
    }
  } else if (icon === 'pop') {
    line('M40 45V70', 7, '#ffc37a')
    fill(ink, 'M20 54V28A20 20 0 0 1 60 28V54Z')
  } else if (icon === 'key') {
    circle('#c8281d', 24, 36, 17)
    circle('#fff8ef', 24, 36, 7)
    line('M39 36H70M65 36V49M53 36V46', 8, '#c8281d')
  } else if (icon === 'chevron' || icon === 'flag') {
    for (let i = 0; i < 2; i++)
      fill(i ? '#ce2b27' : '#1a57a7', 'M8 ' + (15 + i * 24) + 'l32 10l32 -10v19l-32 10l-32 -10Z')
  } else if (icon === 'shell') {
    line('M21 65L8 40Q10 11 40 11T72 40L59 65Z', 8)
    fill('#ffce26', 'M21 65L8 40Q10 11 40 11T72 40L59 65Z')
    for (let i = -2; i <= 2; i++) line('M40 64L' + (40 + i * 12) + ' 21', 3)
  } else if (icon === 'shield') fill('#db632c', 'M12 13H68V48L40 69L12 48Z')
  else if (icon === 'globe') {
    circle('#03a1d8', 40, 40, 34)
    for (let j = 18; j < 60; j += 9) line('M6 ' + j + 'q24 13 68 0', 3, 'white')
  } else if (icon === 'seal') fill(ink, 'M13 13H67V67H13Z')
}

// Up to 512 × 100 per name, with UV padding. Ink bounds keep short marks legible.
// One atlas for all rendered blocks, including blades and cart headers.
export function brandAtlas(names, design = lettering) {
  const size = 4096
  const unique = [...new Set(names)]
  const cell = 512
  const height = Math.min(100, Math.floor(size / Math.ceil(unique.length / 8)))
  if (height < 64) throw Error('Split shop atlas into another district')
  const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null
  const rects = new Map()
  if (canvas) {
    const scale = window.matchMedia('(pointer: coarse)').matches ? 0.5 : 1
    canvas.width = canvas.height = size * scale
    const ctx = canvas.getContext('2d')
    ctx.scale(scale, scale)
    unique.forEach((name, i) => {
      const [title, bg, ink, font, icon, caption] = design(name)
      const x = (i % 8) * cell,
        y = Math.floor(i / 8) * height
      ctx.save()
      ctx.translate(x, y)
      ctx.beginPath()
      ctx.rect(0, 0, 512, height)
      ctx.clip()
      if (bg) {
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, 512, height)
      } else {
        ctx.shadowColor = '#211916'
        ctx.shadowOffsetX = -2
        ctx.shadowOffsetY = 4
        ctx.shadowBlur = 3
      }
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'center'
      ctx.font = typefaces[font]
      const iconWidth = icon ? 82 : 0
      const width = Math.min(
        492,
        Math.max(125, ctx.measureText(title).width + iconWidth + 15, (caption?.length || 0) * 14),
      )
      const center = 256 + iconWidth / 2
      if (icon) {
        ctx.save()
        ctx.translate(256 - width / 2, (height - 80) / 2)
        motif(ctx, icon, ink)
        ctx.restore()
      }
      ctx.fillStyle = ink
      const mid = height / 2 + (caption ? -10 : 2)
      if (!bg) {
        ctx.strokeStyle = ink === '#fffbeb' ? '#4b3833' : '#fff8ea'
        ctx.lineWidth = 3
        ctx.strokeText(title, center, mid, width - iconWidth - 8)
      }
      ctx.fillText(title, center, mid, width - iconWidth - 8)
      if (caption) {
        ctx.font = 'bold 19px Arial'
        ctx.fillText(caption, center, height - 15, width - iconWidth - 12)
      }
      ctx.restore()
      rects.set(name, [256 + x - width / 2 - 5, y, width + 10, height])
    })
  }
  return { canvas, rect: (name) => rects.get(name) || [0, 0, 400, 88] }
}
