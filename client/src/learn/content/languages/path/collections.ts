import type { PlUnit } from '../curriculum'

/** The path, stage 5 (docs/languages/PLAN.md §3): its stops in order. */
const stage: PlUnit = {
  id: 'collections',
  order: 5,
  title: 'Collections',
  summary: 'Holding many values: lists, grids, strings, maps and sets, and walking through them.',
  topics: [
    {
      id: 'pl-arrays',
      title: 'Arrays and lists',
      blurb: 'Fixed arrays and growable lists (vector, ArrayList, list, slice, Vec), indexing, bounds and how they grow.',
    },
    {
      id: 'pl-grids',
      title: 'Grids and matrices',
      blurb: 'Rows and columns, how a grid sits in memory, and walking it by row or by column.',
    },
    {
      id: 'pl-strings',
      title: 'Working with strings',
      blurb: 'Searching, slicing, splitting and building strings efficiently in each language.',
    },
    {
      id: 'pl-maps-sets',
      title: 'Maps and sets',
      blurb: 'Hash maps and sets, ordered versions, counting and grouping, and what makes a good key.',
    },
    {
      id: 'pl-iteration',
      title: 'Iterating and transforming',
      blurb: 'Iterators, map, filter and reduce, comprehensions and streams.',
    },
  ],
}
export default stage
