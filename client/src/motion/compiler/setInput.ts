/* Lets a drawing change the reader's input: a point pulled along a curve sets the number control it belongs to. */
import { createContext } from 'react'

export interface InputHandle {
  /** The nearest value the control can take. */
  to: (key: string, value: number) => void
  /** One step up (1) or down (-1). */
  by: (key: string, steps: 1 | -1) => void
  /** Any control set to one of its values: a switch tapped in the drawing. */
  put: (key: string, value: string) => void
}
export const SetInput = createContext<InputHandle>({ to: () => {}, by: () => {}, put: () => {} })
