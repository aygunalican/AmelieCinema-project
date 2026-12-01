import { Link } from 'react-router'
import { useAuthUser } from '../hooks/useAuthUser'
import { supabase } from '../utils/supabase'
import '../assets/sass/_accountbadge.scss'

export default function AccountBadge() {
  const user = useAuthUser()

  const name = ((user?.user_metadata?.username as string | undefined) ?? user?.email ?? '').trim()
  const initial = name ? name.charAt(0).toUpperCase() : ''

  return (
    <div className="acct">
      <Link to={user ? '/account' : '/login'} className={`acct__link${user ? ' acct__link--in' : ''}`} aria-label="Account" title={user ? name : 'Account'}>
        {user ? (
          <span className="acct__crest">
            <img src="/frame.png" alt="" draggable={false} />
            <b>{initial}</b>
          </span>
        ) : (
          <img src="/masks.png" alt="" draggable={false} />
        )}
      </Link>

      {user && (
        <button type="button" className="acct__out" onClick={() => supabase.auth.signOut()}>
          Logout
        </button>
      )}
    </div>
  )
}