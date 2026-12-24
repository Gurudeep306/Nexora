import type { PlUnit } from '../curriculum'

/** The Go track (docs/languages/PLAN.md §4): its chapters in order, for Go readers. */
const track: PlUnit = {
  id: 'track-go',
  order: 6,
  lang: 'go',
  title: 'More Go',
  summary: 'The library, types and what only Go has, after the shared path.',
  topics: [
    { id: 'pl-go-slices', group: 'Library', title: 'Slices', blurb: 'A view on an array: length, capacity, append and sharing.', langs: ['go'] },
    { id: 'pl-go-maps', group: 'Library', title: 'Maps', blurb: 'Lookup with ok, zero values and random order.', langs: ['go'] },
    { id: 'pl-go-text', group: 'Library', title: 'strings, strconv and fmt', blurb: 'Searching, converting and printing.', langs: ['go'] },
    { id: 'pl-go-sorting', group: 'Library', title: 'Sorting', blurb: 'The sort and slices packages.', langs: ['go'] },
    { id: 'pl-go-data', group: 'Library', title: 'io, time and JSON', blurb: 'Readers and writers, durations, and encoding structs.', langs: ['go'] },
    { id: 'pl-go-methods', group: 'Types and OOP', title: 'Methods', blurb: 'Functions on a type; value and pointer receivers.', langs: ['go'] },
    { id: 'pl-go-interfaces', group: 'Types and OOP', title: 'Interfaces', blurb: 'Satisfied without saying so.', langs: ['go'] },
    { id: 'pl-go-embedding', group: 'Types and OOP', title: 'Embedding', blurb: 'Building types from types, without inheritance.', langs: ['go'] },
    { id: 'pl-go-generics', group: 'Types and OOP', title: 'Generics', blurb: 'Type parameters and constraints.', langs: ['go'] },
    { id: 'pl-go-defer', group: 'Only in Go', title: 'defer, panic and recover', blurb: 'Work that runs on the way out.', langs: ['go'] },
    { id: 'pl-go-goroutines', group: 'Only in Go', title: 'Goroutines', blurb: 'Cheap threads the runtime schedules.', langs: ['go'] },
    { id: 'pl-go-channels', group: 'Only in Go', title: 'Channels', blurb: 'Values handed from one goroutine to another.', langs: ['go'] },
    { id: 'pl-go-sync', group: 'Only in Go', title: 'select, sync and context', blurb: 'Waiting on several things, locking, and stopping in time.', langs: ['go'] },
    { id: 'pl-go-gc', group: 'Only in Go', title: 'Escape analysis and garbage collection', blurb: 'What goes on the heap, and how it is freed.', langs: ['go'] },
  ],
}
export default track
