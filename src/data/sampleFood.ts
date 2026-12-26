import type { FoodDonation, FoodRequest, Review, User } from '../types'
import { hoursAgo, hoursFromNow } from '../utils/format'

// Demo accounts so the app is easy to try out (shown on the Login page too).
export const DEMO_DONOR: User = {
  id: 'u-demo-donor',
  name: 'Anita Rao',
  email: 'donor@foodrescue.in',
  password: 'donor123',
  role: 'donor',
  phone: '+91 98450 12345',
}

export const DEMO_RECEIVER: User = {
  id: 'u-demo-receiver',
  name: 'Ravi Kumar',
  email: 'receiver@foodrescue.in',
  password: 'receiver123',
  role: 'receiver',
  phone: '+91 99001 54321',
}

DEMO_DONOR.joinedAt = '2026-09-02T10:00:00.000Z'
DEMO_RECEIVER.joinedAt = '2026-09-15T11:30:00.000Z'

// Other accounts that appear in the sample data (all use the password "demo123")
const extraUser = (id: string, name: string, email: string, phone: string, role: 'donor' | 'receiver', joinedAt: string): User => ({
  id, name, email, phone, role, joinedAt, password: 'demo123',
})

export const seedUsers: User[] = [
  DEMO_DONOR,
  DEMO_RECEIVER,
  extraUser('seed-donor-1', 'Green Basket Store', 'hello@greenbasket.in', '+91 80415 22110', 'donor', '2026-09-05T08:00:00.000Z'),
  extraUser('seed-donor-2', 'Golden Crust Bakery', 'orders@goldencrust.in', '+91 80265 77880', 'donor', '2026-09-08T08:30:00.000Z'),
  extraUser('seed-donor-3', 'TechPark Canteen', 'canteen@techpark.in', '+91 80285 44332', 'donor', '2026-09-20T12:00:00.000Z'),
  extraUser('seed-donor-4', 'Brew & Bite Cafe', 'team@brewandbite.in', '+91 80455 11229', 'donor', '2026-10-01T09:45:00.000Z'),
  extraUser('seed-donor-5', 'Namma Veggies', 'support@nammaveggies.in', '+91 80260 99887', 'donor', '2026-10-11T07:15:00.000Z'),
  extraUser('seed-donor-6', 'Sri Annapurna Seva Trust', 'seva@annapurnatrust.in', '+91 80250 33445', 'donor', '2026-10-18T10:20:00.000Z'),
  extraUser('seed-receiver-1', 'Asha Kiran Orphanage', 'ashakiran@foodrescue.in', '+91 98860 11223', 'receiver', '2026-09-10T10:00:00.000Z'),
  extraUser('seed-receiver-2', 'Seva Night Shelter', 'sevashelter@foodrescue.in', '+91 98450 99001', 'receiver', '2026-09-25T16:40:00.000Z'),
]

export function buildSampleReviews(): Review[] {
  return [
    {
      id: 'rev-1', authorId: 'seed-receiver-1', authorName: 'Asha Kiran Orphanage', authorRole: 'receiver',
      rating: 5, comment: 'The pulao reached our children while it was still warm. Pickup details were very clear. Thank you!',
      createdAt: hoursAgo(30),
    },
    {
      id: 'rev-2', authorId: DEMO_DONOR.id, authorName: DEMO_DONOR.name, authorRole: 'donor',
      rating: 5, comment: 'Listing food takes two minutes and requests come in quickly. Much better than calling around.',
      createdAt: hoursAgo(50),
    },
    {
      id: 'rev-3', authorId: 'seed-receiver-2', authorName: 'Seva Night Shelter', authorRole: 'receiver',
      rating: 4, comment: 'Great platform. It would be even better to see more listings in the late evening.',
      createdAt: hoursAgo(72),
    },
    {
      id: 'rev-4', authorId: 'seed-donor-2', authorName: 'Golden Crust Bakery', authorRole: 'donor',
      rating: 5, comment: 'We used to throw away unsold bread every night. Now it feeds people. Wonderful idea.',
      createdAt: hoursAgo(96),
    },
  ]
}

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`

// A function (not a constant) so the dates are always "from now"
// and the app looks fresh the first time it opens.
export function buildSampleFood(): FoodDonation[] {
  return [
    {
      id: 'food-1',
      name: 'Vegetable Pulao',
      description:
        'Fragrant basmati rice cooked with beans, carrots, peas and whole spices. Prepared for a family function and packed in clean steel containers. Enough to feed a small shelter.',
      category: 'Cooked Meals',
      quantity: 40,
      totalQuantity: 40,
      unit: 'servings',
      imageUrl: img('1563379091339-03b21ab4a4f8'),
      location: '12, 5th Cross, 100 Feet Road, Indiranagar, Bengaluru',
      area: 'Indiranagar',
      availableUntil: hoursFromNow(5),
      condition: 'Freshly Cooked',
      donorId: DEMO_DONOR.id,
      donorName: DEMO_DONOR.name,
      donorPhone: DEMO_DONOR.phone ?? '',
      donorEmail: DEMO_DONOR.email,
      createdAt: hoursAgo(2),
    },
    {
      id: 'food-2',
      name: 'Fresh Seasonal Fruits',
      description:
        'A mixed crate of bananas, apples, oranges and papaya from our weekly fruit order. All fruits are ripe and in good condition, perfect for children and elders.',
      category: 'Fruits & Vegetables',
      quantity: 15,
      totalQuantity: 15,
      unit: 'kg',
      imageUrl: img('1619566636858-adf3ef46400b'),
      location: '80 Feet Road, 4th Block, Koramangala, Bengaluru',
      area: 'Koramangala',
      availableUntil: hoursFromNow(30),
      condition: 'Fresh',
      donorId: 'seed-donor-1',
      donorName: 'Green Basket Store',
      donorPhone: '+91 80415 22110',
      donorEmail: 'hello@greenbasket.in',
      createdAt: hoursAgo(5),
    },
    {
      id: 'food-3',
      name: 'Whole Wheat Bakery Bread',
      description:
        'Freshly baked whole wheat and multigrain loaves left over at the end of the day. Sliced and packed in paper bags. Best eaten within a day.',
      category: 'Bakery',
      quantity: 25,
      totalQuantity: 25,
      unit: 'packs',
      imageUrl: img('1509440159596-0249088772ff'),
      location: '9th Main, 3rd Block, Jayanagar, Bengaluru',
      area: 'Jayanagar',
      availableUntil: hoursFromNow(10),
      condition: 'Best Within 24 Hours',
      donorId: 'seed-donor-2',
      donorName: 'Golden Crust Bakery',
      donorPhone: '+91 80265 77880',
      donorEmail: 'orders@goldencrust.in',
      createdAt: hoursAgo(3),
    },
    {
      id: 'food-4',
      name: 'Packed Veg Meals',
      description:
        'Sealed lunch boxes with rice, sambar, poriyal and curd. Prepared by our canteen for an event that finished early. Hygienically packed with spoons.',
      category: 'Packed Food',
      quantity: 60,
      totalQuantity: 60,
      unit: 'boxes',
      imageUrl: img('1546069901-ba9599a7e63c'),
      location: 'ITPL Main Road, Whitefield, Bengaluru',
      area: 'Whitefield',
      availableUntil: hoursFromNow(4),
      condition: 'Packed & Sealed',
      donorId: 'seed-donor-3',
      donorName: 'TechPark Canteen',
      donorPhone: '+91 80285 44332',
      donorEmail: 'canteen@techpark.in',
      createdAt: hoursAgo(1),
    },
    {
      id: 'food-5',
      name: 'Veg Sandwiches',
      description:
        'Grilled vegetable and cheese sandwiches made this morning for a corporate breakfast. Individually wrapped and kept chilled.',
      category: 'Snacks',
      quantity: 30,
      totalQuantity: 30,
      unit: 'pieces',
      imageUrl: img('1528735602780-2552fd46c7af'),
      location: '27th Main, Sector 2, HSR Layout, Bengaluru',
      area: 'HSR Layout',
      availableUntil: hoursFromNow(8),
      condition: 'Fresh',
      donorId: 'seed-donor-4',
      donorName: 'Brew & Bite Cafe',
      donorPhone: '+91 80455 11229',
      donorEmail: 'team@brewandbite.in',
      createdAt: hoursAgo(4),
    },
    {
      id: 'food-6',
      name: 'Soft Chapatis',
      description:
        'Hot, soft phulkas and chapatis made at our community kitchen. Wrapped in cloth and foil to stay warm. Pair them with any dal or sabzi.',
      category: 'Cooked Meals',
      quantity: 80,
      totalQuantity: 80,
      unit: 'pieces',
      imageUrl: img('1626074353765-517a681e40be'),
      location: '15th Cross, Malleshwaram, Bengaluru',
      area: 'Malleshwaram',
      availableUntil: hoursFromNow(3),
      condition: 'Freshly Cooked',
      donorId: DEMO_DONOR.id,
      donorName: DEMO_DONOR.name,
      donorPhone: DEMO_DONOR.phone ?? '',
      donorEmail: DEMO_DONOR.email,
      createdAt: hoursAgo(1),
    },
    {
      id: 'food-7',
      name: 'Farm Fresh Vegetables',
      description:
        'Tomatoes, onions, potatoes, carrots and leafy greens from today\'s market delivery. A little extra was ordered, so we would love to share it with someone who can cook it.',
      category: 'Fruits & Vegetables',
      quantity: 20,
      totalQuantity: 20,
      unit: 'kg',
      imageUrl: img('1540420773420-3366772f4999'),
      location: 'Gandhi Bazaar Main Road, Basavanagudi, Bengaluru',
      area: 'Basavanagudi',
      availableUntil: hoursFromNow(48),
      condition: 'Fresh',
      donorId: 'seed-donor-5',
      donorName: 'Namma Veggies',
      donorPhone: '+91 80260 99887',
      donorEmail: 'support@nammaveggies.in',
      createdAt: hoursAgo(6),
    },
    {
      id: 'food-8',
      name: 'Assorted Bakery Pastries',
      description:
        'Croissants, muffins and fruit danishes from today\'s display. Still soft and tasty. Great for a shelter breakfast or a school snack.',
      category: 'Bakery',
      quantity: 35,
      totalQuantity: 35,
      unit: 'pieces',
      imageUrl: img('1555507036-ab1f4038808a'),
      location: 'Outer Ring Road, BTM Layout 2nd Stage, Bengaluru',
      area: 'BTM Layout',
      availableUntil: hoursFromNow(12),
      condition: 'Best Within 24 Hours',
      donorId: 'seed-donor-2',
      donorName: 'Golden Crust Bakery',
      donorPhone: '+91 80265 77880',
      donorEmail: 'orders@goldencrust.in',
      createdAt: hoursAgo(2),
    },
    {
      id: 'food-9',
      name: 'Curd Rice and Pickle Packs',
      description:
        'Home-style curd rice with mustard tempering and a small pickle sachet, packed in biodegradable bowls. Made by our temple kitchen volunteers.',
      category: 'Packed Food',
      quantity: 50,
      totalQuantity: 50,
      unit: 'packs',
      imageUrl: img('1512058564366-18510be2db19'),
      location: 'Varthur Main Road, Marathahalli, Bengaluru',
      area: 'Marathahalli',
      availableUntil: hoursFromNow(6),
      condition: 'Freshly Cooked',
      donorId: 'seed-donor-6',
      donorName: 'Sri Annapurna Seva Trust',
      donorPhone: '+91 80250 33445',
      donorEmail: 'seva@annapurnatrust.in',
      createdAt: hoursAgo(1),
    },
    {
      id: 'food-10',
      name: 'Dal Khichdi',
      description:
        'Comforting moong dal khichdi with ghee and mild spices. Light, nutritious and ideal for children, elders and anyone who needs a warm meal.',
      category: 'Cooked Meals',
      quantity: 45,
      totalQuantity: 45,
      unit: 'servings',
      imageUrl: img('1585937421612-70a008356fbe'),
      location: 'Kogilu Cross, Yelahanka, Bengaluru',
      area: 'Yelahanka',
      availableUntil: hoursFromNow(7),
      condition: 'Freshly Cooked',
      donorId: DEMO_DONOR.id,
      donorName: DEMO_DONOR.name,
      donorPhone: DEMO_DONOR.phone ?? '',
      donorEmail: DEMO_DONOR.email,
      createdAt: hoursAgo(3),
    },
  ]
}

export function buildSampleRequests(): FoodRequest[] {
  return [
    {
      id: 'req-1',
      foodId: 'food-1',
      foodName: 'Vegetable Pulao',
      donorId: DEMO_DONOR.id,
      requesterId: 'seed-receiver-1',
      requesterName: 'Asha Kiran Orphanage',
      quantity: 20,
      message: 'We have 20 children and would be grateful for this meal.',
      status: 'pending',
      createdAt: hoursAgo(1),
    },
    {
      id: 'req-2',
      foodId: 'food-6',
      foodName: 'Soft Chapatis',
      donorId: DEMO_DONOR.id,
      requesterId: 'seed-receiver-2',
      requesterName: 'Seva Night Shelter',
      quantity: 30,
      message: 'Can collect within an hour.',
      status: 'approved',
      createdAt: hoursAgo(2),
    },
    {
      id: 'req-3',
      foodId: 'food-10',
      foodName: 'Dal Khichdi',
      donorId: DEMO_DONOR.id,
      requesterId: DEMO_RECEIVER.id,
      requesterName: DEMO_RECEIVER.name,
      quantity: 10,
      message: 'For our community kitchen.',
      status: 'completed',
      createdAt: hoursAgo(20),
    },
    {
      id: 'req-4',
      foodId: 'food-3',
      foodName: 'Whole Wheat Bakery Bread',
      donorId: 'seed-donor-2',
      requesterId: DEMO_RECEIVER.id,
      requesterName: DEMO_RECEIVER.name,
      quantity: 5,
      message: 'Breakfast for the elders at our care home.',
      status: 'pending',
      createdAt: hoursAgo(1),
    },
  ]
}

// Keep the numbers consistent: the reserved quantities above are
// already removed from the available stock.
export function buildInitialFood(): FoodDonation[] {
  const requests = buildSampleRequests()
  return buildSampleFood().map((food) => {
    const reserved = requests
      .filter((r) => r.foodId === food.id && (r.status === 'pending' || r.status === 'approved' || r.status === 'completed'))
      .reduce((sum, r) => sum + r.quantity, 0)
    return { ...food, quantity: Math.max(food.quantity - reserved, 0) }
  })
}
