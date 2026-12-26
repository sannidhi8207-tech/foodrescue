# FoodRescue – Save Food, Share Hope

React + TypeScript + Vite + Tailwind CSS frontend project.

## Run it
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

## Demo accounts
| Role     | Email                  | Password    |
|----------|------------------------|-------------|
| Donor    | donor@foodrescue.in    | donor123    |
| Receiver | receiver@foodrescue.in | receiver123 |

The app opens on the Login page. After login each role gets its own home page:
donor -> /donor, receiver -> /receiver.

## Where things live
- `src/types/index.ts` – interfaces (FoodDonation, User, FoodRequest, DashboardStats, Notification)
- `src/context/` – AuthContext (login/signup), FoodContext (useReducer + localStorage), ToastContext, ReviewContext
- `src/hooks/` – useLocalStorage, useDashboardStats, useRequestFlow
- `src/components/` – Navbar, Footer, FoodCard, StatCard, Sidebar, Toast, RequestModal, ProtectedRoute
- `src/pages/` – DonorHome, ReceiverHome, History (My Donations / Received Food), Reviews, ExploreFood, DonateFood, FoodDetails, Dashboard, About, Login, Signup
- `src/utils/roles.ts` – home page and navigation links for each role
- `src/data/sampleFood.ts` – 10 Bengaluru sample donations + demo users

Data is saved in localStorage (keys start with `foodrescue_`). Use "Restore sample data" on the dashboard to reset.
