import type { PlUnit } from '../curriculum'

/** The Java track (docs/languages/PLAN.md §4): its chapters in order, for Java readers. */
const track: PlUnit = {
  id: 'track-java',
  order: 3,
  lang: 'java',
  title: 'More Java',
  summary: 'The library, types and what only Java has, after the shared path.',
  topics: [
    { id: 'pl-java-collections', group: 'Library', title: 'The collections family tree', blurb: 'Collection, List, Set, Queue and Map, and which class to pick.', langs: ['java'] },
    { id: 'pl-java-lists', group: 'Library', title: 'ArrayList and LinkedList', blurb: 'Two lists with the same methods and different costs.', langs: ['java'] },
    { id: 'pl-java-maps', group: 'Library', title: 'Maps and sets', blurb: 'HashMap, TreeMap and their sets; equals and hashCode.', langs: ['java'] },
    { id: 'pl-java-queues', group: 'Library', title: 'ArrayDeque and PriorityQueue', blurb: 'Stacks, queues and always taking the smallest.', langs: ['java'] },
    { id: 'pl-java-sorting', group: 'Library', title: 'Comparable and Comparator', blurb: 'A natural order, and any other order.', langs: ['java'] },
    { id: 'pl-java-streams', group: 'Library', title: 'Streams and Optional', blurb: 'Pipelines over collections, and values that may be missing.', langs: ['java'] },
    { id: 'pl-java-text', group: 'Library', title: 'Building and matching text', blurb: 'StringBuilder, formatting and regular expressions.', langs: ['java'] },
    { id: 'pl-java-classes', group: 'Types and OOP', title: 'Classes and objects', blurb: 'Fields, constructors, methods, this and static.', langs: ['java'] },
    { id: 'pl-java-inheritance', group: 'Types and OOP', title: 'Inheritance', blurb: 'extends, super, overriding and dynamic dispatch.', langs: ['java'] },
    { id: 'pl-java-interfaces', group: 'Types and OOP', title: 'Interfaces and abstract classes', blurb: 'Promises a class makes, and sharing part of an answer.', langs: ['java'] },
    { id: 'pl-java-records', group: 'Types and OOP', title: 'Records, enums and sealed types', blurb: 'Data classes in a line, fixed choices, and closed families.', langs: ['java'] },
    { id: 'pl-java-generics', group: 'Types and OOP', title: 'Generics', blurb: 'Type parameters, bounds, wildcards and erasure.', langs: ['java'] },
    { id: 'pl-java-jvm', group: 'Only in Java', title: 'The JVM and garbage collection', blurb: 'Bytecode, the JIT compiler, and how unused objects are found.', langs: ['java'] },
    { id: 'pl-java-exceptions', group: 'Only in Java', title: 'Checked and unchecked exceptions', blurb: 'What the compiler makes you handle, and why.', langs: ['java'] },
    { id: 'pl-java-threads', group: 'Only in Java', title: 'Threads and virtual threads', blurb: 'Executors, locks, races and a million cheap threads.', langs: ['java'] },
  ],
}
export default track
