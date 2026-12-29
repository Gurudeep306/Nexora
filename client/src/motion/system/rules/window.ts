/* W(t, Δ): the different pages among the last Δ touches. A touch faults when its page was not in the set before it. */
export const sets = (refs: number[], size: number) => refs.map((p, i) => {
  const at = (t: number) => [...new Set(refs.slice(Math.max(0, t - size + 1), t + 1))].sort((a, b) => a - b)
  return { set: at(i), fault: i === 0 || !at(i - 1).includes(p) }
})
