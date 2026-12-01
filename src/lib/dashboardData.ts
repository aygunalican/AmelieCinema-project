import { supabase } from '../utils/supabase'

export type Val = string | number | boolean
export type Row = { id: string } & Record<string, Val>
export type Kind = 'text' | 'number' | 'select' | 'check' | 'date' | 'time' | 'datetime' | 'area'

export interface Col {
  key: string 
  label: string
  kind?: Kind
  options?: string[] | 'movies' 
  req?: boolean 
  ro?: boolean 
}

export interface Ctx {
  movies: { id: number; title: string }[]
  day: string // Program üçün seçilmiş gün (YYYY-MM-DD, Bakı)
}

export interface Sec {
  key: string
  label: string
  board: string
  lead?: Col // solda qırmızı sütun (saat). Yoxdursa sıra nömrəsi
  cols: Col[] // cədvəldə görünənlər. cols[0] həmişə başlıqdır
  extra?: Col[] // redaktə və əlavə zamanı açılan əlavə sahələr (AZ tərcümələr və s.)
  can: { add: boolean; edit: boolean; dup: boolean; del: boolean }
  byDay?: boolean
  load: (ctx: Ctx) => Promise<Row[]>
  save: (row: Row, ctx: Ctx) => Promise<void>
  create: (row: Row, ctx: Ctx) => Promise<void>
  remove: (row: Row) => Promise<void>
  guard?: (row: Row) => Promise<string | null> // mesaj qaytarsa silinmir
}

// ─── Bakı vaxtı (UTC+4, yay vaxtı yoxdur) ───
const TZ = 'Asia/Baku'
export const bakuParts = (iso: string) => {
  const [date, time] = new Date(iso).toLocaleString('sv-SE', { timeZone: TZ }).split(' ')
  return { date, time: time.slice(0, 5) }
}
export const bakuISO = (date: string, time: string) => new Date(`${date}T${time}:00+04:00`).toISOString()
export const todayBaku = () => bakuParts(new Date().toISOString()).date
export const shiftDay = (day: string, n: number) =>
  bakuParts(new Date(new Date(`${day}T12:00:00+04:00`).getTime() + n * 86400000).toISOString()).date
const dayRange = (day: string): [string, string] => [bakuISO(day, '00:00'), bakuISO(shiftDay(day, 1), '00:00')]
const toLocalInput = (iso: string) => {
  const p = bakuParts(iso)
  return `${p.date}T${p.time}`
}
const fromLocalInput = (v: string) => new Date(`${v}:00+04:00`).toISOString()

// ─── köməkçilər ───
const pk = (id: string): string | number => (/^\d+$/.test(id) ? Number(id) : id)
const ALL = { add: true, edit: true, dup: true, del: true }

export const optionsOf = (c: Col, ctx: Ctx): string[] =>
  c.options === 'movies' ? ctx.movies.map((m) => m.title) : c.options ?? []

const allCols = (s: Pick<Sec, 'lead' | 'cols' | 'extra'>) => [...(s.lead ? [s.lead] : []), ...s.cols, ...(s.extra ?? [])]

// baza sətri → dashboard sətri
function toRow(db: Record<string, any>, cols: Col[]): Row {
  const row: Row = { id: String(db.id) }
  cols.forEach((c) => {
    const v = db[c.key]
    if (c.kind === 'datetime') row[c.key] = v ? toLocalInput(v) : ''
    else if (c.kind === 'check') row[c.key] = Boolean(v)
    else row[c.key] = (v ?? '') as Val
  })
  return row
}

// dashboard sətri → bazaya yazılacaq sahələr
function toDb(cols: Col[], row: Record<string, Val>) {
  const out: Record<string, any> = {}
  cols.forEach((c) => {
    if (c.ro) return
    const v = row[c.key]
    const empty = v === '' || v === undefined || v === null
    if (c.kind === 'number') out[c.key] = empty ? (c.req ? 0 : null) : Number(v)
    else if (c.kind === 'check') out[c.key] = Boolean(v)
    else if (c.kind === 'datetime') out[c.key] = empty ? null : fromLocalInput(String(v))
    else if (c.kind === 'date') out[c.key] = empty ? null : String(v)
    else out[c.key] = empty ? (c.req ? '' : null) : String(v).trim()
  })
  return out
}

// bir cədvəl üçün hazır CRUD
function crud(table: string, cols: Col[], opts: { order?: string; asc?: boolean } = {}) {
  return {
    async load(): Promise<Row[]> {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .order(opts.order ?? 'id', { ascending: opts.asc ?? false })
        .limit(500)
      if (error) throw error
      return (data ?? []).map((d) => toRow(d, cols))
    },
    async save(row: Row) {
      const { error } = await supabase.from(table).update(toDb(cols, row)).eq('id', pk(row.id))
      if (error) throw error
    },
    async create(row: Row) {
      const { error } = await supabase.from(table).insert(toDb(cols, row))
      if (error) throw error
    },
    async remove(row: Row) {
      const { error } = await supabase.from(table).delete().eq('id', pk(row.id))
      if (error) throw error
    },
  }
}

// əlavə etmə formasının başlanğıc dəyərləri
export function blankRow(sec: Sec, ctx: Ctx): Row {
  const row: Row = { id: '' }
  allCols(sec).forEach((c) => {
    if (c.kind === 'select') row[c.key] = optionsOf(c, ctx)[0] ?? ''
    else if (c.kind === 'number') row[c.key] = c.key === 'price' ? 12 : c.key === 'available' ? 1 : ''
    else if (c.kind === 'check') row[c.key] = false
    else if (c.kind === 'time') row[c.key] = '21:00'
    else if (c.kind === 'date') row[c.key] = sec.byDay ? ctx.day : todayBaku()
    else if (c.kind === 'datetime') row[c.key] = `${shiftDay(todayBaku(), 7)}T${c.key === 'ends_at' ? '23:00' : '20:00'}`
    else row[c.key] = ''
  })
  return row
}

// ═══════════ bölmələr ═══════════

// ─── Films (movies) ───
const MOVIE_COLS: Col[] = [
  { key: 'title', label: 'Title', req: true },
  { key: 'genre', label: 'Genre' },
  { key: 'year', label: 'Year', kind: 'number' },
  { key: 'rating', label: 'Rating', kind: 'number' },
  { key: 'status', label: 'Status', kind: 'select', options: ['now', 'soon'], req: true },
]
const MOVIE_EXTRA: Col[] = [
  { key: 'poster', label: 'Poster URL' },
  { key: 'duration_min', label: 'Minutes', kind: 'number' },
  { key: 'director', label: 'Director' },
  { key: 'description', label: 'Description', kind: 'area' },
  { key: 'title_az', label: 'Title (AZ)' },
  { key: 'genre_az', label: 'Genre (AZ)' },
  { key: 'description_az', label: 'Description (AZ)', kind: 'area' },
]

// ─── Events ───
const EVENT_COLS: Col[] = [
  { key: 'title', label: 'Title', req: true },
  { key: 'room', label: 'Place' },
  { key: 'starts_at', label: 'Starts', kind: 'datetime' },
  { key: 'ends_at', label: 'Ends', kind: 'datetime' },
  { key: 'price', label: 'Price €', kind: 'number', req: true },
  { key: 'tag', label: 'Tag' },
]
const EVENT_EXTRA: Col[] = [
  { key: 'subtitle', label: 'Subtitle' },
  { key: 'capacity', label: 'Capacity', kind: 'number' },
  { key: 'poster', label: 'Poster URL' },
  { key: 'dress_code', label: 'Dress code' },
  { key: 'description', label: 'Description', kind: 'area' },
  { key: 'title_az', label: 'Title (AZ)' },
  { key: 'subtitle_az', label: 'Subtitle (AZ)' },
  { key: 'room_az', label: 'Place (AZ)' },
  { key: 'tag_az', label: 'Tag (AZ)' },
  { key: 'dress_code_az', label: 'Dress code (AZ)' },
  { key: 'description_az', label: 'Description (AZ)', kind: 'area' },
]

// ─── Costumes ───
const COSTUME_COLS: Col[] = [
  { key: 'title', label: 'Title', req: true },
  { key: 'era', label: 'Era' },
  { key: 'category', label: 'Tag' },
  { key: 'price', label: 'Price €', kind: 'number', req: true },
  { key: 'available', label: 'Stock', kind: 'number', req: true },
]
const COSTUME_EXTRA: Col[] = [
  { key: 'includes', label: 'Includes' },
  { key: 'discount_price', label: 'Discount price €', kind: 'number' },
  { key: 'image', label: 'Image URL' },
  { key: 'title_az', label: 'Title (AZ)' },
  { key: 'era_az', label: 'Era (AZ)' },
  { key: 'category_az', label: 'Tag (AZ)' },
  { key: 'includes_az', label: 'Includes (AZ)' },
]

// ─── Program (sessions) ───
const HALLS = ['Main Hall · 2D', 'IMAX 3D']
const HALL_AZ: Record<string, string> = { 'Main Hall · 2D': 'Əsas zal · 2D', 'IMAX 3D': 'IMAX 3D' }

const programDb = (row: Row, ctx: Ctx) => {
  const movie = ctx.movies.find((m) => m.title === row.title)
  if (!movie) throw new Error('Choose a film')
  if (!row.date || !row.time) throw new Error('Date and time are required')
  const hall = String(row.hall || HALLS[0])
  return {
    movie_id: movie.id,
    starts_at: bakuISO(String(row.date), String(row.time)),
    hall,
    hall_az: HALL_AZ[hall] ?? hall,
    price: Number(row.price) || 0,
  }
}

const program: Sec = {
  key: 'program',
  label: 'Program',
  board: 'Showtimes',
  byDay: true,
  lead: { key: 'time', label: 'Time', kind: 'time' },
  cols: [
    { key: 'title', label: 'Film', kind: 'select', options: 'movies', req: true },
    { key: 'hall', label: 'Hall', kind: 'select', options: HALLS },
    { key: 'price', label: 'Price €', kind: 'number', req: true },
  ],
  extra: [{ key: 'date', label: 'Date', kind: 'date' }],
  can: ALL,
  async load(ctx) {
    const [from, to] = dayRange(ctx.day)
    const { data, error } = await supabase
      .from('sessions')
      .select('id, starts_at, hall, price, movies(title)')
      .gte('starts_at', from)
      .lt('starts_at', to)
      .order('starts_at')
    if (error) throw error
    return (data ?? []).map((s: any) => {
      const p = bakuParts(s.starts_at)
      return { id: String(s.id), time: p.time, date: p.date, title: s.movies?.title ?? '', hall: s.hall ?? '', price: Number(s.price) }
    })
  },
  async save(row, ctx) {
    const { error } = await supabase.from('sessions').update(programDb(row, ctx)).eq('id', pk(row.id))
    if (error) throw error
  },
  async create(row, ctx) {
    const { error } = await supabase.from('sessions').insert(programDb(row, ctx))
    if (error) throw error
  },
  async remove(row) {
    const { error } = await supabase.from('sessions').delete().eq('id', pk(row.id))
    if (error) throw error
  },
  // bilet satılmış seansı silmək olmaz
  async guard(row) {
    const { count } = await supabase
      .from('session_seats')
      .select('*', { count: 'exact', head: true })
      .eq('session_id', pk(row.id))
    return count ? `${count} seat(s) already sold for this session` : null
  },
}

// ─── Orders ───
const orders: Sec = {
  key: 'orders',
  label: 'Orders',
  board: 'Orders',
  cols: [
    { key: 'code', label: 'Order', ro: true },
    { key: 'customer', label: 'Customer', ro: true },
    { key: 'items', label: 'Items', ro: true },
    { key: 'total', label: 'Total €', kind: 'number', ro: true },
    { key: 'status', label: 'Status', kind: 'select', options: ['paid', 'reserved', 'cancelled'], req: true },
  ],
  can: { add: false, edit: true, dup: false, del: false },
  async load() {
    const { data, error } = await supabase
      .from('orders')
      .select('id, code, total, status, customer_name, customer_email, created_at, order_items(title, quantity)')
      .order('created_at', { ascending: false })
      .limit(300)
    if (error) throw error
    return (data ?? []).map((o: any) => ({
      id: String(o.id),
      code: o.code ?? `#${o.id}`,
      customer: o.customer_name || o.customer_email || '—',
      items: (o.order_items ?? []).map((i: any) => `${i.title ?? 'Item'} ×${i.quantity}`).join(', '),
      total: Number(o.total),
      status: o.status,
    }))
  },
  async save(row) {
    const { error } = await supabase.from('orders').update({ status: String(row.status) }).eq('id', pk(row.id))
    if (error) throw error
    // ləğv olunan sifarişin oturacaqları azad olunur
    if (row.status === 'cancelled') {
      const { data: items } = await supabase.from('order_items').select('id').eq('order_id', pk(row.id))
      const ids = (items ?? []).map((i: any) => i.id)
      if (ids.length) await supabase.from('session_seats').delete().in('order_item_id', ids)
    }
  },
  async create() {},
  async remove() {},
}

// ─── Messages ───
const MSG_COLS: Col[] = [
  { key: 'name', label: 'Name', ro: true },
  { key: 'email', label: 'Email', ro: true },
  { key: 'message', label: 'Message', ro: true },
  { key: 'read', label: 'Read', kind: 'check' },
]

// ─── FAQ ───
const FAQ_COLS: Col[] = [
  { key: 'question', label: 'Question', req: true },
  { key: 'answer', label: 'Answer', req: true },
]
const FAQ_EXTRA: Col[] = [
  { key: 'question_az', label: 'Question (AZ)' },
  { key: 'answer_az', label: 'Answer (AZ)', kind: 'area' },
  { key: 'sort', label: 'Order', kind: 'number', req: true },
]

// ─── Blog ───
const POST_COLS: Col[] = [
  { key: 'title', label: 'Title', req: true },
  { key: 'date', label: 'Date', kind: 'date' },
  { key: 'status', label: 'Status', kind: 'select', options: ['draft', 'published'], req: true },
]
const POST_EXTRA: Col[] = [
  { key: 'image', label: 'Image URL' },
  { key: 'excerpt', label: 'Excerpt', kind: 'area' },
  { key: 'title_az', label: 'Title (AZ)' },
  { key: 'excerpt_az', label: 'Excerpt (AZ)', kind: 'area' },
]

// ─── Users (profiles) ───
const USER_COLS: Col[] = [
  { key: 'username', label: 'Username' },
  { key: 'role', label: 'Role', kind: 'select', options: ['user', 'admin'], req: true },
  { key: 'created_at', label: 'Joined', kind: 'date', ro: true },
]

export const SECTIONS: Sec[] = [
  { key: 'overview', label: 'Overview', board: 'Program Today', cols: [], can: { add: false, edit: false, dup: false, del: false }, load: async () => [], save: async () => {}, create: async () => {}, remove: async () => {} },
  program,
  { key: 'tickets', label: 'Films', board: 'Films', cols: MOVIE_COLS, extra: MOVIE_EXTRA, can: ALL, ...crud('movies', [...MOVIE_COLS, ...MOVIE_EXTRA]) },
  { key: 'events', label: 'Events', board: 'Events', cols: EVENT_COLS, extra: EVENT_EXTRA, can: ALL, ...crud('events', [...EVENT_COLS, ...EVENT_EXTRA], { order: 'starts_at', asc: true }) },
  { key: 'costumes', label: 'Costumes', board: 'Costumes', cols: COSTUME_COLS, extra: COSTUME_EXTRA, can: ALL, ...crud('costumes', [...COSTUME_COLS, ...COSTUME_EXTRA]) },
  orders,
  { key: 'messages', label: 'Messages', board: 'Contact Messages', cols: MSG_COLS, can: { add: false, edit: false, dup: false, del: true }, ...crud('messages', MSG_COLS, { order: 'created_at' }) },
  { key: 'faq', label: 'FAQ', board: 'Questions', cols: FAQ_COLS, extra: FAQ_EXTRA, can: ALL, ...crud('faqs', [...FAQ_COLS, ...FAQ_EXTRA], { order: 'sort', asc: true }) },
  { key: 'blog', label: 'Blog', board: 'Cinema Journal', cols: POST_COLS, extra: POST_EXTRA, can: ALL, ...crud('posts', [...POST_COLS, ...POST_EXTRA], { order: 'date' }) },
  { key: 'users', label: 'Users', board: 'Members', cols: USER_COLS, can: { add: false, edit: true, dup: false, del: false }, ...crud('profiles', USER_COLS, { order: 'created_at', asc: true }) },
]

// ═══════════ Overview ═══════════
export interface Overview {
  stats: [string, number][]
  today: { id: string; time: string; title: string; hall: string }[]
}

export async function loadMovies(): Promise<Ctx['movies']> {
  const { data, error } = await supabase.from('movies').select('id, title').order('title')
  if (error) throw error
  return (data ?? []) as Ctx['movies']
}

export async function loadOverview(day: string): Promise<Overview> {
  const [from, to] = dayRange(day)
  const [m, e, c, o, msg, s] = await Promise.all([
    supabase.from('movies').select('*', { count: 'exact', head: true }),
    supabase.from('events').select('*', { count: 'exact', head: true }),
    supabase.from('costumes').select('available'),
    supabase.from('orders').select('total, status'),
    supabase.from('messages').select('*', { count: 'exact', head: true }).eq('read', false),
    supabase.from('sessions').select('id, starts_at, hall, movies(title)').gte('starts_at', from).lt('starts_at', to).order('starts_at').limit(12),
  ])
  if (m.error) throw m.error
  if (s.error) throw s.error

  const ords = (o.data ?? []) as { total: number; status: string }[]
  return {
    stats: [
      ['Films', m.count ?? 0],
      ['Events', e.count ?? 0],
      ['Costumes in stock', (c.data ?? []).reduce((a: number, x: any) => a + Number(x.available), 0)],
      ['Orders pending', ords.filter((x) => x.status === 'reserved').length],
      ['Unread messages', msg.count ?? 0],
      ['Revenue paid €', ords.filter((x) => x.status === 'paid').reduce((a, x) => a + Number(x.total), 0)],
    ],
    today: (s.data ?? []).map((x: any) => ({
      id: String(x.id),
      time: bakuParts(x.starts_at).time,
      title: x.movies?.title ?? '',
      hall: x.hall ?? '',
    })),
  }
}