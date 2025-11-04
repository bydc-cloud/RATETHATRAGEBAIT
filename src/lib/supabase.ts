import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!
const supabaseServiceRole = process.env.SUPABASE_SERVICE_ROLE!

export function getSupabaseClient() {
  return createClient(supabaseUrl, supabaseAnonKey)
}

export function getSupabaseAdmin() {
  return createClient(supabaseUrl, supabaseServiceRole)
}
