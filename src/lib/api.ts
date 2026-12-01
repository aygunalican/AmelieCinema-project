import { supabase } from '../utils/supabase';
import type { Movie, Session, EventRow, Costume } from '../types/db';
import type { MovieWithSession } from '../types/db'
import { http } from './http';


export async function fetchComingSoon(): Promise<MovieWithSession[]> {
  const { data, error } = await supabase
    .from('movies')
    .select('*')
    .eq('status', 'soon')
    .order('release_date')
  if (error) throw error
  return (data ?? []).map((m) => ({ ...m, sessions: [] })) as MovieWithSession[]
}
export async function fetchNowShowing(): Promise<MovieWithSession[]> {
  const { data, error } = await supabase
    .from('movies')
    .select('*, sessions(id, starts_at, hall, hall_az, price)')
    .eq('status', 'now')
    .gte('sessions.starts_at', new Date().toISOString())
    .order('id')
    .order('starts_at', { referencedTable: 'sessions' })
    .limit(1, { referencedTable: 'sessions' })
  if (error) throw error
  return data as MovieWithSession[]
}

export async function fetchMovies(status?: 'now' | 'soon'): Promise<Movie[]> {
  let q = supabase.from('movies').select('*').order('id');
  if (status) q = q.eq('status', status);
  const { data, error } = await q;
  if (error) throw error;
  return data as Movie[];
}

export async function fetchMovie(id: number): Promise<Movie> {
  const { data, error } = await supabase.from('movies').select('*').eq('id', id).single();
  if (error) throw error;
  return data as Movie;
}

export async function fetchSessions(movieId: number): Promise<Session[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('movie_id', movieId)
    .gte('starts_at', new Date().toISOString())
    .order('starts_at');
  if (error) throw error;
  return data as Session[];
}

export async function fetchEvents(): Promise<EventRow[]> {
  const { data } = await http.get<EventRow[]>('/events', {
    params: { select: '*', order: 'starts_at' },
  })
  return data
}
export async function fetchTakenSeats(sessionId: number): Promise<string[]> {
  const { data, error } = await supabase
    .from('session_seats')
    .select('seat')
    .eq('session_id', sessionId)
  if (error) throw error
  return (data ?? []).map((r: { seat: string }) => r.seat)
}
export async function fetchCostumes(): Promise<Costume[]> {
  const { data, error } = await supabase.from('costumes').select('*').order('id');
  if (error) throw error;
  return data as Costume[];
}

export interface MyOrder {
  id: number
  code: string
  status: 'paid' | 'reserved' | 'cancelled'
  total: number
  subtotal: number | null
  discount: number
  promo: string | null
  payment_method: string
  created_at: string
  order_items: {
    id: number
    kind: 'movie' | 'event' | 'costume'
    title: string | null
    image: string | null
    meta: string | null
    quantity: number
    unit_price: number
    pickup_date: string | null
  }[]
}


export async function fetchMyOrders(userId: string): Promise<MyOrder[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('id, code, status, total, subtotal, discount, promo, payment_method, created_at, order_items(id, kind, title, image, meta, quantity, unit_price, pickup_date)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as unknown as MyOrder[]
}

export async function fetchProfile(userId: string): Promise<{ username: string | null; role: string } | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('username, role')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

export type Product =
  | { kind: 'movie'; row: MovieWithSession; similar: Movie[] }
  | { kind: 'event'; row: EventRow; similar: EventRow[] }
  | { kind: 'costume'; row: Costume; similar: Costume[] }

export async function fetchProduct(id: string): Promise<Product | null> {
  const [prefix, raw] = id.split('-')
  const num = Number(raw)
  if (!Number.isFinite(num)) return null

  if (prefix === 'mv') {
    const { data, error } = await supabase
      .from('movies')
      .select('*, sessions(id, starts_at, hall, hall_az, price)')
      .eq('id', num)
      .maybeSingle()
    if (error) throw error
    if (!data) return null
    const now = Date.now()
    const sessions = (data.sessions ?? [])
      .filter((s: any) => new Date(s.starts_at).getTime() >= now)
      .sort((a: any, b: any) => +new Date(a.starts_at) - +new Date(b.starts_at))
      .slice(0, 1)
    const { data: sim } = await supabase.from('movies').select('*').neq('id', num).limit(5)
    return { kind: 'movie', row: { ...data, sessions } as MovieWithSession, similar: (sim ?? []) as Movie[] }
  }

  if (prefix === 'ev') {
    const { data, error } = await supabase.from('events').select('*').eq('id', num).maybeSingle()
    if (error) throw error
    if (!data) return null
    const { data: sim } = await supabase.from('events').select('*').neq('id', num).limit(5)
    return { kind: 'event', row: data as EventRow, similar: (sim ?? []) as EventRow[] }
  }

  if (prefix === 'co') {
    const { data, error } = await supabase.from('costumes').select('*').eq('id', num).maybeSingle()
    if (error) throw error
    if (!data) return null
    const { data: sim } = await supabase.from('costumes').select('*').neq('id', num).limit(5)
    return { kind: 'costume', row: data as Costume, similar: (sim ?? []) as Costume[] }
  }

  return null
}