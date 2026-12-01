import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Supabase env tapılmadı: .env faylına VITE_SUPABASE_URL və VITE_SUPABASE_ANON_KEY yaz, sonra npm run dev-i yenidən başlat.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseKey)