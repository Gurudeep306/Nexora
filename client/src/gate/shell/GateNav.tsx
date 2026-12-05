/*
  GATE sub-navigation. Five main sections sit in one calm row (Home,
  Practice, Tests, Review, Notes); the rest live under "More". When you are
  in one of the "More" sections it shows in the row too, so the current place
  is always visible. The row scrolls sideways on very narrow screens with the
  active link kept in view; arrow keys move between links.
*/
import { useEffect, useRef, type KeyboardEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { Icon } from '@/components/icon/Icon'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { cn } from '@/lib/utils'
import { GATE_NAV, GATE_PRIMARY, activeNavId } from './nav'
import { useSite } from '@/context/SiteContext'

function Badge({ n }: { n: number }) {
  if (!n) return null
  return (
    <span className="gnav-badge" aria-hidden="true">
      {n > 99 ? '99+' : n}
    </span>
  )
}

export function GateNav({ reviewDue = 0 }: { reviewDue?: number }) {
  const { pathname } = useLocation()
  // Parts closed in Admin → Site map (e.g. Notes) leave the tabs.
  const { pathOn } = useSite()
  const active = activeNavId(pathname)
  const scroller = useRef<HTMLUListElement>(null)

  const items = GATE_NAV.filter((item) => pathOn(item.to))
  const primary = items.filter((item) => GATE_PRIMARY.includes(item.id) || item.id === active)
  const more = items.filter((item) => !GATE_PRIMARY.includes(item.id))
  const moreActive = more.some((item) => item.id === active)

  // Keep the active link visible on narrow screens.
  useEffect(() => {
    const el = scroller.current
    const cur = el?.querySelector<HTMLElement>('[aria-current="page"]')
    if (el && cur) {
      const left = cur.offsetLeft - el.clientWidth / 2 + cur.clientWidth / 2
      el.scrollTo({ left: Math.max(0, left), behavior: 'instant' as ScrollBehavior })
    }
  }, [active])

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    const links = [...(scroller.current?.querySelectorAll<HTMLElement>('a, button') ?? [])]
    const i = links.indexOf(document.activeElement as HTMLElement)
    if (i < 0) return
    e.preventDefault()
    const next =
      e.key === 'Home' ? 0 : e.key === 'End' ? links.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + links.length) % links.length
    links[next]?.focus()
  }

  return (
    <nav aria-label="GATE sections">
      <ul ref={scroller} onKeyDown={onKey} className="gnav-row">
        {primary.map((item) => {
          const on = item.id === active
          return (
            <li key={item.id} className="shrink-0">
              <Link to={item.to} aria-current={on ? 'page' : undefined} title={item.hint} className="gnav-tab">
                {item.label}
                {item.id === 'review' && <Badge n={reviewDue} />}
                {item.id === 'review' && reviewDue > 0 && <span className="sr-only"> ({reviewDue} due)</span>}
              </Link>
            </li>
          )
        })}
        {more.length > 0 && (
          <li className="shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger className={cn('gnav-tab gnav-more', moreActive && 'is-within')}>
                More
                <ChevronDown className="size-3.5" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 p-1.5">
                {more.map((item) => (
                  <DropdownMenuItem
                    key={item.id}
                    render={<Link to={item.to} aria-current={item.id === active ? 'page' : undefined} />}
                    className="items-start gap-3 rounded-md px-2.5 py-2"
                  >
                    <Icon name={item.icon} className="mt-0.5 size-4 text-ui-muted-foreground" />
                    <span className="grid gap-0.5">
                      <span className={cn('text-[13.5px] font-medium', item.id === active && 'text-ui-primary')}>{item.label}</span>
                      <span className="text-[12px] text-ui-muted-foreground">{item.hint}</span>
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        )}
      </ul>
    </nav>
  )
}
