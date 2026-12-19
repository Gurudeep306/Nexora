/*
  Nexora Ink figure (docs/redesign/01 §11.37, D29; research/12 §3.1): no frame;
  the content on the page; a hairline; then "Fig. 3.2" and the caption, like a
  textbook. `FigureCounter` numbers the figures of a lesson or chapter with a
  CSS counter (styles/ink-kit.css), so a figure needs no number of its own.
*/
import { createContext, useContext, type ReactNode } from "react"
import { figureLabel } from "@/components/sc/data-rules"
import { cn } from "@/lib/utils"

type Counter = { chapter?: number | string | null }
const FigureCounterContext = createContext<Counter | null>(null)

function FigureCounter({ chapter, children }: { chapter?: number | string | null; children: ReactNode }) {
  return (
    <div data-slot="figure-counter" className="contents">
      <FigureCounterContext.Provider value={{ chapter }}>{children}</FigureCounterContext.Provider>
    </div>
  )
}

function Figure({
  n,
  caption,
  width = "column",
  ratio,
  children,
  className,
}: {
  /** The figure's number; left out, the FigureCounter gives the next one. */
  n?: number
  /** First sentence acts as the title. */
  caption: ReactNode
  width?: "small" | "medium" | "column" | "wide"
  /** A fixed aspect ratio ("16 / 9") so steps never change height. */
  ratio?: string
  children: ReactNode
  className?: string
}) {
  const counter = useContext(FigureCounterContext)
  const chapter = counter?.chapter
  return (
    <figure data-slot="figure" data-width={width} className={cn(className)}>
      <div data-slot="figure-content" style={ratio ? { aspectRatio: ratio } : undefined}>
        {children}
      </div>
      <figcaption data-slot="figure-caption">
        {n != null ? (
          <span data-slot="figure-label">{figureLabel(n, chapter)}</span>
        ) : (
          <span data-slot="figure-label" data-auto="" data-chapter={chapter ?? undefined} />
        )}{" "}
        {caption}
      </figcaption>
    </figure>
  )
}

export { Figure, FigureCounter }
