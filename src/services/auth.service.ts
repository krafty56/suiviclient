import { supabase } from '@/lib/supabase'
import type { AuthError, User } from '@supabase/supabase-js'

export interface SignUpData {
  email: string
  password: string
  fullName: string
}

export interface SignInData {
  email: string
  password: string
}

export interface AuthResult {
  user: User | null
  error: AuthError | null
}

export const authService = {
  async signUpConsultant({ email, password, fullName }: SignUpData): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          role: 'consultant',
          full_name: fullName,
        },
      },
    })
    return { user: data.user, error }
  },

  async signIn({ email, password }: SignInData): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    return { user: data.user, error }
  },

  async signOut(): Promise<{ error: AuthError | null }> {
    return supabase.auth.signOut()
  },

  async getSession() {
    return supabase.auth.getSession()
  },

  onAuthStateChange(callback: Parameters<typeof supabase.auth.onAuthStateChange>[0]) {
    return supabase.auth.onAuthStateChange(callback)
  },

  async sendInvite(email: string, token: string): Promise<void> {
    // In production: call a Supabase Edge Function (service role) to send the email.
    const inviteUrl = `${window.location.origin}/accept-invite?token=${token}`
    console.info(`[DEV] Invite URL for ${email}: ${inviteUrl}`)
  },
}
