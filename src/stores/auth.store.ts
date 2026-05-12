import { create } from 'zustand'
import type { User } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

type ConsultantProfile = Database['public']['Tables']['consultant_profiles']['Row']

type UserRole = 'consultant' | 'client' | null

interface AuthState {
  user: User | null
  role: UserRole
  consultantProfile: ConsultantProfile | null
  isLoading: boolean
  setUser: (user: User | null) => void
  setRole: (role: UserRole) => void
  setConsultantProfile: (profile: ConsultantProfile | null) => void
  setLoading: (loading: boolean) => void
  reset: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  role: null,
  consultantProfile: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setRole: (role) => set({ role }),
  setConsultantProfile: (profile) => set({ consultantProfile: profile }),
  setLoading: (isLoading) => set({ isLoading }),
  reset: () => set({ user: null, role: null, consultantProfile: null, isLoading: false }),
}))
