import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth.store'

export function RequireClient() {
  const { user, role, isLoading } = useAuthStore()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <span className="text-neutral-400 text-sm">Chargement…</span>
      </div>
    )
  }

  if (!user || role !== 'client') {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
