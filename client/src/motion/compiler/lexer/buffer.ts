/*
  Nexora Motion, compiler, chapter 2: the input buffer in two halves, with and without sentinels. It counts the tests the
  scanner makes, as in the textbook: without a sentinel every character costs two (is the half finished? which
  character is it?); with one the second question answers the first.
*/
export interface Move {
  /** Characters read before this move. */
  at: number
  kind: 'read' | 'load' | 'end'
  tests: number
}
export function buffered(length: number, half: number, sentinel: boolean): Move[] {
  const out: Move[] = []
  let tests = 0
  for (let i = 0; i <= length; i++) {
    const edge = i > 0 && i % half === 0
    if (edge) {
      // With sentinels: the sentinel is read (one test), then "which end is this?" (one more).
      if (sentinel) tests += 2
      else tests += 1
      out.push({ at: i, kind: 'load', tests })
      tests += 1
    } else tests += sentinel ? 1 : 2
    if (i === length) {
      if (sentinel) tests += 1
      out.push({ at: i, kind: 'end', tests })
    } else out.push({ at: i, kind: 'read', tests })
  }
  return out
}
