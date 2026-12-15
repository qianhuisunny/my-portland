// Local display centre, distance inwards, width, depth, fixture.
// Positive transverse distance runs towards the north end of the Sephora windows.
export const shelving = [
  [0, 4.4, 3.9, 1.12, 'minis'],
  [-4.5, 4.4, 2.08, 1.22, 'feature'],
  [4.5, 4.4, 2.08, 1.22, 'feature'],
  [-4.7, 8.1, 2.25, 1.05, 'makeup'],
  [4.7, 8.1, 2.25, 1.05, 'makeup'],
  [0, 9.4, 5.05, 1.5, 'service'],
  [-4.7, 12.2, 2.25, 1.05, 'makeup'],
  [4.7, 12.2, 2.25, 1.05, 'makeup'],
  ...[15.7, 19.3, 22.9, 26.5].flatMap((z, i) =>
    [-4.5, 0, 4.5].map((x) => [x, z, 2.7, 1.02, i % 2 ? 'fragrance' : 'makeup']),
  ),
]
export const depth = 29.85
export const halfEntry = 2.68
