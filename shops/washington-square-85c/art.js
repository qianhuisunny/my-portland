export function bakeryArt({ c, tile, rect, ellipse, gradient, label, line }) {
  const milk = '#fff2db',
    ink = '#3f2c24',
    red = '#af2828'
  tile('bakery-cafe', 1280, 888, 768, 384, (w, h) => {
    rect(gradient(0, 0, w, h, '#ead9bc', '#fffdf2', '#bb8f6d'), 0, 0, w, h)
    for (let j = 0; j < 4; j++) ellipse('#cfa36e2e', 600, 266, 280 - j * 44, 87 - j * 14, 0.33)
    for (const k of [1, -1]) {
      c.save()
      c.translate(561 + 64 * k, 158 + 41 * k)
      c.rotate(-0.21 * k)
      ellipse('#48322e3e', 0, 114, 73, 17)
      line(gradient(-86, 0, 91, 0, '#976046', milk, '#80533b', ink), [
        [-66, -84],
        [-48, 111],
        [48, 111],
        [66, -84],
      ])
      line(gradient(-50, 0, 60, 0, '#673523', '#bc774d', '#5b3325'), [
        [-62, -53],
        [-46, 105],
        [46, 105],
        [62, -53],
      ])
      ellipse(milk, 0, -84, 66, 19)
      ellipse('#f8e1c0', 0, -88, 56, 13)
      ellipse(red, 0, 13, 34, 32)
      label('85°C', milk, 0, 22, 25, 58, '500', 'Georgia')
      c.restore()
    }
    label('85°C Bakery Cafe', red, 211, 89, 32, 333)
    label('Sea Salt', ink, 202, 184, 73, 345, 'normal', 'Georgia')
    label('Coffee', ink, 215, 254, 78, 346, 'italic', 'Georgia')
    label('C O F F E E    /    T E A', ink, 212, 320, 17, 324)
  })
  const names = [
    ['BREAD', 'Marble Taro', 'Brioche', 'Milk Pudding', 'Milk Bread'],
    ['COFFEE', '85°C Coffee', 'Sea Salt Coffee', 'Café Latte', 'Americano'],
    ['TEA', 'Jasmine Green Tea', 'Black Tea', 'Milk Tea', 'Oolong Tea'],
    ['CAKES', 'Strawberry', 'Chocolate', 'Tiramisu', 'Cheesecake'],
  ]
  for (const [i, [group, ...items]] of names.entries()) {
    tile('bakery-' + i, i * 512, 1272, 512, 264, (w, h) => {
      rect(gradient(0, 0, w, h, '#222729', '#253132', '#141616'), 0, 0, w, h)
      label(group, '#f1c079', 137, 54, 32, 238, '500', 'Georgia')
      rect('#886a51', 24, 71, 231, 1.5)
      for (let j = 0; j < items.length; j++) label(items[j], milk, 137, 105 + j * 39, 22, 231, '400')
      if (i === 0 || i === 3) {
        for (const [x, y, a] of [
          [340, 107, -0.45],
          [410, 88, 0.31],
          [379, 174, 0.22],
        ]) {
          c.save()
          c.translate(x, y)
          c.rotate(a)
          ellipse('#0a0b0c77', 4, 8, 67, 51)
          ellipse(gradient(0, -46, 0, 51, '#ffe9b0', i ? '#934122' : '#c6732c', '#6b2c1a'), 0, 0, 64, 49)
          for (let j = -2; j < 3; j++) ellipse(i ? '#fccecb' : milk, j * 19, -7, 3.5, 28 - Math.abs(j) * 5, 0.6)
          if (i) for (let j = -2; j < 3; j++) ellipse('#d73535', j * 12, -19 + j * 4, 10, 11, 0.62)
          c.restore()
        }
      } else
        for (const k of [-1, 1]) {
          c.save()
          c.translate(380 + k * 46, 131 + k * 21)
          c.rotate(-0.14 * k)
          line(gradient(-52, -9, 53, 4, '#6a3522', '#f1c081', i === 2 ? '#febd5a' : '#855235', '#63331e'), [
            [-53, -81],
            [53, -81],
            [41, 77],
            [-41, 77],
          ])
          ellipse(milk, 0, -80, 53, 12)
          ellipse('#eac599', 0, -81, 45, 8)
          rect(red, -23, -13, 46, 43, 4)
          label('85°C', milk, 0, 16, 17, 41)
          c.restore()
        }
    })
  }
}
