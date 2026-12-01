import BlogCard from '../components/BlogCard'
import { supabase } from '../utils/supabase'
import { useRows } from '../hooks/useRows'
import { useLang } from '../store/LangContext'
import { POST_FIELDS, toPost } from '../utils/posts'
import { BLOGS, type BlogPost } from '../data/blog'
import '../assets/sass/_blog.scss'
import { useT } from '../lib/ui'

export default function Blog() {
  const t = useT();
  const { lang } = useLang()
  const { rows, loading, error } = useRows<Record<string, any>>(
    () =>
      supabase
        .from('posts')
        .select(POST_FIELDS)
        .eq('status', 'published')
        .order('date', { ascending: false }),
    []
  )

const posts: BlogPost[] = error || rows.length === 0 ? BLOGS : rows.map((r) => toPost(r, lang))

  return (
    <section className="blog">
      <header className="blog__header">
      <p className="blog__eyebrow">{t('blogEyebrow')}</p>
<h1 className="blog__title"><span>{t('blogT1')}</span><span>{t('blogT2')}</span></h1>
<p className="blog__lead">{t('blogLead')}</p>
      </header>

      {loading ? (
        <p className="blog__lead">Loading…</p>
      ) : (
        <div className="blog__grid">
          {posts.map((post, i) => (
            <BlogCard key={post.id} post={post} index={i} />
          ))}
        </div>
      )}
    </section>
  )
}