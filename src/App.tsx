import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthInit } from '@/hooks/useAuth'
import { RequireConsultant } from '@/components/layout/RequireConsultant'
import { RequireClient } from '@/components/layout/RequireClient'
import { LoginPage } from '@/pages/auth/LoginPage'
import { SignupPage } from '@/pages/auth/SignupPage'
import { AcceptInvitePage } from '@/pages/auth/AcceptInvitePage'
import { DashboardPage } from '@/pages/consultant/DashboardPage'
import { ClientHomePage } from '@/pages/client/ClientHomePage'

function AppRoutes() {
  useAuthInit()

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/accept-invite" element={<AcceptInvitePage />} />

      {/* Consultant back-office */}
      <Route element={<RequireConsultant />}>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Route>

      {/* Client front-office */}
      <Route element={<RequireClient />}>
        <Route path="/client" element={<ClientHomePage />} />
      </Route>

      {/* Default */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
