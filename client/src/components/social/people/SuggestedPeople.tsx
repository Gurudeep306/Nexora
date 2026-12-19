/*
  People you may know, as cards (lane P-B; docs/redesign/polish/research/community.md):
  a photo, the name, why they're suggested ("Follows you", "Solves similar
  problems") and Follow. The same list as the Feed's suggestions
  (GET /api/social/suggestions); hidden when there is no one to suggest.
  Shown where a Community section would otherwise be one grey line.
*/
import { personPicture } from '@/lib/avatar'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PersonAvatar } from '@/components/sc/avatar'
import { FollowButton } from '@/components/social/feed/People'
import type { SocialUser } from '@/components/social/feed/types'
import { api } from '@/lib/api'

type Suggested = SocialUser & { reason: string }

export function SuggestedPeople({ title = 'People you may know', limit = 6 }: { title?: string; limit?: number }) {
  const [users, setUsers] = useState<Suggested[] | null>(null)
  useEffect(() => {
    let live = true
    api
      .get<{ users: Suggested[] }>('/api/social/suggestions')
      .then((r) => live && setUsers(r.users))
      .catch(() => live && setUsers([]))
    return () => {
      live = false
    }
  }, [])
  if (!users?.length) return null
  return (
    <section className="ppl-suggest" aria-labelledby="ppl-suggest-h">
      <h2 id="ppl-suggest-h" className="ppl-suggest-h">
        {title}
      </h2>
      <ul className="ppl-suggest-grid">
        {users.slice(0, limit).map((u) => {
          const name = u.display_name || u.username
          return (
            <li key={u.username} className="ppl-suggest-card">
              <PersonAvatar name={name} src={personPicture(u)} id={u.username} size="lg" decorative />
              <Link to={`/u/${encodeURIComponent(u.username)}`} className="ppl-suggest-name">
                {name}
              </Link>
              <span className="ppl-suggest-why">{u.reason || `@${u.username}`}</span>
              <FollowButton username={u.username} state={null} />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
