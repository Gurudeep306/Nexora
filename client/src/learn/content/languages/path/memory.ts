import type { PlUnit } from '../curriculum'

/** The path, stage 6 (docs/languages/PLAN.md §3): its stops in order. */
const stage: PlUnit = {
  id: 'memory',
  order: 6,
  title: 'Memory and records',
  summary: 'Where values live, and grouping several values into one.',
  topics: [
    {
      id: 'pl-memory',
      title: 'Stack and heap',
      blurb: 'What lives on the stack and what on the heap, allocation, and how each language frees memory.',
    },
    {
      id: 'pl-structs',
      title: 'Records and enums',
      blurb: 'Grouping fields into one value, copying or sharing it, and naming a fixed set of choices.',
    },
  ],
}
export default stage
