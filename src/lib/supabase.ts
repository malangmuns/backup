import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables:', {
    url: !!supabaseUrl,
    key: !!supabaseAnonKey
  })
  throw new Error('Missing Supabase environment variables')
}

console.log('Supabase connection initialized:', {
  url: supabaseUrl,
  hasKey: !!supabaseAnonKey
})

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false // ปิดการจัดเก็บ session เพราะเราใช้ custom auth
  }
})

// Test connection function
export const testConnection = async () => {
  try {
    const { data, error } = await supabase.from('users').select('count').limit(1)
    if (error) {
      console.error('Supabase connection test failed:', error)
      return false
    }
    console.log('Supabase connection test successful')
    return true
  } catch (err) {
    console.error('Supabase connection error:', err)
    return false
  }
}

// Database types
export interface Database {
  public: {
    Tables: {
      servers: {
        Row: {
          id: string
          name: string
          description: string | null
          environment: string | null
          url: string | null
          daily_backup_enabled: boolean | null
          monthly_backup_enabled: boolean | null
          created_at: string | null
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          environment?: string | null
          url?: string | null
          daily_backup_enabled?: boolean | null
          monthly_backup_enabled?: boolean | null
          created_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          environment?: string | null
          url?: string | null
          daily_backup_enabled?: boolean | null
          monthly_backup_enabled?: boolean | null
          created_at?: string | null
        }
      }
      backup_statuses: {
        Row: {
          id: string
          server_id: string | null
          date: string | null
          status: string | null
          type: string | null
          notes: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          server_id?: string | null
          date?: string | null
          status?: string | null
          type?: string | null
          notes?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          server_id?: string | null
          date?: string | null
          status?: string | null
          type?: string | null
          notes?: string | null
          created_at?: string | null
        }
      }
      problems: {
        Row: {
          id: string
          server_id: string | null
          date: string | null
          description: string | null
          solution: string | null
          notes: string | null
          resolved_date: string | null
          status: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          server_id?: string | null
          date?: string | null
          description?: string | null
          solution?: string | null
          notes?: string | null
          resolved_date?: string | null
          status?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          server_id?: string | null
          date?: string | null
          description?: string | null
          solution?: string | null
          notes?: string | null
          resolved_date?: string | null
          status?: string | null
          created_at?: string | null
        }
      }
      users: {
        Row: {
          id: string
          username: string
          password: string | null
          email: string
          full_name: string | null
          role: string | null
          is_active: boolean | null
          last_login: string | null
          created_at: string | null
          created_by: string | null
        }
        Insert: {
          id?: string
          username?: string
          password?: string | null
          email?: string
          full_name?: string | null
          role?: string | null
          is_active?: boolean | null
          last_login?: string | null
          created_at?: string | null
          created_by?: string | null
        }
        Update: {
          id?: string
          username?: string
          password?: string | null
          email?: string
          full_name?: string | null
          role?: string | null
          is_active?: boolean | null
          last_login?: string | null
          created_at?: string | null
          created_by?: string | null
        }
      }
      activity_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string | null
          target: string | null
          details: string | null
          ip_address: string | null
          timestamp: string | null
        }
        Insert: {
          id?: string
          user_id?: string | null
          action?: string | null
          target?: string | null
          details?: string | null
          ip_address?: string | null
          timestamp?: string | null
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: string | null
          target?: string | null
          details?: string | null
          ip_address?: string | null
          timestamp?: string | null
        }
      }
      restore_records: {
        Row: {
          id: string
          server_id: string | null
          date: string | null
          status: string | null
          type: string | null
          notes: string | null
          restored_by: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          server_id?: string | null
          date?: string | null
          status?: string | null
          type?: string | null
          notes?: string | null
          restored_by?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          server_id?: string | null
          date?: string | null
          status?: string | null
          type?: string | null
          notes?: string | null
          restored_by?: string | null
          created_at?: string | null
        }
      }
    }
  }
}