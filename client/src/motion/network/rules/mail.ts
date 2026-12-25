/*
  Computer Networks, rules of email: which protocol carries a mail on each leg, what a POP3 session does to
  the mailbox (RFC 1939), and Base64 (RFC 4648), the coding of MIME attachments. No drawing here.
  Compared with content/gate-notes/_checks/cn/_libapp.py by tests/network-app.test.js.
*/
export type Writer = 'program' | 'web'
export type Reader = 'POP3' | 'IMAP' | 'web'
export type Place = 'Asha' | 'server A' | 'server B' | 'Ben'
/** push: the side that has the mail opens the connection. pull: the side that wants it does. */
export interface Leg { from: Place; to: Place; protocol: 'SMTP' | 'POP3' | 'IMAP' | 'HTTP'; way: 'push' | 'pull' }

export const legs = (writer: Writer, reader: Reader): Leg[] => [
  { from: 'Asha', to: 'server A', protocol: writer === 'web' ? 'HTTP' : 'SMTP', way: 'push' },
  { from: 'server A', to: 'server B', protocol: 'SMTP', way: 'push' },
  { from: 'server B', to: 'Ben', protocol: reader === 'web' ? 'HTTP' : reader, way: 'pull' },
]

export type PopState = 'there' | 'marked' | 'gone'
export interface PopStep { says: string; server: PopState[]; copies: boolean[] }
/** The mailbox after every command. DELE only marks; QUIT removes; a cut connection removes nothing. */
export function popSession(mails: number, commands: string[], end: 'QUIT' | 'cut'): PopStep[] {
  const server: PopState[] = Array(mails).fill('there')
  const copies: boolean[] = Array(mails).fill(false)
  const out: PopStep[] = []
  for (const says of [...commands, end]) {
    const [verb, n] = says.split(' ')
    const k = Number(n) - 1
    if (verb === 'RETR') copies[k] = true
    else if (verb === 'DELE') server[k] = 'marked'
    else server.forEach((s, i) => s === 'marked' && (server[i] = verb === 'QUIT' ? 'gone' : 'there'))
    out.push({ says, server: [...server], copies: [...copies] })
  }
  return out
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
export interface Group { bytes: number[]; six: { bits: string; value: number | null; letter: string }[] }
/** Three bytes at a time, cut into four pieces of 6 bits. A short last group is filled with zeros and `=`. */
export function base64(bytes: number[]): Group[] {
  const out: Group[] = []
  for (let i = 0; i < bytes.length; i += 3) {
    const part = bytes.slice(i, i + 3)
    const bits = part.map((b) => b.toString(2).padStart(8, '0')).join('')
    const full = bits.padEnd(Math.ceil(bits.length / 6) * 6, '0')
    out.push({
      bytes: part,
      six: [0, 1, 2, 3].map((k) => {
        const piece = full.slice(6 * k, 6 * k + 6)
        const value = piece ? parseInt(piece, 2) : null
        return { bits: piece, value, letter: value === null ? '=' : ALPHABET[value] }
      }),
    })
  }
  return out
}
