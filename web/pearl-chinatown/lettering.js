// Original lettering, composed from text and simple shapes. No photographs or downloaded logos.
const art = {
  marquee: ['POWELL’S BOOKS', '#fff4d9', '#241f1a', 'bold 88px Georgia'],
  used: ['U S E D   &   N E W   B O O K S', '#b74b42', '#fff8e1', 'bold 77px Arial'],
  books: ['CITY  OF  BOOKS', '#fff2d8', '#342d2b', 'bold 69px monospace'],
  powells: ['POWELL’S BOOKS', '#473a31', '#ffefe0', 'bold 83px Georgia'],
  madehere: ['made\nhere', '#282e2e', '#fffdf3', 'bold italic 51px Arial', 165],
  hello: ['Hello from\nPortland', '#275440', '#f9e4ad', 'bold italic 46px Georgia', 265],
  deschutes: ['DESCHUTES\nB R E W E R Y', '#252521', '#ebbb76', 'bold 42px Georgia', 375],
  armory: ['PORTLAND CENTER STAGE', '#4b4642', '#f4f0d9', '65px Arial'],
  fullers: ['F U L L E R S', '#723f2e', '#7ad0db', 'bold 81px Georgia'],
  arcade: ['GROUND KONTROL', '#231a28', '#fcb3bf', 'bold italic 83px Arial'],
  gallery: ['PORTLAND CHINATOWN MUSEUM', '#b3b49e', '#292d28', 'bold 73px Arial'],
  gateway: ['埠 華 崙 砵', '#f5ebd5', '#6e3323', 'bold 66px serif', 366],
  back: ['家 一 海 四', '#f5ebd5', '#6e3323', 'bold 66px serif', 366],
  garden: ['蘭 蘇 園', '#d8d0b9', '#275044', 'bold 60px serif', 270],
  hung: ['HUNG FAR LOW', '#282931', '#ff5836', 'bold 53px Arial', 125, 740],
  ribs: ['CHOP SUEY', '#164c44', '#ede6bf', 'bold 48px Georgia', 450],
  cocktails: ['COCKTAILS', '#252b2b', '#efae5b', 'bold 39px Arial', 443],
  orox: ['OROX LEATHER CO.', '#453123', '#e9c595', 'bold 75px Georgia'],
  golden: ['GOLDEN HORSE   金 馬 海 鮮 酒 家', '#883032', '#fff0c1', 'bold 73px Arial'],
  republic: ['REPUBLIC CAFE', '#3c4a38', '#f5d591', 'bold 43px Georgia'],
  pizza: ['OLD\nTOWN\nPIZZA', '#3a2b27', '#ffedc0', 'bold 32px Georgia', 116],
}

export function lettering() {
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas')
  if (canvas) canvas.width = canvas.height = 2048
  const ctx = canvas?.getContext('2d'),
    coords = {}
  let row = 0
  for (const [key, [name, bg, fg, font, w = 508, h = 120]] of Object.entries(art)) {
    const x = (row % 4) * 512,
      y = Math.floor(row / 4) * 128
    row++
    // The narrow historic blade occupies unused space at the bottom of the atlas.
    const top = key === 'hung' ? 900 : y
    coords[key] = [x * 2, top * 2, w * 2, h * 2]
    if (!ctx) continue
    ctx.save()
    ctx.translate(x, top)
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = font
    ctx.fillStyle = fg
    const lines = key === 'hung' ? [...name] : name.split('\n')
    const lineHeight = h / (lines.length + 0.28)
    lines.forEach((s, j) =>
      ctx.fillText(s, w / 2, h / 2 + (j - (lines.length - 1) / 2) * lineHeight + 2, w * 0.94),
    )
    if (key === 'hello' || key === 'deschutes' || key === 'hung') {
      ctx.strokeStyle = key === 'hung' ? '#7dc5b1' : '#d3aa65'
      ctx.lineWidth = 4
      ctx.strokeRect(5, 5, w - 10, h - 10)
    }
    ctx.restore()
  }
  return { canvas, stretch: true, rect: (key) => coords[key] }
}
