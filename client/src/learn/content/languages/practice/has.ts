/** Which stops have a practice set. On its own, so the reader does not carry the list of every file (load.ts). */
const SETS = import.meta.glob('./*/index.ts')
export const hasPractice = (topic: string) => `./${topic}/index.ts` in SETS
