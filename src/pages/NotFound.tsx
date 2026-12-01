import { Link } from 'react-router'
import { useT } from '../lib/ui'
import '../assets/sass/_notfound.scss'

export default function NotFound() {
  const t = useT()
  return (
    <section className="nf">
      <p className="nf__kicker">Scene missing</p>
      <h1 className="nf__code">404</h1>
      <p className="nf__text">{t('nothingFound')}</p>
      <div className="nf__actions">
        <Link to="/" className="shop-btn">Home</Link>
        <Link to="/tickets" className="shop-btn">{t('browseTickets')}</Link>
      </div>
    </section>
  )
}