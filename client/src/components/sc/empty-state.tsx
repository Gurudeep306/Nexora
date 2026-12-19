/*
  Nexora Ink empty state (docs/redesign/01 §11.33, D23): one quiet glyph, one
  sentence, one action. No box, no illustration. Modelled on Primer's
  Blankslate pattern (https://primer.style/product/ui-patterns/empty-states/);
  built on the shadcn/ui Empty parts' slots (MIT) with our own copy per kind.

    <EmptyState kind="first-use" title="No highlights yet"
      description="Select text in any lesson and press H." action={<Button>Open a lesson</Button>} />
    <EmptyState kind="no-results" query="asha" onClear={…} />
    <EmptyState kind="error" description="The list did not load." onRetry={…} code="502" />
*/
import { useState, type ReactNode } from "react"
import { Link } from "react-router-dom"
import {
  CircleCheck,
  CirclePause,
  Inbox,
  Lock,
  LogIn,
  SearchX,
  TriangleAlert,
  WifiOff,
  type LucideIcon,
} from "@/components/icon/lucide"
import { Icon } from "@/components/icon/Icon"
import { Button } from "@/components/sc/button"
import { cn } from "@/lib/utils"

type EmptyKind = "first-use" | "no-results" | "error" | "offline" | "denied" | "signed-out" | "cleared" | "off"

const GLYPH: Record<EmptyKind, LucideIcon> = {
  "first-use": Inbox,
  "no-results": SearchX,
  error: TriangleAlert,
  offline: WifiOff,
  denied: Lock,
  "signed-out": LogIn,
  cleared: CircleCheck,
  off: CirclePause,
}

const TITLE: Partial<Record<EmptyKind, string>> = {
  "no-results": "No results",
  error: "Something went wrong",
  offline: "You're offline",
  denied: "This needs staff access.",
  "signed-out": "Sign in to keep your progress.",
  cleared: "You're all caught up.",
  off: "Off for now.",
}

function EmptyState({
  kind = "first-use",
  icon,
  title,
  description,
  action,
  link,
  query,
  onClear,
  onRetry,
  code,
  as: Heading = "h2",
  alert = false,
  matches,
  align = "center",
  glyphSize = 24,
  className,
}: {
  kind?: EmptyKind
  /** A different 24px glyph. */
  icon?: LucideIcon
  title?: ReactNode
  description?: ReactNode
  /** The one next step (a Button). */
  action?: ReactNode
  /** An optional quiet link under the action ("Learn about notes →"). */
  link?: ReactNode
  /** no-results: the words searched for. */
  query?: string
  onClear?: () => void
  /** error: shows "Retry". */
  onRetry?: () => void
  /** error: a status code; "Error 502 · copy details" copies a support string. */
  code?: string | number
  /** The page decides the heading level. */
  as?: "h1" | "h2" | "h3" | "h4"
  /** error: role="alert" when it replaces content after an action. */
  alert?: boolean
  /** no-results: up to 3 close matches, shown as links under the sentence. */
  matches?: { label: string; href: string }[]
  /** "start" for a page's content column (02-shell.md §21.1); "center" inside a panel. */
  align?: "center" | "start"
  /** 20 in a page (02 §21.1), 24 in a panel (01 §11.33). */
  glyphSize?: 20 | 24
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const glyph = icon ?? GLYPH[kind]
  const heading =
    title ?? (kind === "no-results" && query ? <>No results for ‘{query}’</> : TITLE[kind] ?? "Nothing here yet")
  const body =
    description ??
    (kind === "no-results"
      ? "Try fewer words or clear the filters."
      : kind === "offline"
        ? "Saved pages still open."
        : kind === "off"
          ? "The admins turned this off."
          : undefined)
  const main =
    action ??
    (kind === "no-results" && onClear ? (
      <Button variant="secondary" onClick={onClear}>
        Clear filters
      </Button>
    ) : kind === "error" && onRetry ? (
      <Button variant="secondary" onClick={onRetry}>
        Retry
      </Button>
    ) : null)
  return (
    <div
      data-slot="empty-state"
      data-kind={kind}
      data-align={align}
      role={alert && kind === "error" ? "alert" : undefined}
      className={cn("flex flex-col", align === "start" ? "items-start text-start" : "items-center text-center", className)}
    >
      <span data-slot="empty-state-glyph" aria-hidden="true">
        <Icon icon={glyph} size={glyphSize === 20 ? 24 : glyphSize} />
      </span>
      <Heading data-slot="empty-state-title">{heading}</Heading>
      {body && <p data-slot="empty-state-description">{body}</p>}
      {kind === "no-results" && matches && matches.length > 0 && (
        <ul data-slot="empty-state-matches" aria-label="Close matches">
          {matches.slice(0, 3).map((m) => (
            <li key={m.href}>
              <Link to={m.href}>{m.label}</Link>
            </li>
          ))}
        </ul>
      )}
      {main && <div data-slot="empty-state-action">{main}</div>}
      {link && <div data-slot="empty-state-link">{link}</div>}
      {kind === "error" && code != null && (
        <button
          type="button"
          data-slot="empty-state-code"
          onClick={() => {
            const text = `Error ${code} · ${window.location.pathname} · ${new Date().toISOString()}`
            void navigator.clipboard?.writeText(text).then(() => setCopied(true))
          }}
        >
          {copied ? "Copied" : `Error ${code} · copy details`}
        </button>
      )}
    </div>
  )
}

export { EmptyState }
export type { EmptyKind }
