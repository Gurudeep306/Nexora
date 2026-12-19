/*
  Figure numbers (docs/redesign/03 §G2): the reader provides the chapter and
  numbers its figures in order ("Fig. 3.2"); outside the reader a figure
  passes `number` itself, or has none.
*/
import { createContext, useContext, useId } from 'react'

export const FigureNumberContext = createContext<{ chapter: string | number; numberOf: (id: string) => number } | null>(null)

export function useFigureNumber(given?: string): string | undefined {
  const ctx = useContext(FigureNumberContext)
  const id = useId()
  if (given) return given
  return ctx ? `${ctx.chapter}.${ctx.numberOf(id)}` : undefined
}
