import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

type ConsultantProfile = Database['public']['Tables']['consultant_profiles']['Row']
type ConsultantUpdate = Database['public']['Tables']['consultant_profiles']['Update']

export const consultantService = {
  async getProfile(id: string): Promise<ConsultantProfile | null> {
    const { data, error } = await supabase
      .from('consultant_profiles')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  async updateProfile(id: string, updates: ConsultantUpdate): Promise<ConsultantProfile> {
    const { data, error } = await supabase
      .from('consultant_profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },
}
