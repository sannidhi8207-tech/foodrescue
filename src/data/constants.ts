import type { FoodCategory, FoodCondition } from '../types'

export const CATEGORIES: FoodCategory[] = [
  'Cooked Meals',
  'Fruits & Vegetables',
  'Bakery',
  'Packed Food',
  'Snacks',
]

export const CONDITIONS: FoodCondition[] = [
  'Freshly Cooked',
  'Fresh',
  'Packed & Sealed',
  'Best Within 24 Hours',
]

export const AREAS: string[] = [
  'Indiranagar',
  'Koramangala',
  'Jayanagar',
  'Whitefield',
  'HSR Layout',
  'Malleshwaram',
  'BTM Layout',
  'Basavanagudi',
  'Marathahalli',
  'Yelahanka',
]

export const UNITS: string[] = ['servings', 'kg', 'packs', 'pieces', 'boxes']

// Shown whenever a food image URL is empty or broken
export const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#640d14"/><stop offset="1" stop-color="#ad2831"/>
      </linearGradient></defs>
      <rect width="800" height="600" fill="url(#g)"/>
      <text x="400" y="320" font-size="96" text-anchor="middle">🍲</text>
    </svg>`,
  )

export const STORAGE_KEYS = {
  users: 'foodrescue_users',
  session: 'foodrescue_session',
  food: 'foodrescue_food',
  requests: 'foodrescue_requests',
  reviews: 'foodrescue_reviews',
} as const
