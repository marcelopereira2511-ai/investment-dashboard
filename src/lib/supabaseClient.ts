import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill them in — see README.',
  )
}

// Frontend uses only the anon key; service_role and the IBKR Flex token exist only as
// Edge Function secrets (BUILD_PROMPT §9).
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
