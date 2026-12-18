/*
  Reading the live DNS probe's stream (P29): /lab/net/dns answers with
  Server-Sent Events (HTML Living Standard, "Server-sent events", the
  event-stream format), one C2 event per message. This reader takes text as
  it arrives, in any pieces, and returns each whole event's data. Pure.
*/

/** A reader: push text as it arrives; each call returns the data lines of the events it completed. */
export function sseReader(): (chunk: string) => string[] {
  let buffer = ''
  return (chunk: string): string[] => {
    buffer += chunk.replace(/\r\n?/g, '\n')
    const out: string[] = []
    let end = buffer.indexOf('\n\n')
    while (end >= 0) {
      const block = buffer.slice(0, end)
      buffer = buffer.slice(end + 2)
      const data = block
        .split('\n')
        .filter((l) => l.startsWith('data:'))
        .map((l) => l.slice(l[5] === ' ' ? 6 : 5))
      if (data.length) out.push(data.join('\n'))
      end = buffer.indexOf('\n\n')
    }
    return out
  }
}
