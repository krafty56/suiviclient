import { authService } from '@/services/auth.service'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function ClientHomePage() {
  const navigate = useNavigate()

  async function handleSignOut() {
    await authService.signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-neutral-900">Mon espace</h1>
        <Button variant="ghost" onClick={handleSignOut}>
          Déconnexion
        </Button>
      </header>
      <main className="p-6">
        <p className="text-neutral-600 text-sm">Espace client — Phase 3 à venir.</p>
      </main>
    </div>
  )
}
