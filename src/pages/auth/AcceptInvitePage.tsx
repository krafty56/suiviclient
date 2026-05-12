import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { clientService } from '@/services/client.service'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

type Step = 'validating' | 'set-password' | 'invalid' | 'done'

export function AcceptInvitePage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = params.get('token') ?? ''

  const [step, setStep] = useState<Step>('validating')
  const [invitation, setInvitation] = useState<{ id: string; email: string; clientId: string } | null>(null)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!token) {
      setStep('invalid')
      return
    }
    clientService.getInvitationByToken(token).then((inv) => {
      if (!inv) {
        setStep('invalid')
        return
      }
      setInvitation({ id: inv.id, email: inv.email, clientId: inv.client_id })
      setStep('set-password')
    })
  }, [token])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (!invitation) return

    setIsLoading(true)

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: invitation.email,
      password,
      options: { data: { role: 'client' } },
    })

    if (signUpError || !data.user) {
      setError(signUpError?.message ?? 'Une erreur est survenue.')
      setIsLoading(false)
      return
    }

    // Mark invitation used — this is done before the auth_user_id update,
    // which requires a service-role edge function in production.
    // For now we mark it used and the auth_user_id linkage happens server-side.
    await clientService.markInvitationUsed(invitation.id)

    setIsLoading(false)
    setStep('done')
    setTimeout(() => navigate('/client'), 1500)
  }

  if (step === 'validating') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <p className="text-neutral-500 text-sm">Vérification de votre invitation…</p>
      </div>
    )
  }

  if (step === 'invalid') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-4">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-neutral-200 p-8 text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h1 className="text-xl font-semibold text-neutral-900 mb-2">Lien invalide</h1>
          <p className="text-sm text-neutral-500">
            Ce lien d'invitation est expiré ou a déjà été utilisé.
            Contactez votre consultant pour recevoir un nouveau lien.
          </p>
        </div>
      </div>
    )
  }

  if (step === 'done') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <p className="text-neutral-700 text-sm">Compte créé. Redirection…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-neutral-200 p-8">
        <h1 className="text-2xl font-semibold text-neutral-900 mb-1">Bienvenue</h1>
        <p className="text-sm text-neutral-500 mb-1">
          Invitation pour : <strong>{invitation?.email}</strong>
        </p>
        <p className="text-sm text-neutral-500 mb-6">
          Choisissez un mot de passe pour accéder à votre espace.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Mot de passe"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
          <Input
            label="Confirmer le mot de passe"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
          />

          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}

          <Button type="submit" isLoading={isLoading} className="w-full mt-2">
            Créer mon compte
          </Button>
        </form>
      </div>
    </div>
  )
}
