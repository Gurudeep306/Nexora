/*
  The lab's visible tests: run in the browser while the learner works, for
  fast feedback. They never decide a pass (RISKS.md R46): the hidden tests on
  the server do. `call` runs the learner's code in jsrun.
*/
export type Call = (module: string, exportName: string, args: unknown[]) => Promise<unknown>

const same = (got: unknown, want: Record<string, number>) => JSON.stringify(got) === JSON.stringify(want)

export async function freshHttpsExample(call: Call): Promise<boolean> {
  const t = { fetchStart: 2, domainLookupStart: 2, domainLookupEnd: 30, connectStart: 30, secureConnectionStart: 61, connectEnd: 95, requestStart: 96, responseStart: 180, responseEnd: 210 }
  return same(await call('./timing.js', 'hops', [t]), { dns: 28, tcp: 31, tls: 34, wait: 84, download: 30 })
}

export async function reusedExample(call: Call): Promise<boolean> {
  const t = { fetchStart: 3, domainLookupStart: 3, domainLookupEnd: 3, connectStart: 3, secureConnectionStart: 3, connectEnd: 3, requestStart: 4, responseStart: 70, responseEnd: 75 }
  return same(await call('./timing.js', 'hops', [t]), { dns: 0, tcp: 0, tls: 0, wait: 66, download: 5 })
}
