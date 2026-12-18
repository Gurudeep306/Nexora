// hops(t): where the time of one page visit went, from the browser's own timing record.
// t: the visit's navigation timing (milliseconds from the start of the visit), as
// performance.getEntriesByType('navigation')[0] gives it.
// Return { dns, tcp, tls, wait, download }, each a whole number of milliseconds.
export function hops(t) {
  return { dns: 0, tcp: 0, tls: 0, wait: 0, download: 0 }
}
