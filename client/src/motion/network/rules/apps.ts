/*
  Computer Networks, rules of the application protocols: what each one is (from its RFC), how long it takes to give a file
  to N receivers, and how a clock is set over the network. No drawing here.
*/
export interface Protocol {
  name: string
  transport: 'TCP' | 'UDP'
  port: string
  /** Does the server keep something about this client between two requests? Then what. */
  state: string | null
  /** May one client and one server use several TCP connections at the same time? Then why. */
  many: string | null
}
export const PROTOCOLS: Protocol[] = [
  { name: 'HTTP', transport: 'TCP', port: '80', state: null, many: 'a browser opens several to load objects in parallel' },
  { name: 'FTP', transport: 'TCP', port: '21, 20', state: 'who has logged in, and in which folder', many: 'one for commands and one for data' },
  { name: 'SMTP', transport: 'TCP', port: '25', state: 'the sender and the readers named so far', many: null },
  { name: 'POP3', transport: 'TCP', port: '110', state: 'who has logged in, and which mails are marked', many: null },
  { name: 'IMAP', transport: 'TCP', port: '143', state: 'who has logged in, and which folder is open', many: null },
  { name: 'Telnet', transport: 'TCP', port: '23', state: 'the whole login', many: null },
  { name: 'DNS', transport: 'UDP', port: '53', state: null, many: null },
]

/** A word or line, the protocol that uses it, and how one can tell. */
export const WORDS: Record<string, [protocol: string, why: string]> = {
  'GET /a.html': ['HTTP', 'A method and a file name. HTTP asks for one file in one line.'],
  HEAD: ['HTTP', 'Like GET, but only the header comes back.'],
  POST: ['HTTP', 'The browser sends what was typed into a form.'],
  HELO: ['SMTP', 'A greeting, with one L because every command has four letters.'],
  'RCPT TO': ['SMTP', 'Recipient: who shall get the mail. Only sending needs this.'],
  DATA: ['SMTP', 'From here on the text of the mail follows.'],
  'PORT …': ['FTP', 'The client names a port for the data connection. Only FTP needs a second connection.'],
  PASV: ['FTP', 'Passive: the server shall name the port.'],
  PROMPT: ['FTP', 'A command of the FTP program: ask before each file, or not.'],
  RETR: ['FTP or POP3', 'Retrieve: a file in FTP, a mail in POP3. The word alone does not decide.'],
  'RETR a.txt': ['FTP', 'A file name follows, so this is FTP.'],
  'RETR 2': ['POP3', 'A number follows: mail number 2.'],
  'DELE 2': ['POP3', 'Mark mail number 2 to be deleted. FTP has DELE too, but with a file name.'],
  '404 Not Found': ['HTTP', 'The famous answer to a request for a file that is not there.'],
  '250 OK': ['SMTP or FTP', 'Both answer with three digits. Look at the command before it.'],
  '+OK': ['POP3', 'POP3 has no numbers. It says +OK or -ERR.'],
}

export interface Limit { who: string; bits: number; rate: number; time: number }
/**
 * The least time to give a file of `file` bits to n receivers: the server alone, or with the receivers passing pieces on.
 * Whoever has the most to do for its speed decides.
 */
export function giveOut(n: number, file: number, server: number, up: number, down: number, peers: boolean): { limits: Limit[]; time: number } {
  const one = (who: string, bits: number, rate: number): Limit => ({ who, bits, rate, time: bits / rate })
  const limits = peers
    ? [one('server', file, server), one('client', file, down), one('all uploads', n * file, server + n * up)]
    : [one('server', n * file, server), one('client', file, down)]
  return { limits, time: Math.max(...limits.map((l) => l.time)) }
}

/** One question to a time server. `ahead`: how far its clock is ahead of ours; there and back: the ways; think: its own time. */
export function askTime(sent: number, ahead: number, there: number, back: number, think: number) {
  const t1 = sent
  const t2 = t1 + there + ahead
  const t3 = t2 + think
  const t4 = t1 + there + think + back
  return { t1, t2, t3, t4, delay: t4 - t1 - (t3 - t2), offset: (t2 - t1 + (t3 - t4)) / 2 }
}
