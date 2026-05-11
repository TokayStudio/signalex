import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

const configured = url && key &&
  !url.includes('REMPLACE') &&
  !key.includes('REMPLACE')

export const supabase = configured
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'signal:auth',
      },
    })
  : null

// true si les clés sont renseignées, false en mode localStorage-only
export const isSupabaseEnabled = !!supabase
