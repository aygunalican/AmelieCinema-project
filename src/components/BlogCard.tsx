import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import type { BlogPost } from '../data/blog'

const TILTS = [-1.2, 1, 0.8, -1]


export default function BlogCard({ post, index }: { post: BlogPost; index: number }) {
  const style = {
    '--accent': post.color,
    '--ink': post.ink,
    '--tilt': `${TILTS[index % TILTS.length]}deg`,
  } as CSSProperties

  return (
    <Link to={`/blog/${post.id}`} className="bcard" style={style}>
      <div className="bcard__ticket">
        <div className="bcard__top">
          <span className="bcard__month">{post.month}</span>
          <h2 className="bcard__headline">{post.headline}</h2>
          <p className="bcard__excerpt">{post.excerpt}</p>

          <div className="bcard__meta">
            <div><small>Type</small><b>{post.category}</b></div>
            <div><small>Date</small><b>{post.date}</b></div>
            <div><small>Read</small><b>3 min</b></div>
          </div>
        </div>

        <div className="bcard__photo">
          <img src={post.image} alt={post.headline} />
        </div>
      </div>
    </Link>
  )
}