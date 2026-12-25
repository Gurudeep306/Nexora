import type { PlUnit } from '../curriculum'

/** The C track (docs/languages/PLAN.md §4): its chapters in order, for C readers. */
const track: PlUnit = {
  id: 'track-c',
  order: 1,
  lang: 'c',
  title: 'More C',
  summary: 'The library, types and what only C has, after the shared path.',
  topics: [
    { id: 'pl-c-text', group: 'Library', title: 'Text: string.h and ctype', blurb: 'Copying, comparing and searching C strings, and testing characters.', langs: ['c'] },
    { id: 'pl-c-files', group: 'Library', title: 'Files with stdio', blurb: 'fopen, fgets, fprintf, and checking every call.', langs: ['c'] },
    { id: 'pl-c-sort', group: 'Library', title: 'Sorting and searching', blurb: 'qsort, bsearch and the function pointers they take.', langs: ['c'] },
    { id: 'pl-c-numbers', group: 'Library', title: 'Maths, limits, time and random', blurb: 'The numeric headers: what each offers and where it ends.', langs: ['c'] },
    { id: 'pl-c-structs', group: 'Types and OOP', title: 'Struct layout and padding', blurb: 'How fields sit in memory, and why a struct can be bigger than its parts.', langs: ['c'] },
    { id: 'pl-c-unions', group: 'Types and OOP', title: 'Unions, enums and typedef', blurb: 'One place for several types, named constants, and new names for types.', langs: ['c'] },
    { id: 'pl-c-linked', group: 'Types and OOP', title: 'Records that point to records', blurb: 'Linked lists and trees built from structs and pointers.', langs: ['c'] },
    { id: 'pl-c-objects', group: 'Types and OOP', title: 'Object style in C', blurb: 'A struct, its functions, and hiding what is inside.', langs: ['c'] },
    { id: 'pl-pointers', group: 'Only in C', title: 'Pointers', blurb: 'Addresses, dereferencing, pointer arithmetic, null, and pointers to arrays and structs.', langs: ['c', 'cpp'] },
    { id: 'pl-dynamic-memory', group: 'Only in C', title: 'Dynamic memory in C and C++', blurb: 'malloc and free, new and delete, leaks, dangling pointers and double frees, and the tools that find them.', langs: ['c', 'cpp'] },
    { id: 'pl-c-build', group: 'Only in C', title: 'Preprocessor, headers and make', blurb: 'From many files to one program: include, define, object files and make.', langs: ['c'] },
    { id: 'pl-c-undefined', group: 'Only in C', title: 'Undefined behaviour', blurb: 'What the standard leaves open, what compilers do with it, and the tools that catch it.', langs: ['c'] },
  ],
}
export default track
