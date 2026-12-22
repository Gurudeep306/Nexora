/**
 * The same program with some pieces changed, for slips/<language>.ts: a common
 * mistake is usually the solution with one thing wrong. Each piece must be
 * there exactly once, so a changed solution can't quietly leave a slip right.
 */
export function swap(code: string, ...changes: [from: string, to: string][]): string {
  return changes.reduce((s, [from, to]) => {
    if (s.split(from).length !== 2) throw new Error(`swap: ${JSON.stringify(from)} is there ${s.split(from).length - 1} times, not once`)
    return s.replace(from, () => to)
  }, code)
}
