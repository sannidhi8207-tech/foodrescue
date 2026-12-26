import { useEffect } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Compass } from 'lucide-react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Toast from './components/Toast'
import ProtectedRoute from './components/ProtectedRoute'
import EmptyState from './components/EmptyState'
import DonorHome from './pages/DonorHome'
import ReceiverHome from './pages/ReceiverHome'
import History from './pages/History'
import Reviews from './pages/Reviews'
import { useAuth } from './context/AuthContext'
import { homeFor } from './utils/roles'
import ExploreFood from './pages/ExploreFood'
import DonateFood from './pages/DonateFood'
import FoodDetails from './pages/FoodDetails'
import Dashboard from './pages/Dashboard'
import About from './pages/About'
import Login from './pages/Login'
import Signup from './pages/Signup'

// Scrolls to the top every time the page (route) changes
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function NotFound() {
  return (
    <div className="container-page py-24">
      <EmptyState
        icon={Compass}
        title="Page not found"
        message="The page you are looking for does not exist or has moved."
        action={<Link to="/" className="btn-primary">Back to my home</Link>}
      />
    </div>
  )
}

// "/" sends everyone to the right place: login first, then their own home page.
function RootRedirect() {
  const { user } = useAuth()
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />
}

function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Donor only */}
          <Route path="/donor" element={<ProtectedRoute roles={['donor']}><DonorHome /></ProtectedRoute>} />
          <Route path="/donate" element={<ProtectedRoute roles={['donor']}><DonateFood /></ProtectedRoute>} />
          <Route path="/donate/:id" element={<ProtectedRoute roles={['donor']}><DonateFood /></ProtectedRoute>} />

          {/* Receiver only */}
          <Route path="/receiver" element={<ProtectedRoute roles={['receiver']}><ReceiverHome /></ProtectedRoute>} />
          <Route path="/explore" element={<ProtectedRoute roles={['receiver', 'donor']}><ExploreFood /></ProtectedRoute>} />

          {/* Donor + receiver */}
          <Route path="/history" element={<ProtectedRoute roles={['donor', 'receiver']}><History /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute roles={['donor', 'receiver']}><Dashboard /></ProtectedRoute>} />

          {/* Any logged-in user */}
          <Route path="/food/:id" element={<ProtectedRoute><FoodDetails /></ProtectedRoute>} />
          <Route path="/reviews" element={<ProtectedRoute><Reviews /></ProtectedRoute>} />
          <Route path="/about" element={<ProtectedRoute><About /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Toast />
    </div>
  )
}

export default App
