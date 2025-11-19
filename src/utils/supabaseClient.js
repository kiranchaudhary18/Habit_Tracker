import { createClient } from '@supabase/supabase-js'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim()
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

if (!supabaseUrl) {
  throw new Error('Missing VITE_SUPABASE_URL. Copy .env.example to .env, fill your Supabase URL, and restart the dev server.')
}
if (!supabaseAnonKey) {
  throw new Error('Missing VITE_SUPABASE_ANON_KEY. Copy .env.example to .env, fill your anon key, and restart the dev server.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
