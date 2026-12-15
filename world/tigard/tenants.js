// Names not recoverable from the short lettering on the sign, and status
// differences between the two mall publications. Reviewed 2026-12-13.
const directoryNames = {
  18421: 'Brighton Collectibles',
  18481: 'HOLLISTER Co.',
  19509: 'LEGO® Store',
  331543: "Kiehl's Since 1851",
  400509: 'Jamba Juice',
  413445: 'Ben Bridge Jeweler',
  681222: '85C Bakery Café',
  843253: 'Highlander Knives and Swords',
  845385: 'Levi’s® Store',
  851003: 'Belle Brows & Beauty',
  865064: 'Sbarro, the Original New York Pizza',
  865171: 'Artesanias La AutenticaPDX',
  868852: 'Plush Dolls Boutique',
  871522: 'Banter by Piercing Pagoda',
  872429: 'Five Sister Flower Company',
  874178: "Royce' Chocolate",
  874188: 'Soma Intimates',
  874190: 'Janelle James Boutique',
  874196: 'STARBUCKS COFFEE',
  874200: 'Build-A-Bear Workshop',
  874206: 'AMERICAN EAGLE OUTFITTERS',
  874224: 'Bobbie Marie Jewelry',
  874234: 'ALO Yoga',
  876672: 'Ginko Handmade Flowers',
  876891: 'North Pole 3D Printing',
  876995: 'Pendleton Woolen Mills',
  877237: 'Cinnabon / Jamba Juice',
  878094: 'Go! Calendars Go! Games',
  879004: 'Joe Browns Carmel Corn',
  879528: 'Superfeet Worldwide',
  879532: 'Cutco Cutlery',
  879585: 'POP MART MPA',
  880073: 'POP MART MPA',
}
export const mallName = (unit) => directoryNames[unit.id] ?? unit.brand ?? unit.name
export const genericIcon = new Set([
  874194, 876995, 843253, 870615, 871397, 874214, 877653, 879004, 878077, 880073, 874588, 876672, 877686,
  868286, 879635, 877088, 872429, 879530, 879528, 879585, 879525, 878155, 868852, 876891, 878526, 876630,
  878074, 879534,
])
export const divergentLevels = new Set([874214, 874172, 879004, 874186, 878286])
