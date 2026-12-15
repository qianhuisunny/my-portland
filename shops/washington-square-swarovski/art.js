// Jewellery campaigns for the illuminated side cases. Facets are built
// from several sets of vertices instead of a radial glow or a photograph.
export function crystalArt({ c, tile, rect, ellipse, gradient, label, line }) {
  const silk = ['#d0b098', '#9a747b', '#343454', '#6f9693']
  for (let i = 0; i < 4; i++)
    tile('gem-' + i, i * 320, 888, 320, 384, (w, h) => {
      const bg = silk[i]
      rect(gradient(0, 0, w * 0.9, h, bg, i % 2 ? '#efceae' : '#dacfd4', bg), 0, 0, w, h)
      const metal = gradient(55, 50, 248, 320, '#6e5034', '#fffdf9', '#f4c581', '#775434', '#fffdec', '#c58554')
      for (let k = 0; k < 6; k++) {
        c.beginPath()
        c.ellipse(149, 178, 106 + 16 * k, 226 + 15 * k, 0.55, 0, Math.PI * 2)
        c.lineWidth = 1.2
        c.strokeStyle = '#ffffff52'
        c.stroke()
      }
      function gem(x, y, r, spin) {
        c.save()
        c.translate(x, y)
        c.rotate(spin)
        const colors = [
          ['#f4d9ef', '#c2778e', '#fffdf8', '#683447', '#dba4b0', '#fff1fc'],
          ['#d2f5ff', '#5073a6', '#eef7ff', '#29264c', '#8faedd', '#fcfaff'],
          ['#d6fff0', '#288e73', '#fff', '#134147', '#6fbea8', '#77a9bd'],
          ['#ebedf3', '#919ab0', '#fff', '#484453', '#b9c6da', '#fbf4fd'],
        ][i]
        ellipse('#2d272536', 5, 8, r * 1.083, r * 1.287)
        ellipse(metal, 0, 0, r * 1.066, r * 1.244)
        const v = (a, j) => [r * j * Math.cos((a * Math.PI) / 6), r * j * 1.189 * Math.sin((a * Math.PI) / 6)]
        for (let j = 0; j < 12; j++) {
          line(colors[(j * 2 + i) % 6], [v(j, 1), v(j + 1, 1), v(j + 0.5, 0.626)])
          line(colors[(j * 3 + i + 1) % 6], [v(j, 1), v(j - 0.5, 0.626), v(j + 0.5, 0.626)])
          line(colors[(j + i) % 6], [v(j - 0.5, 0.626), v(j + 0.5, 0.626), [r * 0.174, -r * 0.213]])
        }
        c.restore()
      }
      if (i === 0 || i === 2) {
        for (let k = -1; k <= 1; k += 2)
          for (let j = 0; j < 32; j++) {
            const u = j / 32
            ellipse(metal, 160 + k * (135 - 126 * u), -6 + 177 * u, 2.71, 4.77, k * 0.535)
          }
        gem(160, 218, 57, 0.29)
        gem(160, 143, 14, -0.28)
      } else {
        for (const k of [-1, 1]) {
          ellipse(metal, 160 + k * 54, 125, 34, 49)
          ellipse(bg, 160 + k * 54, 125, 27, 42)
          gem(160 + k * 54, 213, 39, k * 0.273)
          gem(160 + k * 54, 146, 12, -k * 0.27)
        }
      }
      for (const [x, y] of [
        [84, 202],
        [194, 140],
        [213, 242],
      ]) {
        line('#fffdf3', [
          [x, y - 18],
          [x + 2, y - 2],
          [x + 12, y],
          [x + 2, y + 2],
          [x, y + 18],
          [x - 2, y + 2],
          [x - 12, y],
          [x - 2, y - 2],
        ])
      }
      label('SWAROVSKI', '#fffdfb', 160, 345, 30, 264, 'normal', 'Georgia,serif')
    })
}
