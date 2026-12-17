import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './lib/auth'
import { isConfigured } from './lib/supabase'
import Login from './pages/Login'
import ManagerDashboard from './pages/ManagerDashboard'
import EmployeeDashboard from './pages/EmployeeDashboard'

function RequireRole({ role, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/" replace />
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />
  return children
}

export default function App() {
  const { user } = useAuth()
  if (!isConfigured) {
    return (
      <div className="mx-auto mt-24 max-w-lg rounded-xl border border-amber-300 bg-amber-50 p-6 text-amber-900">
        <h1 className="font-semibold">Supabase is not configured</h1>
        <p className="mt-2 text-sm">
          Copy <code>.env.example</code> to <code>.env</code> and set <code>VITE_SUPABASE_URL</code> and{' '}
          <code>VITE_SUPABASE_ANON_KEY</code>, then restart the dev server.
        </p>
      </div>
    )
  }
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={`/${user.role}`} replace /> : <Login />} />
      <Route path="/manager" element={<RequireRole role="manager"><ManagerDashboard /></RequireRole>} />
      <Route path="/employee" element={<RequireRole role="employee"><EmployeeDashboard /></RequireRole>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
