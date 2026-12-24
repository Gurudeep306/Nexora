/** The longest line a row holds beside its page count. */
const FITS = 66

/**
 * A stop's line, short enough to be read whole: the idea before its colon, or
 * as many of its items as fit. Search still reads the full line.
 */
export function brief(line: string): string {
  if (line.length <= FITS) return line
  const plain = line.replace(/ \([^)]*\)/g, '')
  const head = plain.split(': ')[0]
  if (head !== plain && head.length <= FITS) return `${head}.`
  let kept = ''
  for (const part of plain.replace(/\.$/, '').split(', ')) {
    const next = kept ? `${kept}, ${part}` : part
    if (kept && next.length >= FITS) break
    kept = next
  }
  return `${kept}.`
}
