import { useAuthStore } from '@/stores/auth.store'
import { authService } from '@/services/auth.service'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function DashboardPage() {
  const { consultantProfile } = useAuthStore()
  const navigate = useNavigate()

  async function handleSignOut() {
    await authService.signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-neutral-900">SuiviClient</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-neutral-500">
            {consultantProfile?.full_name ?? '…'}
          </span>
          <Button variant="ghost" onClick={handleSignOut}>
            Déconnexion
          </Button>
        </div>
      </header>
      <main className="p-6">
        <p className="text-neutral-600 text-sm">Tableau de bord — Phase 2 à venir.</p>
      </main>
    </div>
  )
}
