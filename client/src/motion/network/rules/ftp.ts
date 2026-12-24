/*
  Computer Networks, rules of FTP (RFC 959): the messages of one transfer in active and passive mode, with or without
  a firewall or NAT in front of the client, and the TCP connections of a whole session. No drawing here.
*/
export type Side = 'client' | 'server'
export type FtpMode = 'active' | 'passive'
export interface FtpMessage {
  on: 'control' | 'data'
  from: Side
  says: string
  what: 'open' | 'login' | 'port' | 'ask' | 'file' | 'end' | 'fail'
  /** Stopped by the client's firewall. */
  lost?: boolean
}

/** The six numbers of PORT and of the answer to PASV: four of the address, two of the port. */
export const sixNumbers = (ip: string, port: number) => [...ip.split('.'), Math.floor(port / 256), port % 256].join(',')
export function readSix(text: string) {
  const n = text.split(',').map((x) => (/^\s*\d{1,3}\s*$/.test(x) ? Number(x) : NaN))
  if (n.length !== 6 || n.some((x) => !(x <= 255))) throw new Error('Type six numbers from 0 to 255 with commas, such as 192,168,1,10,19,137.')
  return { ip: n.slice(0, 4).join('.'), high: n[4], low: n[5], port: n[4] * 256 + n[5] }
}

/** One download. A firewall in front of the client lets no connection in, only out. */
export function download(file: string, mode: FtpMode, wall: boolean, client = { ip: '192.168.1.10', port: 5001 }, server = { ip: '198.51.100.80', port: 40000 }): FtpMessage[] {
  const talk: FtpMessage[] = [
    { on: 'control', from: 'client', says: 'SYN to 21', what: 'open' },
    { on: 'control', from: 'client', says: 'USER, PASS', what: 'login' },
  ]
  const end: FtpMessage[] = [{ on: 'data', from: 'server', says: file, what: 'file' }, { on: 'control', from: 'server', says: '226 done', what: 'end' }]
  if (mode === 'passive')
    return [
      ...talk,
      { on: 'control', from: 'client', says: 'PASV', what: 'port' },
      { on: 'control', from: 'server', says: `port ${server.port}`, what: 'port' },
      { on: 'data', from: 'client', says: `SYN to ${server.port}`, what: 'open' },
      { on: 'control', from: 'client', says: `RETR ${file}`, what: 'ask' },
      ...end,
    ]
  return [
    ...talk,
    { on: 'control', from: 'client', says: `PORT ${client.port}`, what: 'port' },
    { on: 'control', from: 'client', says: `RETR ${file}`, what: 'ask' },
    { on: 'data', from: 'server', says: `SYN to ${client.port}`, what: 'open', lost: wall },
    ...(wall ? [{ on: 'control', from: 'server', says: '425 failed', what: 'fail' } as FtpMessage] : end),
  ]
}

/** The connections of a session: one for control, and one for every listing and file, closed to mark its end. */
export const connections = (transfers: string[]) => [{ kind: 'control', carries: 'commands' }, ...transfers.map((t) => ({ kind: 'data', carries: t }))]
