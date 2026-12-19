/*
  Nexora Ink sidenote (docs/redesign/01 §11.36), after Tufte CSS (MIT,
  https://edwardtufte.github.io/tufte-css/): at 1280px and wider the note sits
  in the right margin of the reading column beside its line; narrower, the
  number is a button that unfolds the note under the paragraph.

    <p>Binary search halves the range<Sidenote n={1}>Knuth credits…</Sidenote> each step.</p>
*/
import { useId, useState, type ReactNode } from "react"

function Sidenote({ n, children }: { n: number | string; children: ReactNode }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  return (
    <span data-slot="sidenote" data-open={open || undefined}>
      <button
        type="button"
        data-slot="sidenote-ref"
        aria-expanded={open}
        aria-controls={id}
        aria-describedby={id}
        aria-label={`Note ${n}`}
        onClick={() => setOpen((v) => !v)}
      >
        <sup>{n}</sup>
      </button>
      <span id={id} role="note" data-slot="sidenote-body">
        <sup aria-hidden="true">{n}</sup> {children}
      </span>
    </span>
  )
}

export { Sidenote }
