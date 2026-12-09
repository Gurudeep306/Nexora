import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronRight, MessageCircle, SearchX } from 'lucide-react'
import { Icon } from '@/components/icon/Icon'
import { iconComponent } from '@/components/icon/iconComponent'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { AnimatedNumber, Avatar, BackButton, Kbd, RotatingText, SearchCombobox, Tooltip, type ComboboxItem } from '@/components/ui'
import { navMeta } from '@/config/nav'
import { Notifications } from './Notifications'
import { LookPopover } from '@/components/look/LookPopover'
import { openCommandPalette } from './palette'
import { openAssistantEvent } from '@/context/AgentContext'
import { UserMenu } from './UserMenu'
import { PlatformBadge } from '@/components/shared/PlatformBadge'
import { LogoMark } from '@/components/brand/Logo'
import { useSmartBack, useTrailRecorder } from '@/lib/backNav'
import { useProblemSearch } from '@/lib/problemSearch'
import { pushRecentSearch, useRecentSearches } from '@/lib/recentSearches'
import { describeRecent, pageMatches, usePageEntries, type PageEntry } from './searchSources'
import { LESSON_GROUP, LESSON_ICON, useLessonSearch } from '@/lib/lessonSearch'
import { ClearRecents } from './ClearRecents'
import { FocusTimer } from './FocusTimer'
import { useSocket } from '@/lib/socket'
import { cn } from '@/lib/utils'
import { messagesHref, onMessagesScreen, quickChat, quickChatFits, useQuickChat } from '@/components/social/chat/quick'

// The mic and the voice system load as their own chunk, not with every page.
const VoiceButton = lazy(() => import('@/voice/VoiceButton').then((m) => ({ default: m.VoiceButton })))
import { useChatUnread } from '@/components/social/useChatUnread'

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

export function Topbar() {
  const { user } = useAuth()
  const { featureOn } = useSite()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const meta = navMeta(pathname)

  const [query, setQuery] = useState('')
  const pages = usePageEntries()
  const recents = useRecentSearches()
  const q = query.trim()
  const { results, loading: searching, settled } = useProblemSearch(query)
  const lessonSearch = useLessonSearch(query, { limit: 5 })

  const items = useMemo<ComboboxItem[]>(() => {
    const openPage = (n: PageEntry) => {
      pushRecentSearch({ kind: 'page', label: n.label, to: n.to, icon: n.icon })
      if (n.external) window.location.href = n.to
      else navigate(n.to)
    }
    // Nothing typed yet: what you looked for last, then every page.
    if (!q) {
      const recent: ComboboxItem[] = recents.slice(0, 5).map((r, i) => {
        const d = describeRecent(r)
        return {
          id: `recent:${i}`,
          group: 'Recent',
          label: d.label,
          hint: d.hint,
          icon: d.icon,
          keepOpen: r.kind === 'query',
          onSelect: () => (r.kind === 'query' ? setQuery(r.q) : navigate(r.to)),
        }
      })
      const all = pages.map<ComboboxItem>((n) => ({
        id: `page:${n.to}`,
        group: 'Go to',
        label: n.label,
        hint: n.section,
        icon: iconComponent(n.icon),
        onSelect: () => openPage(n),
      }))
      return [...recent, ...all]
    }
    const pageHits = pages
      .filter((n) => pageMatches(n, q))
      .map<ComboboxItem>((n) => ({
        id: `page:${n.to}`,
        group: 'Pages',
        label: n.label,
        hint: n.section,
        icon: iconComponent(n.icon),
        onSelect: () => openPage(n),
      }))
    const lessonHits = lessonSearch.hits.map<ComboboxItem>((h) => ({
      id: h.id,
      group: LESSON_GROUP[h.kind],
      label: h.label,
      hint: h.hint,
      icon: iconComponent(LESSON_ICON[h.kind]),
      onSelect: () => {
        pushRecentSearch({ kind: 'page', label: h.label, to: h.to, icon: LESSON_ICON[h.kind] })
        navigate(h.to)
      },
    }))
    const problems: ComboboxItem[] =
      q.length >= 2
        ? results.map((p) => ({
            id: `problem:${p.id}`,
            group: 'Problems',
            label: p.title,
            icon: iconComponent('problems'),
            trailing: <PlatformBadge platform={p.platform} className="rounded-[6px]" />,
            onSelect: () => {
              pushRecentSearch({ kind: 'problem', label: p.title, to: `/solve/${p.id}`, hint: p.platform })
              navigate(`/solve/${p.id}`)
            },
          }))
        : []
    const tail: ComboboxItem[] =
      q.length >= 2
        ? [
            {
              id: 'all',
              group: problems.length ? 'Problems' : 'Search',
              label: `Search all problems for “${q}”`,
              plain: true,
              icon: iconComponent('search'),
              onSelect: () => {
                pushRecentSearch({ kind: 'query', q })
                navigate(`/problems?q=${encodeURIComponent(q)}`)
              },
            },
          ]
        : []
    return [...lessonHits, ...pageHits, ...problems, ...tail]
  }, [q, results, pages, recents, navigate, lessonSearch.hits])

  const noMatches = q.length >= 2 && settled && !lessonSearch.loading && lessonSearch.hits.length === 0 && results.length === 0 && !pages.some((n) => pageMatches(n, q))

  // Back: the page you came from in this tab, else one level up (see lib/backNav).
  useTrailRecorder()
  const back = useSmartBack()

  // Styles that draw the bar flat (Field Journal) show its hairline only once
  // the page has scrolled under it.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const showStats = (user?.streak != null && user.streak > 0) || user?.xp != null

  return (
    <header
      data-ui="topbar"
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-30 flex h-13 items-center gap-2 border-b border-border/80 titlebar px-3 md:h-14 md:px-5 animate-fade-in"
    >
      <Tooltip label="NexoraGuru home" side="bottom">
        <Link
          to="/hub"
          aria-label="NexoraGuru home"
          className="hidden shrink-0 items-center gap-2 rounded-[6px] transition-opacity hover:opacity-85 md:flex"
        >
          <LogoMark size={26} interactive />
          {/* The serif wordmark beside the mark, drawn by styles that use it. */}
          <span className="topbar-wordmark ed-wordmark" aria-hidden="true">
            NexoraGuru
          </span>
        </Link>
      </Tooltip>

      {/* Back, named for where it goes. Hidden at the top (Home). */}
      {back.target && <BackButton onClick={back.go} size="sm" label={back.label} />}

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex min-w-0 shrink items-center gap-1.5 text-[13px]">
        {meta.section && (
          <>
            <span data-ui="crumb-section" className="hidden text-text-muted xl:inline">
              {meta.section}
            </span>
            <ChevronRight data-ui="crumb-sep" className="hidden size-3 text-text-muted/60 xl:inline" aria-hidden="true" />
          </>
        )}
        <span className="min-w-0 max-w-[14rem] truncate font-medium tracking-[-0.01em] whitespace-nowrap text-text-primary" aria-current="page">
          {meta.label}
        </span>
      </nav>

      <SearchCombobox
        items={items}
        value={query}
        onValueChange={setQuery}
        onSelect={() => setQuery('')}
        loading={searching || lessonSearch.loading}
        emptyText="Nothing matches. Try a lesson, subject, problem or page."
        groupActions={{ Recent: <ClearRecents /> }}
        notice={
          noMatches ? (
            <div className="flex items-start gap-2.5 px-2.5 pt-2 pb-2.5">
              <SearchX className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
              <p className="mb-0 text-[12.5px] leading-snug text-text-secondary">
                No lessons, pages or problems match <span className="font-medium text-text-primary">“{q}”</span>.
                <span className="block text-text-muted">Check the spelling, or search the full library below.</span>
              </p>
            </div>
          ) : null
        }
        placeholderNode={<RotatingText items={['Find a lesson…', 'Search problems…', 'Jump to a subject…', 'Go to a page…']} />}
        variant="bar"
        containerClassName="mx-auto hidden w-full max-w-md md:block"
        className="!rounded-[6px] text-[13px]"
        aria-label="Search lessons, problems and pages"
        footer={
          <button
            type="button"
            onClick={openCommandPalette}
            className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-[6px] px-2.5 text-[12px] text-text-muted transition-colors hover:bg-text-primary/[0.05] hover:text-text-primary active:!scale-100"
          >
            <Icon name="keyboard" className="size-3.5" />
            <span className="flex-1 text-left">Open the full command palette</span>
            <span className="flex items-center gap-1">
              <Kbd className="!rounded-[6px] border-border/80 bg-bg-surface px-1.5 shadow-none">{IS_MAC ? '⌘' : 'Ctrl'}</Kbd>
              <Kbd className="!rounded-[6px] border-border/80 bg-bg-surface px-1.5 shadow-none">K</Kbd>
            </span>
          </button>
        }
      />

      <div className="ml-auto flex items-center gap-1 md:ml-0">
        <button
          type="button"
          onClick={openCommandPalette}
          aria-label="Search"
          className="flex size-8 cursor-pointer items-center justify-center rounded-[6px] text-text-secondary transition-colors hover:bg-text-primary/[0.06] hover:text-text-primary md:hidden"
        >
          <Icon name="search" className="size-[16px]" />
        </button>

        {user?.streak != null && user.streak > 0 && (
          <Tooltip label={`${user.streak}-day streak — keep it alive`} side="bottom">
            <span className="flex h-7 items-center gap-1 rounded-[6px] ui-solid/80 bg-bg-surface/80 px-2 text-[12px] font-medium text-text-secondary tabular-nums transition-colors hover:border-border hover:text-text-primary">
              <Icon name="flame" className="size-3.5 text-state-gold" />
              {user.streak}
            </span>
          </Tooltip>
        )}

        {user?.xp != null && (
          <Tooltip label="Total XP" side="bottom">
            <Link
              to="/analytics"
              className="hidden h-7 items-center gap-1 rounded-[6px] ui-solid/80 bg-bg-surface/80 px-2 text-[12px] font-medium text-text-secondary tabular-nums transition-colors hover:border-border hover:text-text-primary sm:flex"
            >
              <Icon name="bolt" className="size-3.5 text-text-muted" />
              <AnimatedNumber value={user.xp} />
            </Link>
          </Tooltip>
        )}

        {showStats && <span className="mx-1 hidden h-4 w-px bg-border/80 sm:block" aria-hidden="true" />}

        {featureOn('ai_tutor') && (
          <Tooltip label="NexoraGuru AI (⌘J)" side="bottom">
            <button
              type="button"
              onClick={() => openAssistantEvent()}
              aria-label="Open AI assistant"
              className="flex size-8 cursor-pointer items-center justify-center rounded-[6px] text-text-secondary transition-colors hover:bg-text-primary/[0.06] hover:text-text-primary"
            >
              <Icon name="sparkles" className="size-[16px]" />
            </button>
          </Tooltip>
        )}
        <Suspense fallback={user ? <span className="size-9 shrink-0" aria-hidden="true" /> : null}>
          <VoiceButton />
        </Suspense>
        {user && <FocusTimer />}
        <span className="hidden sm:contents"><LookPopover /></span>
        {user && <MessagesButton me={user.username} />}
        <Notifications />

        {user && (
          <>
            <span className="mx-1 h-4 w-px bg-border/80" aria-hidden="true" />
            <UserMenu side="bottom" align="end">
              <button
                type="button"
                aria-label="Account menu"
                className="flex size-8 cursor-pointer items-center justify-center rounded-[6px] transition-colors hover:bg-text-primary/[0.06]"
              >
                <Avatar
                  seed={user.username}
                  avatar={user.avatar}
                  src={typeof user.avatar_url === 'string' ? user.avatar_url : undefined}
                  name={user.username}
                  size="sm"
                  ring={false}
                />
              </button>
            </UserMenu>
          </>
        )}
      </div>
    </header>
  )
}

/**
 * Messages, one tap from anywhere, with the unread count: the quick chat
 * beside the page on a wide screen, Community → Messages on a phone.
 */
function MessagesButton({ me }: { me: string }) {
  const socket = useSocket()
  const n = useChatUnread(me, socket)
  const location = useLocation()
  const quick = useQuickChat()
  const here = onMessagesScreen(location)
  const label = n ? `Messages, ${n} unread` : 'Messages'
  return (
    <Tooltip label="Messages" side="bottom">
      <Link
        to={messagesHref()}
        aria-label={label}
        aria-current={here ? 'page' : undefined}
        aria-expanded={quickChatFits() && !here ? quick.open : undefined}
        onClick={(e) => {
          // A wide screen: the quick chat opens beside the page instead.
          if (here || !quickChatFits() || e.metaKey || e.ctrlKey || e.shiftKey) return
          e.preventDefault()
          quickChat.toggle()
        }}
        className={cn(
          'relative flex size-8 items-center justify-center rounded-[6px] text-text-secondary transition-colors hover:bg-text-primary/[0.06] hover:text-text-primary',
          (here || quick.open) && 'bg-text-primary/[0.07] text-text-primary',
        )}
      >
        <MessageCircle className="size-[16px]" aria-hidden="true" />
        {n > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-[6px] bg-state-error px-1 text-[10px] font-semibold text-bg-app tabular-nums"
            aria-hidden="true"
          >
            {n > 99 ? '99+' : n}
          </span>
        )}
      </Link>
    </Tooltip>
  )
}
