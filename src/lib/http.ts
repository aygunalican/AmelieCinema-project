import axios from 'axios'
import { supabase } from '../utils/supabase'


const client = supabase as unknown as { supabaseUrl: string; supabaseKey: string }

export const http = axios.create({
  baseURL: `${client.supabaseUrl}/rest/v1`,
  headers: {
    apikey: client.supabaseKey,
    Authorization: `Bearer ${client.supabaseKey}`,
  },
})