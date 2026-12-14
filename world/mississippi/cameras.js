// QA cameras only. These are links to the source viewer, never image tiles or GIS inputs.
// Longitude and latitude follow the project projection. Vehicle eye height is an estimate.
export const frames = [
  [
    'kitchen',
    '4035 N Mississippi',
    45.5526072,
    -122.6755258,
    300,
    5,
    79,
    '2025-04',
    'Lsv2dG0L0CJy4AaFZmuxQg',
  ],
  ['pure', 'Pure Salon Spa', 45.5522332, -122.6755262, 90, 4, 86, '2025-04', 'Gqqinf-3wDlX58iRWKbMWg'],
  [
    'rite',
    'Nu Rite Way Food Center',
    45.5518202,
    -122.6755321,
    266,
    2,
    78,
    '2025-04',
    'ypcgPBttxMH2guCTnXuVSg',
  ],
  ['fare', 'Fare Well Tattoo', 45.5519068, -122.6755293, 90, 3, 68, '2025-04', '6aGPXsmD-Maz-89su3AoBw'],
  ['crow', 'Crow Bar', 45.5516418, -122.6755351, 90, 4, 86, '2025-04', 'HVPV_8X-uIexyEUa3H5iUw'],
  ['nails', 'Boise Nail & Spa', 45.5507352, -122.6755407, 270, 3, 70, '2025-04', 'Gc-SAMx3HJIVo1Op6_doyQ'],
  ['optik', 'Optik PDX', 45.5504646, -122.6755437, 90, 6, 84, '2025-04', 'NaCpH7goIwxbpSs4ZM8fBw'],
  ['blue', 'Kimchee & Rice', 45.5502812, -122.6755463, 270, 4, 82, '2025-04', 'aBpqDysKepjrF3VOvbj4LQ'],
  ['hard', 'Hard Case Tattoo', 45.5492808, -122.6755467, 90, 3, 73, '2025-04', 'wvnbz6JP3QBa77ap3Dm1dA'],
  ['barre', 'barre3', 45.5523337, -122.6667134, 270, 4, 82, '2024-09', 'opqx0lcSNTdTQMr9emMyDQ'],
  [
    'coffee',
    'Proud Mary Roastery',
    45.5516086,
    -122.6667038,
    270,
    5,
    88,
    '2024-09',
    'UJtI-c6wD3H0QWRSZ4I1Yw',
  ],
  ['hypnos', 'Hypnos Coffee', 45.5500564, -122.6666927, 270, 4, 87, '2025-05', '3UvhZL2EMunm0hb3SCf8xg'],
  ['maui', 'Maui’s', 45.5486143, -122.6667094, 90, 3, 88, '2024-09', 'HVJhx2tQ7QABxmodFefurg'],
  ['market', 'Williams St. Market', 45.5484302, -122.6667073, 90, 3, 86, '2024-09', '8JrmjQrxuaRaPVdhgHuCsg'],
  ['prost', 'Prost! Marketplace', 45.5543797, -122.6755475, 277, 2, 90, '2025-04', 'phMerjQPUMOoefq2JixWOg'],
  ['brew', 'Prost!', 45.5544772, -122.6755462, 270, 3, 87, '2025-04', 'gYORc_m-x5biUMco7MQxXQ'],
].map(([id, title, lat, lon, heading, tilt, fov, month, pano]) => ({
  id,
  title,
  x: (lon + 122.675) * 78180,
  z: (45.551 - lat) * 111140,
  eye: 2.5,
  yaw: (-heading * Math.PI) / 180,
  pitch: (tilt * Math.PI) / 180,
  fov,
  month,
  source:
    'https://www.google.com/maps/@?api=1&map_action=pano&pano=' +
    pano +
    '&viewpoint=' +
    lat +
    ',' +
    lon +
    '&heading=' +
    heading +
    '&pitch=' +
    tilt +
    '&fov=' +
    fov,
}))
