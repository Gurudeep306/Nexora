/*
  Try before signing up (phase P30; PRESENTATION.md §4, BLUEPRINT.md §6
  decision 7, default yes): the pages a visitor may use without an account.
  The hub, the labs (the live connection lab), the daily incident (to read;
  answering needs an account) and the first lessons, 00-00 and 00-01. A visitor's progress stays in their browser (the device store)
  and is joined to their account once, on sign-in (player/join.ts).

  The same list lets these addresses through the site's private mode on the
  server (src/authz/access.js reads ENGINEERING_GUEST_PATH, kept in step by
  tests/engineering-guest.test.js).
*/
export const GUEST_LESSONS = ['00-00', '00-01'] as const

/** The addresses a visitor may open without an account. */
export const ENGINEERING_GUEST_PATH = /^\/engineering(\/(labs|daily|00-0[01]-[a-z0-9-]+))?\/?$/

export const guestAllowed = (pathname: string): boolean => ENGINEERING_GUEST_PATH.test(pathname)
