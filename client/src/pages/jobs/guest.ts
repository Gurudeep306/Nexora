/*
  Jobs for visitors without an account (owner, 2026-12-21: a link from the
  Telegram channel must open without signing in). The openings, each
  opening's page and the companies are open to everyone; saving to a
  tracker and reporting ask for an account when used. Tested by
  tests/jobs-guest.test.js.
*/

/** The Jobs addresses a visitor may open without an account. */
export const JOBS_GUEST_PATH = /^\/jobs(\/(psu|companies(\/[^/]+)?|\d[^/]*))?\/?$/

export const jobsGuestAllowed = (pathname: string): boolean => JOBS_GUEST_PATH.test(pathname)
