// All the "shapes" of data used in the app live here.
// A TypeScript interface describes which fields an object must have.

export type UserRole = 'donor' | 'receiver'

export type FoodCategory =
  | 'Cooked Meals'
  | 'Fruits & Vegetables'
  | 'Bakery'
  | 'Packed Food'
  | 'Snacks'

export type FoodCondition =
  | 'Freshly Cooked'
  | 'Fresh'
  | 'Packed & Sealed'
  | 'Best Within 24 Hours'

export type RequestStatus =
  | 'pending'
  | 'approved'
  | 'completed'
  | 'rejected'
  | 'cancelled'

export interface User {
  id: string
  name: string
  email: string
  password: string // simulated auth only - never store plain passwords in a real app!
  role: UserRole
  phone?: string
  joinedAt?: string // ISO date string
}

export interface Review {
  id: string
  authorId: string
  authorName: string
  authorRole: UserRole
  rating: number // 1 to 5
  comment: string
  createdAt: string
}

export interface FoodDonation {
  id: string
  name: string
  description: string
  category: FoodCategory
  quantity: number // how many units are still available
  totalQuantity: number // how many units were originally listed
  unit: string // e.g. "servings", "kg", "packs"
  imageUrl: string
  location: string // full pickup address
  area: string // Bengaluru area, used by the location filter
  availableUntil: string // ISO date string
  condition: FoodCondition
  donorId: string
  donorName: string
  donorPhone: string
  donorEmail: string
  createdAt: string // ISO date string
}

export interface FoodRequest {
  id: string
  foodId: string
  foodName: string
  donorId: string
  requesterId: string
  requesterName: string
  quantity: number
  message: string
  status: RequestStatus
  createdAt: string
}

export interface DashboardStats {
  totalDonations: number
  activeListings: number
  completedRescues: number
  pendingRequests: number
}

export type NotificationType = 'success' | 'error' | 'info'

export interface Notification {
  id: string
  message: string
  type: NotificationType
}

// What the donate form holds while the user is typing
export interface DonationFormValues {
  name: string
  description: string
  category: FoodCategory | ''
  quantity: string
  unit: string
  imageUrl: string
  location: string
  area: string
  availableUntil: string // value of <input type="datetime-local">
  condition: FoodCondition | ''
  contactName: string
  contactPhone: string
  contactEmail: string
}

export type FormErrors<T> = Partial<Record<keyof T, string>>
