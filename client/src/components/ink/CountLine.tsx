/*
  Nexora Ink count line (docs/redesign/04-practice-gate.md §1.3): "124 of
  3,498 problems", tabular figures, always naming its scope. A polite live
  region announces it after 500ms of quiet, so typing doesn't chatter.
*/
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import './practice.css'

export function CountLine({ text, id, className }: { text: string; id?: string; className?: string }) {
  const [said, setSaid] = useState(text)
  useEffect(() => {
    const t = setTimeout(() => setSaid(text), 500)
    return () => clearTimeout(t)
  }, [text])
  return (
    <p id={id} className={cn('ipr-count t-num', className)}>
      <span aria-hidden="true">{text}</span>
      <span className="sr-only" role="status">
        {said}
      </span>
    </p>
  )
}
