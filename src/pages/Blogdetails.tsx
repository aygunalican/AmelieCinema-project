import { useEffect } from 'react'
import type { CSSProperties } from 'react'
import { Link, useParams } from 'react-router'
import { BLOGS, type BlogPost } from '../data/blog'
import '../assets/sass/_blogdetails.scss'
import { POST_FIELDS, toPost } from '../utils/posts'
import { useRows } from '../hooks/useRows'
import { supabase } from '../utils/supabase'
import { useLang } from '../store/LangContext'

function BackToJournal() {
  return (
    <Link to="/blog" className="bd__back" aria-label="Back to journal">
      <img src="/arrow.png" alt="" />
      <span>Back to journal</span>
    </Link>
  )
}

export default function Blogdetails() {
  const { id } = useParams()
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

 
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  if (loading) {
    return (
      <section className="bd">
        <p className="bd__missing">Loading…</p>
      </section>
    )
  }

const all: BlogPost[] = error || rows.length === 0 ? BLOGS : rows.map((r) => toPost(r, lang)) 
  const post = all.find((p) => String(p.id) === id)

  if (!post) {
    return (
      <section className="bd">
        <div className="bd__top">
          <BackToJournal />
        </div>
        <p className="bd__missing">Story not found.</p>
      </section>
    )
  }

  // yalnız post tapıldıqdan sonra hesablanır
  const related = all.filter((p) => p.id !== post.id).slice(0, 3)
  const style = { '--accent': post.color, '--ink': post.ink } as CSSProperties

  return (
    <article className="bd" style={style}>
      <div className="bd__top">
        <BackToJournal />
      </div>

      <div className="bd__poster">
        <div className="bd__paper">
          <div className="bd__wash" style={{ backgroundImage: `url("${post.image}")` }} />
        </div>

        <i className="bd__tape bd__tape--l" />
        <i className="bd__tape bd__tape--r" />

        <span className="bd__month">{post.month} · {post.date}</span>
        <h1 className="bd__title">{post.title}</h1>

        <div className="bd__body">
          <figure className="bd__print">
            <img src={post.image} alt={post.headline} />
            <figcaption>{post.caption}</figcaption>
          </figure>

          <div className="bd__text">
            <p className="bd__intro">{post.excerpt}</p>
            {post.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}

            <span className="bd__ctawrap">
              <Link to={post.ctaTo} className="bd__cta">
                <span>{post.ctaLabel}</span>
              </Link>
            </span>
          </div>
        </div>
      </div>

      <div className="bd__related">
        <h3>More stories</h3>
        <div>
          {related.map((r) => (
            <span key={r.id} className="bd__tkwrap">
              <Link
                to={`/blog/${r.id}`}
                className="bd__tk"
                style={{ '--accent': r.color, '--ink': r.ink } as CSSProperties}
              >
                <small>{r.month}</small>
                <b>{r.headline}</b>
              </Link>
            </span>
          ))}
        </div>
      </div>
    </article>
  )
}