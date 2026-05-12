export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type ClientStatus = 'active' | 'pending_intake' | 'follow_up_overdue' | 'archived'
export type DogSex = 'male' | 'female'
export type ReproductiveStatus = 'intact' | 'neutered' | 'spayed' | 'pregnant' | 'lactating'
export type ActivityLevel = 'sedentary' | 'low' | 'moderate' | 'high' | 'working'
export type NoteType = 'internal' | 'shareable'
export type AlertSeverity = 'info' | 'warning' | 'urgent'
export type MessageDirection = 'consultant_to_client' | 'client_to_consultant'
export type IntakeFormStatus = 'pending' | 'submitted'
export type ReminderType = 'weigh_in' | 'check_in_30d' | 'journal_inactivity' | 'custom'
export type SubscriptionStatus = 'active' | 'inactive' | 'trial'
export type DocumentType = 'recipe' | 'summary' | 'intake_form' | 'lab_result' | 'other'
export type IntakeFormTemplate = 'first_consultation' | '30_day_review' | 'digestive_pathology'
export type StoolConsistency = '1' | '2' | '3' | '4' | '5' | '6' | '7'
export type AppetiteLevel = 'none' | 'poor' | 'normal' | 'good' | 'excellent'
export type EnergyLevel = 'lethargic' | 'low' | 'normal' | 'high' | 'hyperactive'

export interface Database {
  public: {
    Tables: {
      consultant_profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          business_name: string | null
          phone: string | null
          logo_url: string | null
          brand_color: string
          subscription_status: SubscriptionStatus
          subscription_expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          business_name?: string | null
          phone?: string | null
          logo_url?: string | null
          brand_color?: string
          subscription_status?: SubscriptionStatus
          subscription_expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          business_name?: string | null
          phone?: string | null
          logo_url?: string | null
          brand_color?: string
          subscription_status?: SubscriptionStatus
          subscription_expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      client_profiles: {
        Row: {
          id: string
          consultant_id: string
          auth_user_id: string | null
          full_name: string
          email: string
          phone: string | null
          preferred_channel: string | null
          first_consultation_date: string | null
          status: ClientStatus
          notes_visible_to_client: boolean
          inactivity_threshold_days: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          consultant_id: string
          auth_user_id?: string | null
          full_name: string
          email: string
          phone?: string | null
          preferred_channel?: string | null
          first_consultation_date?: string | null
          status?: ClientStatus
          notes_visible_to_client?: boolean
          inactivity_threshold_days?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          consultant_id?: string
          auth_user_id?: string | null
          full_name?: string
          email?: string
          phone?: string | null
          preferred_channel?: string | null
          first_consultation_date?: string | null
          status?: ClientStatus
          notes_visible_to_client?: boolean
          inactivity_threshold_days?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'client_profiles_consultant_id_fkey'
            columns: ['consultant_id']
            isOneToOne: false
            referencedRelation: 'consultant_profiles'
            referencedColumns: ['id']
          }
        ]
      }
      client_invitations: {
        Row: {
          id: string
          consultant_id: string
          client_id: string
          email: string
          token: string
          expires_at: string
          used_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          consultant_id: string
          client_id: string
          email: string
          token?: string
          expires_at?: string
          used_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          consultant_id?: string
          client_id?: string
          email?: string
          token?: string
          expires_at?: string
          used_at?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'client_invitations_consultant_id_fkey'
            columns: ['consultant_id']
            isOneToOne: false
            referencedRelation: 'consultant_profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'client_invitations_client_id_fkey'
            columns: ['client_id']
            isOneToOne: false
            referencedRelation: 'client_profiles'
            referencedColumns: ['id']
          }
        ]
      }
      dogs: {
        Row: {
          id: string
          client_id: string
          consultant_id: string
          name: string
          breed: string | null
          sex: DogSex | null
          date_of_birth: string | null
          current_weight_kg: number | null
          reproductive_status: ReproductiveStatus | null
          activity_level: ActivityLevel | null
          living_conditions: string | null
          known_conditions: string | null
          current_medications: string | null
          lab_results_notes: string | null
          referring_vet: string | null
          prior_feeding: string | null
          previous_attempts: string | null
          intolerances: string | null
          tags: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          consultant_id: string
          name: string
          breed?: string | null
          sex?: DogSex | null
          date_of_birth?: string | null
          current_weight_kg?: number | null
          reproductive_status?: ReproductiveStatus | null
          activity_level?: ActivityLevel | null
          living_conditions?: string | null
          known_conditions?: string | null
          current_medications?: string | null
          lab_results_notes?: string | null
          referring_vet?: string | null
          prior_feeding?: string | null
          previous_attempts?: string | null
          intolerances?: string | null
          tags?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          consultant_id?: string
          name?: string
          breed?: string | null
          sex?: DogSex | null
          date_of_birth?: string | null
          current_weight_kg?: number | null
          reproductive_status?: ReproductiveStatus | null
          activity_level?: ActivityLevel | null
          living_conditions?: string | null
          known_conditions?: string | null
          current_medications?: string | null
          lab_results_notes?: string | null
          referring_vet?: string | null
          prior_feeding?: string | null
          previous_attempts?: string | null
          intolerances?: string | null
          tags?: string[]
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'dogs_client_id_fkey'
            columns: ['client_id']
            isOneToOne: false
            referencedRelation: 'client_profiles'
            referencedColumns: ['id']
          }
        ]
      }
      clinical_notes: {
        Row: {
          id: string
          dog_id: string
          consultant_id: string
          note_type: NoteType
          content: string
          note_date: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          dog_id: string
          consultant_id: string
          note_type?: NoteType
          content: string
          note_date?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          dog_id?: string
          consultant_id?: string
          note_type?: NoteType
          content?: string
          note_date?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'clinical_notes_dog_id_fkey'
            columns: ['dog_id']
            isOneToOne: false
            referencedRelation: 'dogs'
            referencedColumns: ['id']
          }
        ]
      }
      recipes: {
        Row: {
          id: string
          dog_id: string
          consultant_id: string
          version: number
          title: string
          content: string
          change_reason: string | null
          is_published: boolean
          published_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          dog_id: string
          consultant_id: string
          version?: number
          title: string
          content: string
          change_reason?: string | null
          is_published?: boolean
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          dog_id?: string
          consultant_id?: string
          version?: number
          title?: string
          content?: string
          change_reason?: string | null
          is_published?: boolean
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'recipes_dog_id_fkey'
            columns: ['dog_id']
            isOneToOne: false
            referencedRelation: 'dogs'
            referencedColumns: ['id']
          }
        ]
      }
      alert_flags: {
        Row: {
          id: string
          dog_id: string
          consultant_id: string
          severity: AlertSeverity
          content: string
          is_resolved: boolean
          resolved_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          dog_id: string
          consultant_id: string
          severity?: AlertSeverity
          content: string
          is_resolved?: boolean
          resolved_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          dog_id?: string
          consultant_id?: string
          severity?: AlertSeverity
          content?: string
          is_resolved?: boolean
          resolved_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'alert_flags_dog_id_fkey'
            columns: ['dog_id']
            isOneToOne: false
            referencedRelation: 'dogs'
            referencedColumns: ['id']
          }
        ]
      }
      weight_entries: {
        Row: {
          id: string
          dog_id: string
          consultant_id: string
          recorded_by_client: boolean
          weight_kg: number
          recorded_date: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          dog_id: string
          consultant_id: string
          recorded_by_client?: boolean
          weight_kg: number
          recorded_date?: string
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          dog_id?: string
          consultant_id?: string
          recorded_by_client?: boolean
          weight_kg?: number
          recorded_date?: string
          notes?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'weight_entries_dog_id_fkey'
            columns: ['dog_id']
            isOneToOne: false
            referencedRelation: 'dogs'
            referencedColumns: ['id']
          }
        ]
      }
      journal_entries: {
        Row: {
          id: string
          dog_id: string
          client_id: string
          consultant_id: string
          entry_date: string
          stool_consistency: StoolConsistency | null
          appetite: AppetiteLevel | null
          energy: EnergyLevel | null
          free_text: string | null
          created_at: string
        }
        Insert: {
          id?: string
          dog_id: string
          client_id: string
          consultant_id: string
          entry_date?: string
          stool_consistency?: StoolConsistency | null
          appetite?: AppetiteLevel | null
          energy?: EnergyLevel | null
          free_text?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          dog_id?: string
          client_id?: string
          consultant_id?: string
          entry_date?: string
          stool_consistency?: StoolConsistency | null
          appetite?: AppetiteLevel | null
          energy?: EnergyLevel | null
          free_text?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'journal_entries_dog_id_fkey'
            columns: ['dog_id']
            isOneToOne: false
            referencedRelation: 'dogs'
            referencedColumns: ['id']
          }
        ]
      }
      messages: {
        Row: {
          id: string
          client_id: string
          consultant_id: string
          dog_id: string | null
          direction: MessageDirection
          content: string
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          client_id: string
          consultant_id: string
          dog_id?: string | null
          direction: MessageDirection
          content: string
          read_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          consultant_id?: string
          dog_id?: string | null
          direction?: MessageDirection
          content?: string
          read_at?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'messages_client_id_fkey'
            columns: ['client_id']
            isOneToOne: false
            referencedRelation: 'client_profiles'
            referencedColumns: ['id']
          }
        ]
      }
      shared_documents: {
        Row: {
          id: string
          client_id: string
          consultant_id: string
          dog_id: string | null
          document_type: DocumentType
          title: string
          recipe_id: string | null
          note_id: string | null
          storage_path: string | null
          is_revoked: boolean
          revoked_at: string | null
          published_at: string
          created_at: string
        }
        Insert: {
          id?: string
          client_id: string
          consultant_id: string
          dog_id?: string | null
          document_type: DocumentType
          title: string
          recipe_id?: string | null
          note_id?: string | null
          storage_path?: string | null
          is_revoked?: boolean
          revoked_at?: string | null
          published_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          consultant_id?: string
          dog_id?: string | null
          document_type?: DocumentType
          title?: string
          recipe_id?: string | null
          note_id?: string | null
          storage_path?: string | null
          is_revoked?: boolean
          revoked_at?: string | null
          published_at?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'shared_documents_client_id_fkey'
            columns: ['client_id']
            isOneToOne: false
            referencedRelation: 'client_profiles'
            referencedColumns: ['id']
          }
        ]
      }
      intake_forms: {
        Row: {
          id: string
          client_id: string
          consultant_id: string
          dog_id: string | null
          template: IntakeFormTemplate
          status: IntakeFormStatus
          token: string
          expires_at: string
          responses: Json | null
          submitted_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          client_id: string
          consultant_id: string
          dog_id?: string | null
          template: IntakeFormTemplate
          status?: IntakeFormStatus
          token?: string
          expires_at?: string
          responses?: Json | null
          submitted_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          consultant_id?: string
          dog_id?: string | null
          template?: IntakeFormTemplate
          status?: IntakeFormStatus
          token?: string
          expires_at?: string
          responses?: Json | null
          submitted_at?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'intake_forms_client_id_fkey'
            columns: ['client_id']
            isOneToOne: false
            referencedRelation: 'client_profiles'
            referencedColumns: ['id']
          }
        ]
      }
      reminders: {
        Row: {
          id: string
          client_id: string
          consultant_id: string
          dog_id: string | null
          reminder_type: ReminderType
          is_active: boolean
          frequency_days: number | null
          next_at: string | null
          last_sent_at: string | null
          custom_message: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          consultant_id: string
          dog_id?: string | null
          reminder_type: ReminderType
          is_active?: boolean
          frequency_days?: number | null
          next_at?: string | null
          last_sent_at?: string | null
          custom_message?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          consultant_id?: string
          dog_id?: string | null
          reminder_type?: ReminderType
          is_active?: boolean
          frequency_days?: number | null
          next_at?: string | null
          last_sent_at?: string | null
          custom_message?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'reminders_client_id_fkey'
            columns: ['client_id']
            isOneToOne: false
            referencedRelation: 'client_profiles'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: Record<string, never>
    Functions: {
      is_consultant_of_client: {
        Args: { p_client_id: string }
        Returns: boolean
      }
      is_consultant_of_dog: {
        Args: { p_dog_id: string }
        Returns: boolean
      }
    }
    Enums: {
      client_status: ClientStatus
      dog_sex: DogSex
      reproductive_status: ReproductiveStatus
      activity_level: ActivityLevel
      note_type: NoteType
      alert_severity: AlertSeverity
      message_direction: MessageDirection
      intake_form_status: IntakeFormStatus
      reminder_type: ReminderType
      subscription_status: SubscriptionStatus
      document_type: DocumentType
      intake_form_template: IntakeFormTemplate
      stool_consistency: StoolConsistency
      appetite_level: AppetiteLevel
      energy_level: EnergyLevel
    }
  }
}
