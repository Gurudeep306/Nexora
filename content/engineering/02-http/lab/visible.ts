/*
  The lab's visible tests: run in the browser while the learner works, for
  fast feedback. They never decide a pass (RISKS.md R46): the hidden tests on
  the server do. `call` runs the learner's code in jsrun.
*/
export type Call = (module: string, exportName: string, args: unknown[]) => Promise<unknown>

export async function maxAgeExample(call: Call): Promise<boolean> {
  return (await call('./cache.js', 'isFresh', [{ 'cache-control': 'max-age=60' }, 10])) === true
}

export async function expiresExample(call: Call): Promise<boolean> {
  const headers = { date: 'Thu, 01 Jan 2026 00:00:00 GMT', expires: 'Thu, 01 Jan 2026 00:02:00 GMT' }
  return (await call('./cache.js', 'isFresh', [headers, 30])) === true
}
