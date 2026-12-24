import type { PlUnit } from '../curriculum'

/** The JavaScript track (docs/languages/PLAN.md §4): its chapters in order, for JavaScript readers. */
const track: PlUnit = {
  id: 'track-js',
  order: 5,
  lang: 'js',
  title: 'More JavaScript',
  summary: 'The library, types and what only JavaScript has, after the shared path.',
  topics: [
    { id: 'pl-js-arrays', group: 'Library', title: 'Array methods', blurb: 'map, filter, reduce, sort, slice, splice and which ones change the array.', langs: ['js'] },
    { id: 'pl-js-maps', group: 'Library', title: 'Map, Set and WeakMap', blurb: 'Keyed collections beyond plain objects.', langs: ['js'] },
    { id: 'pl-js-destructuring', group: 'Library', title: 'Spread, rest and destructuring', blurb: 'Taking values apart and putting them together.', langs: ['js'] },
    { id: 'pl-js-data', group: 'Library', title: 'JSON, dates and regular expressions', blurb: 'The data formats every page handles.', langs: ['js'] },
    { id: 'pl-js-objects', group: 'Types and OOP', title: 'Objects', blurb: 'Properties, methods, copying and comparing.', langs: ['js'] },
    { id: 'pl-js-this', group: 'Types and OOP', title: 'this', blurb: 'What it is in each kind of call.', langs: ['js'] },
    { id: 'pl-js-prototypes', group: 'Types and OOP', title: 'Prototypes', blurb: 'The chain a property lookup walks.', langs: ['js'] },
    { id: 'pl-js-classes', group: 'Types and OOP', title: 'Classes', blurb: 'class syntax over prototypes: extends, super, private fields.', langs: ['js'] },
    { id: 'pl-js-coercion', group: 'Only in JavaScript', title: '== and ===', blurb: 'What gets converted, and when.', langs: ['js'] },
    { id: 'pl-js-event-loop', group: 'Only in JavaScript', title: 'The event loop', blurb: 'One thread, two queues, and the order things run in.', langs: ['js'] },
    { id: 'pl-js-promises', group: 'Only in JavaScript', title: 'Promises, async and await', blurb: 'Work that finishes later, written in order.', langs: ['js'] },
    { id: 'pl-js-modules', group: 'Only in JavaScript', title: 'Modules', blurb: 'import, export and how files find each other.', langs: ['js'] },
  ],
}
export default track
