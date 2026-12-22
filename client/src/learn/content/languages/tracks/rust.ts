import type { PlUnit } from '../curriculum'

/** The Rust track (docs/languages/PLAN.md §4): its chapters in order, for Rust readers. */
const track: PlUnit = {
  id: 'track-rust',
  order: 7,
  lang: 'rust',
  title: 'More Rust',
  summary: 'The library, types and what only Rust has, after the shared path.',
  topics: [
    { id: 'pl-rust-vec', group: 'Library', title: 'Vec and slices', blurb: 'A growable list and a borrowed view of it.', langs: ['rust'] },
    { id: 'pl-rust-strings', group: 'Library', title: 'String and &str', blurb: 'Owned and borrowed text.', langs: ['rust'] },
    { id: 'pl-rust-maps', group: 'Library', title: 'HashMap and BTreeMap', blurb: 'Counting and grouping with the entry API.', langs: ['rust'] },
    { id: 'pl-rust-iterators', group: 'Library', title: 'Iterators', blurb: 'Lazy chains that cost nothing extra.', langs: ['rust'] },
    { id: 'pl-rust-results', group: 'Library', title: 'Option, Result and ?', blurb: 'Missing values and errors as ordinary values.', langs: ['rust'] },
    { id: 'pl-rust-structs', group: 'Types and OOP', title: 'Structs and impl', blurb: 'Fields, methods and associated functions.', langs: ['rust'] },
    { id: 'pl-rust-enums', group: 'Types and OOP', title: 'Enums and match', blurb: 'Variants that carry data, and handling every case.', langs: ['rust'] },
    { id: 'pl-rust-traits', group: 'Types and OOP', title: 'Traits', blurb: 'Shared behaviour, default methods and derive.', langs: ['c', 'cpp'] },
    { id: 'pl-rust-generics', group: 'Types and OOP', title: 'Generics', blurb: 'One function for many types, with trait bounds.', langs: ['rust'] },
    { id: 'pl-rust-dyn', group: 'Types and OOP', title: 'Trait objects', blurb: 'Choosing the method while the program runs.', langs: ['rust'] },
    { id: 'pl-rust-ownership', group: 'Only in Rust', title: 'Ownership', blurb: 'One owner per value, moves, and drop.', langs: ['rust'] },
    { id: 'pl-rust-borrowing', group: 'Only in Rust', title: 'Borrowing', blurb: "Many readers or one writer, and the borrow checker's messages.", langs: ['rust'] },
    { id: 'pl-rust-lifetimes', group: 'Only in Rust', title: 'Lifetimes', blurb: 'How long a reference may live, and when to write it down.', langs: ['rust'] },
    { id: 'pl-rust-smart-pointers', group: 'Only in Rust', title: 'Box, Rc and RefCell', blurb: 'Heap values, shared ownership, and changing what is shared.', langs: ['rust'] },
    { id: 'pl-rust-threads', group: 'Only in Rust', title: 'Threads', blurb: 'Send, Sync, channels, Arc and Mutex.', langs: ['rust'] },
  ],
}
export default track
