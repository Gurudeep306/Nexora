/* Small sums of the finale that no other rules file has. */

/** A frame on one link: time to send it, whole time, and the bits the link holds. Mbps and ms. */
export function nearEnd(bits: number, mbps: number, ms: number) {
  const tt = Number((bits / (mbps * 1000)).toFixed(3))
  return { tt, total: Number((tt + ms).toFixed(3)), held: mbps * 1000 * ms }
}
