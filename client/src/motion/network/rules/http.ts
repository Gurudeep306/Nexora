/*
  Fetching a page, message by message: when each SYN, GET and answer leaves and
  arrives. The time drawings and the counts of the HTTP lessons come from this
  run, never from a formula; `formula` stands beside it and
  tests/network-journey.test.js holds the two together, and compares the run
  with content/gate-notes/_checks/cn/_libapp.py. One unit of time is one RTT.
  Exports: check, fetchPage, formula.
*/
export interface Fetch {
  /** Objects named in the HTML file. */
  objects: number
  persistent: boolean
  /** Connections open at the same time, at most. */
  connections: number
  pipelining: boolean
  /** Zones the resolver asks before the address is known. */
  dns: number
}
export interface Message {
  /** The lane it is drawn in: 0 is DNS, 1 the first place for a connection. */
  lane: number
  /** Which TCP connection (from 1), or 0 for DNS. */
  connection: number
  up: boolean
  says: string
  leaves: number
  arrives: number
}
export interface Run {
  time: number
  opened: number
  requests: number
  messages: Message[]
}

export function check(f: Fetch): string | null {
  const whole = (n: number, lo: number, hi: number) => Number.isInteger(n) && n >= lo && n <= hi
  if (!whole(f.objects, 0, 60)) return 'Choose 0 to 60 objects.'
  if (!whole(f.connections, 1, 10)) return 'Choose 1 to 10 connections.'
  if (!whole(f.dns, 0, 6)) return 'Choose 0 to 6 DNS steps.'
  return f.pipelining && !f.persistent ? 'Pipelining needs a connection that stays open.' : null
}

export function fetchPage(f: Fetch): Run {
  const wrong = check(f)
  if (wrong) throw new Error(wrong)
  const messages: Message[] = []
  const trip = (lane: number, connection: number, at: number, up: string, down: string) => {
    messages.push({ lane, connection, up: true, says: up, leaves: at, arrives: at + 0.5 }, { lane, connection, up: false, says: down, leaves: at + 0.5, arrives: at + 1 })
    return at + 1
  }
  let now = 0
  for (let i = 0; i < f.dns; i++) now = trip(0, 0, now, `DNS query ${i + 1}`, i === f.dns - 1 ? 'address' : 'ask the next server')

  let opened = 1
  let requests = 1
  let next = 1
  now = trip(1, 1, trip(1, 1, now, 'SYN', 'SYN+ACK'), 'GET page', '200 page')
  // Each lane is one place for a connection; `free` is when it can do the next thing, `ready` that a connection is open in it.
  const lanes = Array.from({ length: Math.min(f.connections, Math.max(1, f.objects)) }, (_, i) => ({ lane: i + 1, connection: f.persistent && !i ? 1 : 0, free: now }))
  let end = now
  while (next <= f.objects) {
    // The lane that is free first; an open connection goes before one that must be opened.
    const l = lanes.reduce((a, b) => (b.free < a.free || (b.free === a.free && b.connection && !a.connection) ? b : a))
    if (!l.connection) {
      l.connection = ++opened
      l.free = trip(l.lane, l.connection, l.free, 'SYN', 'SYN+ACK')
      if (f.persistent) continue
    }
    const from = l.free
    do {
      l.free = trip(l.lane, l.connection, from, `GET ${next}`, `200 ${next}`)
      requests++
      next++
    } while (f.pipelining && next <= f.objects)
    end = Math.max(end, l.free)
    if (!f.persistent) l.connection = 0
  }
  return { time: end, opened, requests, messages }
}

/** The time by formula, as KaTeX and as a number. */
export function formula({ objects: n, persistent, connections: k, pipelining, dns }: Fetch): { tex: string; time: number } {
  const say = (tex: string, objects: number) => ({ tex: `${dns ? `${dns} + ` : ''}2${tex}`, time: dns + 2 + objects })
  if (!n) return say('', 0)
  if (!persistent) return k === 1 ? say(` + 2 \\cdot ${n}`, 2 * n) : say(` + 2\\lceil ${n}/${k} \\rceil`, 2 * Math.ceil(n / k))
  if (pipelining) return say(' + 1', 1)
  if (k === 1 || n === 1) return say(` + ${n}`, n)
  return say(` + 1 + \\lceil ${n - 1}/${k} \\rceil`, 1 + Math.ceil((n - 1) / k))
}
