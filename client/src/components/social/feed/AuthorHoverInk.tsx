/*
  Nexora Ink hover card on a post author's name and avatar (docs/redesign/05
  §3.1): opens after 500 ms of rest and closes 150 ms after the pointer
  leaves (sc/hover-card, Base UI Preview Card, which never opens on touch).
  It shows the photo or monogram, name, @handle, the first line of the bio, and
  Follow and Message. The profile is fetched once, when the card first
  opens, from the existing GET /api/profiles/:username.
*/
import { useState, type ReactElement } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MessageCircle } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Avatar } from '@/components/ui'
import { Button } from '@/components/sc/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/sc/hover-card'
import { api } from '@/lib/api'
import { FollowButton } from './People'
import { cardLine } from './feedInk'
import type { SocialUser } from './types'
import { displayName, profilePath } from './types'

interface Card {
  profile: { username: string; display_name?: string | null; bio?: string; avatar?: string | null; avatar_url?: string | null }
  relation: { self: boolean; following: 'accepted' | 'pending' | null; blockedByMe: boolean; blocksMe: boolean }
}

export function AuthorHover({ user, children }: { user: SocialUser; children: ReactElement }) {
  const navigate = useNavigate()
  const [card, setCard] = useState<Card | null>(null)
  const [failed, setFailed] = useState(false)
  const load = (open: boolean) => {
    if (!open || card || failed) return
    api
      .get<Card>(`/api/profiles/${encodeURIComponent(user.username)}`)
      .then(setCard)
      .catch(() => setFailed(true))
  }
  const name = displayName(user)
  const line = card ? cardLine(card.profile) : ''
  const rel = card?.relation
  const canAct = rel && !rel.self && !rel.blockedByMe && !rel.blocksMe
  return (
    <HoverCard onOpenChange={load}>
      <HoverCardTrigger render={children} />
      <HoverCardContent side="bottom" align="start" className="fdi-hc" onClick={(e) => e.stopPropagation()}>
        <div className="fdi-hc-top">
          <Avatar seed={user.username} avatar={user.avatar} src={user.avatar_url} name={name} size="md" ring={false} />
          <div className="fdi-hc-id">
            <Link to={profilePath(user.username)} className="fdi-hc-name">
              {name}
            </Link>
            <span className="fdi-hc-handle">@{user.username}</span>
          </div>
        </div>
        {line && <p className="fdi-hc-line">{line}</p>}
        {canAct && (
          <div className="fdi-hc-acts">
            <FollowButton username={user.username} state={rel.following} />
            <Button variant="secondary" size="sm" onClick={() => navigate(`/social?tab=messages&peer=${encodeURIComponent(user.username)}`)}>
              <Icon icon={MessageCircle} size={16} />
              Message
            </Button>
          </div>
        )}
      </HoverCardContent>
    </HoverCard>
  )
}
