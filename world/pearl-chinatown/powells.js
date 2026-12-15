// Looking at each wall, left to right. Numbers count the main panes in
// one masonry opening. Transoms, doors and their sidelights are separate.
// The two entry abscissae retain the survey plan's estimated thresholds.
export const bookFronts = [
  { id: 681305114, side: 'S', style: 'corner', units: [3, 3, 3, 3, 'entry'], entryX: -173.669 },
  { id: 681305114, side: 'E', style: 'corner', units: ['foyer', 3, 3, 3, 3] },
  { id: 681305111, side: 'S', style: 'sash', units: [3, 3, 3, 3, 3, 3] },
  { id: 681305113, side: 'E', style: 'arches', units: ['blind', 3, 2, 3, 3, 3] },
  { id: 681305113, side: 'N', style: 'arches', units: [3, 3, 3, 3, 3, 'blind'] },
  { id: 681305112, side: 'N', style: 'canopy', units: [3, 3, 3, 3, 3, 'entry'], entryX: -224.876 },
  // This short run on 11th is a placeholder, not a window count.
  { id: 681305112, side: 'W', style: 'west', units: [3, 3, 3, 3, 3] },
]
