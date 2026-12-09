/*
  The lab's visible tests: run in the browser while the learner works, for
  fast feedback. They never decide a pass (RISKS.md R46): the hidden tests on
  the server do. `call` runs the learner's code in jsrun.
*/
export type Call = (module: string, exportName: string, args: unknown[]) => Promise<unknown>

export async function freshExample(call: Call): Promise<boolean> {
  return (await call('./cache.js', 'isFresh', [{ 'cache-control': 'max-age=60' }, 10])) === true
}
