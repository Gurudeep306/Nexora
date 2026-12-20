/*
  Sign-up helpers, pure and free of imports so tests/signup-checks.test.js can load this file. The
  typo check follows the idea of Kicksend's mailcheck (MIT): a one- or two-letter
  slip from a common mail domain is offered as "Did you mean …?", never changed
  by itself.
*/
const MAIL_DOMAINS = ['gmail.com', 'yahoo.com', 'yahoo.in', 'outlook.com', 'hotmail.com', 'icloud.com', 'rediffmail.com', 'proton.me', 'live.com']
/** Real domains that sit one letter from a common one (ymail is Yahoo's): never "corrected". */
const REAL_DOMAINS = new Set(['ymail.com', 'mail.com', 'gmx.com', 'aol.com', 'msn.com', 'me.com', 'zoho.com', 'email.com', 'pm.me', 'live.in', 'outlook.in', 'hotmail.co.uk', 'yahoo.co.in', 'protonmail.com'])

/** Edit distance (Levenshtein) between two short strings. */
function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = cur
    }
  }
  return row[b.length]
}

/** "asha@gmial.com" → "asha@gmail.com"; null when the domain is fine or not close to a common one. */
export function emailTypo(email: string): string | null {
  const m = /^([^@\s]+)@([^@\s]+\.[^@\s]+)$/.exec(email.trim().toLowerCase())
  if (!m) return null
  const [, local, domain] = m
  if (MAIL_DOMAINS.includes(domain) || REAL_DOMAINS.has(domain)) return null
  let best: string | null = null
  let bestD = 3
  for (const d of MAIL_DOMAINS) {
    const k = distance(domain, d)
    if (k < bestD) {
      best = d
      bestD = k
    }
  }
  return best && bestD <= 2 ? `${local}@${best}` : null
}

/**
 * A rough strength for the meter under a new password: 0 (too short) to 4. Length counts most,
 * then mixing kinds of characters; a run like "aaaa" or "1234" costs a point. Only the server can
 * say whether a password has leaked, so the meter never says "safe".
 */
export function passwordScore(pw: string, min = 8): 0 | 1 | 2 | 3 | 4 {
  if (pw.length < min) return 0
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length
  let s = 1
  if (pw.length >= 12) s++
  if (pw.length >= 16) s++
  if (kinds >= 3) s++
  if (/(.)\1{2,}/.test(pw) || /(?:0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf)/i.test(pw)) s--
  return Math.max(1, Math.min(4, s)) as 1 | 2 | 3 | 4
}

export const SCORE_WORDS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'] as const
