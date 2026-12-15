import apple from '../../shops/washington-square-apple/interactions.json' with { type: 'json' }
import bakery from '../../shops/washington-square-85c/interactions.json' with { type: 'json' }
import crystal from '../../shops/washington-square-swarovski/interactions.json' with { type: 'json' }
import local from '../../shops/washington-square-made-in-oregon/interactions.json' with { type: 'json' }

export const visits = { '85c': bakery, swarovski: crystal, apple, 'made-in-oregon': local }
