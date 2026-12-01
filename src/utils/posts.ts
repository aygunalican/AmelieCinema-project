import type { BlogPost } from '../data/blog'
import { tr } from '../lib/i18n-db'

export interface Post {
  id: number
  title: string
  headline: string
  month: string
  date: string
  image: string
  caption: string
  excerpt: string
  paragraphs: string[]
  color: string
  ink: string
  ctaTo: string
  ctaLabel: string
}




export const POST_FIELDS =
  'id,title,title_az,headline,headline_az,caption,caption_az,excerpt,excerpt_az,body,body_az,date,image,color,ink,cta_to,cta_label,cta_label_az,category'


export function toPost(r: Record<string, any>, lang: string): BlogPost {
  const d = new Date(r.date)
  const locale = lang === 'az' ? 'az' : 'en-US'
  const body: string[] = (lang === 'az' && r.body_az?.length ? r.body_az : r.body) ?? []
  return {
    id: r.id,
    title: tr(r, 'title', lang),
    headline: tr(r, 'headline', lang) || tr(r, 'title', lang),
    caption: tr(r, 'caption', lang),
    month: d.toLocaleDateString(locale, { month: 'short' }).toUpperCase(),
    date: String(d.getDate()).padStart(2, '0'),
    excerpt: tr(r, 'excerpt', lang),
    paragraphs: body,
    color: r.color ?? '#ffa312',
    ink: r.ink ?? '#1a0d0d',
    image: r.image ?? '',
    ctaTo: r.cta_to ?? '/tickets',
    ctaLabel: tr(r, 'cta_label', lang) || 'Get tickets',
    category: r.category ?? '',
  }
}