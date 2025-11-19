import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Habits from './pages/Habits'
import Suggestions from './pages/Suggestions'
import Navbar from './components/Navbar'
import { useAuth } from './context/AuthContext.jsx'

function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="min-h-screen grid place-items-center text-slate-600">Loading...</div>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}

export default function App() {
  const { user } = useAuth()
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {user ? <Navbar /> : null}
      <main className="flex-1 w-full">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 w-full">
          <Routes>
            <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
            <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/habits" element={<RequireAuth><Habits /></RequireAuth>} />
            <Route path="/suggestions" element={<RequireAuth><Suggestions /></RequireAuth>} />
            <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}
