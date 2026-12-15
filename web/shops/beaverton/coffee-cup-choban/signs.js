import * as T from 'three'

export function signs(group) {
  function panel([x, y, z, w, h, side], draw) {
    const c = document.createElement('canvas')
    c.width = 1024
    c.height = Math.round((1024 * h) / w)
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#fff9e9'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    draw(ctx, c.height)
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    )
    mesh.position.set(x, y, z)
    if (side) mesh.rotation.y = -Math.PI / 2
    group.add(mesh)
  }
  panel([-4.6, 2.934, 0.074, 2.94, 0.52], (c, h) => {
    c.font = '900 219px Georgia,serif'
    c.shadowColor = '#203856'
    c.shadowOffsetY = 4
    for (let i = 0; i < 6; i++) c.fillText('COFFEE'[i], 85 + i * 170, h * 0.57, 155)
  })
  function logo(c, h) {
    c.fillStyle = '#1d1922'
    c.fillRect(0, 0, 1024, h)
    c.fillStyle = c.strokeStyle = '#fff9ed'
    c.font = 'italic ' + Math.floor(h * 0.75) + 'px "Snell Roundhand", cursive'
    c.fillText('Coffee.Cup', 444, h * 0.51, 824)
    c.lineWidth = 8
    c.beginPath()
    c.arc(910, h * 0.48, 60, 0, Math.PI)
    c.closePath()
    c.moveTo(970, h * 0.48)
    c.bezierCurveTo(1014, h * 0.44, 1022, h * 0.67, 948, h * 0.69)
    c.moveTo(913, h * 0.35)
    c.bezierCurveTo(890, h * 0.19, 930, h * 0.21, 920, h * 0.07)
    c.stroke()
  }
  panel([0.01, 2.918, 0.433, 1.2, 0.25], logo)
  panel([-6.688, 3.735, -1.35, 1.93, 0.58, true], logo)
  panel([-6.48, 3.022, -1.35, 0.56, 0.263, true], (c, h) => {
    c.lineWidth = 16
    c.strokeStyle = '#6576ff'
    c.shadowColor = '#4848ff'
    c.shadowBlur = 20
    c.beginPath()
    c.ellipse(512, h / 2, 480, h * 0.435, 0, 0, Math.PI * 2)
    c.stroke()
    c.fillStyle = c.shadowColor = '#ff515d'
    c.font = 'bold 294px sans-serif'
    c.fillText('OPEN', 512, h * 0.54, 825)
  })
  panel([-6.51, 1.48, -1.88, 0.64, 0.46, true], (c, h) => {
    c.fillRect(0, 0, 1024, h)
    c.fillStyle = '#3a604e'
    c.font = 'bold 156px Georgia'
    c.fillText('Breakfast', 512, 157)
    c.fillText('Sandwich', 512, 336)
    c.fillRect(0, 493, 1024, 260)
    c.font = '64px Georgia'
    c.fillStyle = 'white'
    c.fillText('SERVED ALL DAY', 512, 608)
  })
  panel([1.12, 1.639, 0.078, 0.84, 1.2], (c, h) => {
    c.fillStyle = '#1b2534'
    c.fillRect(0, 0, 1024, h)
    c.strokeStyle = c.fillStyle = '#fff3dc'
    c.lineWidth = 9
    c.strokeRect(16, 16, 992, h - 32)
    c.fillRect(510, 202, 3, 1138)
    c.font = 'italic 112px Georgia'
    c.fillText('Coffee.Cup', 512, 123)
    c.textAlign = 'left'
    const columns = [
      [
        'ESPRESSO',
        'Americano',
        'Cappuccino',
        'Caffè Latte',
        'Vanilla Latte',
        'Mocha',
        'White Mocha',
        'Caramel Latte',
        'Breve',
        '',
        'COFFEE',
        'Drip Coffee',
        'Cold Brew',
        'Iced Coffee',
      ],
      [
        'MORE DRINKS',
        'Chai Latte',
        'Hot Chocolate',
        'Hot Tea',
        'Iced Tea',
        'Italian Soda',
        'Smoothies',
        '',
        'BAKERY',
        'Blueberry Croissant',
        'Blueberry Scone',
        'Bagels',
        'Breakfast Sandwich',
      ],
    ]
    columns.forEach((lines, j) =>
      lines.forEach((line, i) => {
        const title = line.toUpperCase() === line
        c.font = title ? 'bold 49px Georgia' : '43px sans-serif'
        c.fillStyle = title ? '#ffd29b' : 'white'
        c.fillText(line, 62 + 510 * j, 262 + 79 * i, 401)
      }),
    )
  })
}
