import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'
import type { ClientStatus } from '@/types/database'

type ClientProfile = Database['public']['Tables']['client_profiles']['Row']
type ClientInsert = Database['public']['Tables']['client_profiles']['Insert']
type ClientUpdate = Database['public']['Tables']['client_profiles']['Update']
type ClientInvitation = Database['public']['Tables']['client_invitations']['Row']

export interface ClientWithDogs extends ClientProfile {
  dogs: Database['public']['Tables']['dogs']['Row'][]
}

export const clientService = {
  async listClients(consultantId: string): Promise<ClientWithDogs[]> {
    const { data, error } = await supabase
      .from('client_profiles')
      .select('*, dogs(*)')
      .eq('consultant_id', consultantId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return (data ?? []) as ClientWithDogs[]
  },

  async getClient(id: string): Promise<ClientWithDogs | null> {
    const { data, error } = await supabase
      .from('client_profiles')
      .select('*, dogs(*)')
      .eq('id', id)
      .single()
    if (error) throw error
    return data as ClientWithDogs
  },

  async createClient(client: ClientInsert): Promise<ClientProfile> {
    const { data, error } = await supabase
      .from('client_profiles')
      .insert(client)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateClient(id: string, updates: ClientUpdate): Promise<ClientProfile> {
    const { data, error } = await supabase
      .from('client_profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateStatus(id: string, status: ClientStatus): Promise<void> {
    const { error } = await supabase
      .from('client_profiles')
      .update({ status })
      .eq('id', id)
    if (error) throw error
  },

  async createInvitation(
    consultantId: string,
    clientId: string,
    email: string
  ): Promise<ClientInvitation> {
    const { data, error } = await supabase
      .from('client_invitations')
      .insert({ consultant_id: consultantId, client_id: clientId, email })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async getInvitationByToken(token: string): Promise<ClientInvitation | null> {
    const { data, error } = await supabase
      .from('client_invitations')
      .select('*')
      .eq('token', token)
      .is('used_at', null)
      .gte('expires_at', new Date().toISOString())
      .single()
    if (error) return null
    return data
  },

  async markInvitationUsed(id: string): Promise<void> {
    const { error } = await supabase
      .from('client_invitations')
      .update({ used_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw error
  },
}
