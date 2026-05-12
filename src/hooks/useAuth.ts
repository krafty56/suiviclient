import { useEffect } from 'react'
import { useAuthStore } from '@/stores/auth.store'
import { supabase } from '@/lib/supabase'
import { consultantService } from '@/services/consultant.service'

export function useAuthInit() {
  const { setUser, setRole, setConsultantProfile, setLoading } = useAuthStore()

  useEffect(() => {
    // Restore session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      const user = session?.user ?? null
      setUser(user)
      if (user) {
        const role = user.user_metadata['role'] as 'consultant' | 'client' | undefined
        setRole(role ?? null)
        if (role === 'consultant') {
          consultantService.getProfile(user.id).then((profile) => {
            setConsultantProfile(profile)
            setLoading(false)
          }).catch(() => setLoading(false))
        } else {
          setLoading(false)
        }
      } else {
        setLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null
      setUser(user)
      if (user) {
        const role = user.user_metadata['role'] as 'consultant' | 'client' | undefined
        setRole(role ?? null)
        if (role === 'consultant') {
          consultantService.getProfile(user.id).then((profile) => {
            setConsultantProfile(profile)
          }).catch(() => {})
        }
      } else {
        setRole(null)
        setConsultantProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [setUser, setRole, setConsultantProfile, setLoading])
}
