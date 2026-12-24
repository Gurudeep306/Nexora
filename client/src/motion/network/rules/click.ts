/*
  From the click to the page: which packets a host sends, and in which order. Each packet needs something that an earlier
  one brings; what is known already is not asked for again. Compared with _checks/cn/ch14_click.py's way by tests/network-click.test.js.
*/
export type Known = 'address' | 'gateway' | 'name' | 'connection'
export interface Step {
  id: string
  says: string
  to: 'home' | 'resolver' | 'server' | 'other'
  needs: string[]
  /** needs and brings are facts; `gets` says the second in words. */
  brings: string
  gets: string
}
const ALL: Step[] = [
  { id: 'dhcp', says: 'DHCP', to: 'home', needs: [], brings: 'address', gets: 'own address, gateway' },
  { id: 'arp', says: 'ARP', to: 'home', needs: ['address'], brings: 'gateway', gets: 'MAC of the gateway' },
  { id: 'dns', says: 'DNS query', to: 'resolver', needs: ['address', 'gateway'], brings: 'name', gets: 'IP address of the server' },
  { id: 'syn', says: 'TCP SYN', to: 'server', needs: ['name', 'gateway'], brings: 'connection', gets: 'a connection' },
  { id: 'get', says: 'GET page', to: 'server', needs: ['connection'], brings: 'page', gets: 'the HTML' },
  { id: 'image', says: 'GET image', to: 'server', needs: ['page', 'connection'], brings: 'image', gets: 'the image' },
  { id: 'dns2', says: 'DNS query', to: 'resolver', needs: ['page'], brings: 'name2', gets: 'its IP address' },
  { id: 'syn2', says: 'TCP SYN', to: 'other', needs: ['name2'], brings: 'connection2', gets: 'a second connection' },
  { id: 'image2', says: 'GET image', to: 'other', needs: ['connection2'], brings: 'image', gets: 'the image' },
]
export const FACT: Record<string, string> = { address: 'own address', gateway: 'MAC of the gateway', name: 'address of the server', connection: 'connection', page: 'HTML', name2: 'address of the second server', connection2: 'second connection' }

/** `image`: on the same server, on another one, or none. */
export function leaves(known: Known[], image: 'same' | 'other' | 'none' = 'same'): Step[] {
  const have = new Set<string>(known)
  if (have.has('connection')) for (const k of ['address', 'gateway', 'name']) have.add(k)
  const last = image === 'other' ? ['dns2', 'syn2', 'image2'] : image === 'same' ? ['image'] : []
  let left = ALL.filter((s) => !have.has(s.brings) && (['dhcp', 'arp', 'dns', 'syn', 'get'].includes(s.id) || last.includes(s.id)))
  const out: Step[] = []
  while (left.length) {
    const next = left.find((s) => s.needs.every((x) => have.has(x)))
    if (!next) throw new Error('Nothing can be sent.')
    have.add(next.brings)
    out.push(next)
    left = left.filter((s) => s !== next)
  }
  return out
}

export interface Budget { /** Round trips to the servers DNS asks, ms. */ dns: number[]; rtt: number; tls: number; kbytes: number; mbps: number }
/** The parts of the time until a page has arrived, in ms. */
export function budget(b: Budget) {
  const parts = [
    { id: 'dns', name: 'DNS', ms: b.dns.reduce((x, y) => x + y, 0) },
    { id: 'tcp', name: 'TCP', ms: b.rtt },
    { id: 'tls', name: 'TLS', ms: b.tls * b.rtt },
    { id: 'get', name: 'GET', ms: b.rtt },
    { id: 'send', name: 'sending', ms: (b.kbytes * 8) / b.mbps },
  ].filter((p) => p.ms > 0)
  return { parts, total: parts.reduce((s, p) => s + p.ms, 0) }
}
