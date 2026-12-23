/**
 * The code box tells the page what was typed, and the page hands that text
 * back as `value`. On a busy device it comes back late, when more has been
 * typed: written into the editor then, it would lose letters and throw the
 * cursor to the end. This remembers what the editor sent, so that only text
 * that really comes from outside (a template, "Start again") is written in.
 */
export function ownEcho() {
  let sent: string[] = []
  return {
    sent(text: string) {
      if (sent[sent.length - 1] !== text) sent.push(text)
    },
    /** Whether this text came from the editor. Older ones can't come any more, so they are forgotten. */
    isOwn(text: string): boolean {
      const at = sent.lastIndexOf(text)
      if (at >= 0) sent = sent.slice(at + 1)
      return at >= 0
    },
    forget() {
      sent = []
    },
  }
}
