import type { PlUnit } from '../curriculum'

/** The C++ track (docs/languages/PLAN.md §4): its chapters in order, for C++ readers. */
const track: PlUnit = {
  id: 'track-cpp',
  order: 2,
  lang: 'cpp',
  title: 'More C++',
  summary: 'The library, types and what only C++ has, after the shared path.',
  topics: [
    { id: 'pl-cpp-stl', group: 'Library', title: 'The STL in one picture', blurb: 'Containers, iterators and algorithms, and how the three fit together.', langs: ['cpp'] },
    { id: 'pl-cpp-sequences', group: 'Library', title: 'vector, deque, list and array', blurb: 'The sequence containers and what each operation costs.', langs: ['cpp'] },
    { id: 'pl-cpp-maps', group: 'Library', title: 'map, set and the unordered ones', blurb: 'Ordered trees and hash tables, side by side.', langs: ['cpp'] },
    { id: 'pl-cpp-adapters', group: 'Library', title: 'stack, queue and priority_queue', blurb: 'Three containers built on others.', langs: ['cpp'] },
    { id: 'pl-cpp-algorithms', group: 'Library', title: 'Algorithms', blurb: 'sort, binary search, erase and remove, and writing the comparison.', langs: ['cpp'] },
    { id: 'pl-cpp-utilities', group: 'Library', title: 'pair, tuple, optional and ranges', blurb: 'The small tools modern C++ code leans on.', langs: ['cpp'] },
    { id: 'pl-cpp-classes', group: 'Types and OOP', title: 'Classes and objects', blurb: 'Members, constructors, access and const.', langs: ['cpp'] },
    { id: 'pl-cpp-lifecycle', group: 'Types and OOP', title: 'Construct, copy, move, destroy', blurb: 'What runs when an object is made, passed, returned and dropped.', langs: ['cpp'] },
    { id: 'pl-cpp-operators', group: 'Types and OOP', title: 'Operator overloading', blurb: 'Giving your types +, ==, << and [].', langs: ['cpp'] },
    { id: 'pl-cpp-inheritance', group: 'Types and OOP', title: 'Inheritance', blurb: 'Base and derived classes, and slicing.', langs: ['cpp'] },
    { id: 'pl-cpp-virtual', group: 'Types and OOP', title: 'Virtual calls and the vtable', blurb: 'How a call finds the right function while the program runs.', langs: ['cpp'] },
    { id: 'pl-cpp-raii', group: 'Only in C++', title: 'RAII and smart pointers', blurb: 'Objects that clean up after themselves: unique_ptr, shared_ptr and the rule of zero.', langs: ['cpp'] },
    { id: 'pl-cpp-templates', group: 'Only in C++', title: 'Templates', blurb: 'Code the compiler writes for each type.', langs: ['cpp'] },
    { id: 'pl-cpp-threads', group: 'Only in C++', title: 'Threads', blurb: 'std::thread, mutexes, atomics and data races.', langs: ['cpp'] },
  ],
}
export default track
