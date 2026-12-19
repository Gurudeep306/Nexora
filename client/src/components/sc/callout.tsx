/*
  Nexora Ink callout (docs/redesign/01 §11.35): a note, warning or pitfall in
  reading text. A filled well (--surface-2), no border line, no coloured fill;
  a 16px Lucide glyph and a bold word, then the text. Never inside another
  surface: there, use a Sidenote. Our own part on the kit's tokens.
*/
import type { ReactNode } from "react"
import { CircleCheck, CircleX, Info, Lightbulb, TriangleAlert, type LucideIcon } from "@/components/icon/lucide"
import { Icon } from "@/components/icon/Icon"
import { cn } from "@/lib/utils"

type CalloutKind = "note" | "warning" | "pitfall" | "tip" | "why"

const KIND: Record<CalloutKind, { icon: LucideIcon; word: string }> = {
  note: { icon: Info, word: "Note" },
  warning: { icon: TriangleAlert, word: "Warning" },
  pitfall: { icon: CircleX, word: "Pitfall" },
  tip: { icon: Lightbulb, word: "Tip" },
  why: { icon: CircleCheck, word: "Why it works" },
}

function Callout({
  kind = "note",
  title,
  size = "read",
  children,
  className,
}: {
  kind?: CalloutKind
  /** Replaces the bold word. */
  title?: ReactNode
  /** Text size: the reading face in lessons, the interface face elsewhere. */
  size?: "read" | "sm"
  children: ReactNode
  className?: string
}) {
  const k = KIND[kind]
  return (
    <div role="note" data-slot="callout" data-kind={kind} data-size={size} className={cn(className)}>
      <p data-slot="callout-title">
        <Icon icon={k.icon} size={16} aria-hidden="true" />
        <strong>{title ?? k.word}</strong>
      </p>
      <div data-slot="callout-body">{children}</div>
    </div>
  )
}

export { Callout }
export type { CalloutKind }
