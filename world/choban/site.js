// X east, Z south in the shared Portland map. Local x south, z east for the kiosk.
export const origin = [883, -3329]
export const toMap = (x, z) => [origin[0] + z, origin[1] + x]
export const toLocal = (X, Z) => [Z - origin[1], X - origin[0]]

function project([lat, lon]) {
  return toLocal((lon + 122.807) * 78180, (45.486 - lat) * 111140)
}

// OSM road centerlines, south junction first. The kiosk itself has no confirmed survey.
export const avenue = [
  [45.5156579, -122.795372],
  [45.5159099, -122.7953695],
  [45.5161557, -122.7953653],
  [45.5165281, -122.7953386],
  [45.5169382, -122.7953339],
  [45.5171056, -122.79533],
].map(project)

export const choban = [
  [45.5156579, -122.795372],
  [45.515737, -122.795733],
  [45.5158587, -122.7962909],
  [45.5159506, -122.7967126],
].map(project)

export const restaurant = [
  [45.5161513, -122.7957086],
  [45.5161599, -122.796027],
  [45.516439, -122.7960129],
  [45.5164305, -122.7956925],
].map(project)
