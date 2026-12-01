export type Lang = 'en' | 'az'


export const tr = (row: Record<string, any>, field: string, lang: string): string =>
  (lang === 'az' && row[`${field}_az`]) || row[field] || ''