import { Link } from 'react-router-dom'
import { LogoMark } from '@/components/brand/Logo'
import { useAuth } from '@/context/AuthContext'
import './coming-soon-ink.css'

/**
 * The private-mode screen in Nexora Ink (docs/redesign/05 B9): the bare frame,
 * the mark written once at 64 px and then still, "Coming soon." with the
 * vermilion stop, the admin's line, and one quiet way in. Nothing else moves.
 * The server draws the same page for direct loads (src/authz/coming-soon.js).
 */
export default function ComingSoonInk({ message }: { message?: string }) {
  const { user, logout } = useAuth()
  return (
    <main className="csi">
      <div className="csi-stack">
        <LogoMark size={64} write />
        <h1 className="csi-soon">
          Coming soon<span aria-hidden="true">.</span>
        </h1>
        {message && <p className="csi-note">{message}</p>}
        <p className="csi-way">
          {user ? (
            <>
              Signed in as @{user.username} ·{' '}
              <button type="button" onClick={() => void logout()}>
                Sign out
              </button>
            </>
          ) : (
            <>
              Have an invite? <Link to="/auth?owner=1">Sign in</Link>
            </>
          )}
        </p>
      </div>
    </main>
  )
}
