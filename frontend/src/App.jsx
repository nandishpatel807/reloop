import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import AppShell from './components/AppShell'
import OutletsPage from './pages/OutletsPage'
import ContainerTypesPage from './pages/ContainerTypesPage'
import StaffPage from './pages/StaffPage'
import CustomersPage from './pages/CustomersPage'

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-canvas-50 text-brand-900 font-medium">Loading ReLoop...</div>
  }
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'customer' ? '/portal' : '/dashboard'} replace />
  }
  return children
}

function ComingSoon({ title }) {
  return (
    <div className="reloop-card rounded-2xl p-8">
      <h1 className="text-2xl font-bold text-ink-900">{title}</h1>
      <p className="text-sm text-ink-500 mt-2">Ready for upcoming Week 5–12 implementation.</p>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
            <Route path="/dashboard" element={<ComingSoon title="Operations Dashboard" />} />
            <Route path="/outlets" element={<OutletsPage />} />
            <Route path="/container-types" element={<ProtectedRoute roles={['admin', 'outlet_manager']}><ContainerTypesPage /></ProtectedRoute>} />
            <Route path="/customers" element={<ProtectedRoute roles={['admin', 'outlet_manager', 'operations_staff']}><CustomersPage /></ProtectedRoute>} />
            <Route path="/staff" element={<ProtectedRoute roles={['admin']}><StaffPage /></ProtectedRoute>} />
            <Route path="/dispatch" element={<ComingSoon title="Issue / Dispatch" />} />
            <Route path="/returns" element={<ComingSoon title="Returns & Inspection" />} />
            <Route path="/portal" element={<ComingSoon title="Customer Portal" />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
