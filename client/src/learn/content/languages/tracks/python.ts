import type { PlUnit } from '../curriculum'

/** The Python track (docs/languages/PLAN.md §4): its chapters in order, for Python readers. */
const track: PlUnit = {
  id: 'track-python',
  order: 4,
  lang: 'python',
  title: 'More Python',
  summary: 'The library, types and what only Python has, after the shared path.',
  topics: [
    { id: 'pl-py-collections', group: 'Library', title: 'deque, Counter and defaultdict', blurb: "The collections module's three workhorses.", langs: ['python'] },
    { id: 'pl-py-heapq', group: 'Library', title: 'heapq and bisect', blurb: 'A heap and binary search on plain lists.', langs: ['python'] },
    { id: 'pl-py-itertools', group: 'Library', title: 'itertools and functools', blurb: 'Lazy building blocks, caching and partial functions.', langs: ['python'] },
    { id: 'pl-py-text', group: 'Library', title: 'Text, patterns and dates', blurb: 're, formatting and datetime.', langs: ['python'] },
    { id: 'pl-py-files', group: 'Library', title: 'Files, JSON and CSV', blurb: 'pathlib, json and csv.', langs: ['python'] },
    { id: 'pl-py-classes', group: 'Types and OOP', title: 'Classes and objects', blurb: '__init__, self, attributes on the class and on the object.', langs: ['python'] },
    { id: 'pl-py-dunder', group: 'Types and OOP', title: 'Special methods', blurb: 'How len(x), x + y and for work on your own types.', langs: ['python'] },
    { id: 'pl-py-inheritance', group: 'Types and OOP', title: 'Inheritance, super and the MRO', blurb: 'The order Python searches classes in, walked step by step.', langs: ['python'] },
    { id: 'pl-py-dataclasses', group: 'Types and OOP', title: 'Properties and dataclasses', blurb: 'Less writing for classes that hold data.', langs: ['python'] },
    { id: 'pl-py-protocols', group: 'Types and OOP', title: 'ABCs and protocols', blurb: 'Saying what an object must be able to do.', langs: ['python'] },
    { id: 'pl-py-generators', group: 'Only in Python', title: 'Generators', blurb: 'Functions that pause: yield, and values made on demand.', langs: ['python'] },
    { id: 'pl-py-decorators', group: 'Only in Python', title: 'Decorators', blurb: 'Wrapping a function in another one.', langs: ['python'] },
    { id: 'pl-py-with', group: 'Only in Python', title: 'Context managers', blurb: 'with, and writing your own.', langs: ['python'] },
    { id: 'pl-py-objects', group: 'Only in Python', title: 'The object model', blurb: 'Everything is an object: names, identity, reference counts and garbage collection.', langs: ['python'] },
    { id: 'pl-py-typing', group: 'Only in Python', title: 'Type hints', blurb: 'Writing types and checking them before the program runs.', langs: ['python'] },
    { id: 'pl-py-async', group: 'Only in Python', title: 'asyncio, threads and the GIL', blurb: 'Three ways to do things at once, and when each helps.', langs: ['python'] },
  ],
}
export default track
