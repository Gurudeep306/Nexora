import type { PlLang } from './langs'

/*
 * The Programming Languages course, unit by unit (docs/languages/CURRICULUM.md
 * explains each choice). Topic ids start with pl-; a topic for some languages
 * only lists them in `langs`.
 */
export interface PlTopicInfo {
  id: string
  title: string
  blurb: string
  langs?: PlLang[]
}
export interface PlUnit {
  id: string
  title: string
  summary: string
  topics: PlTopicInfo[]
}

export const PL_CURRICULUM: PlUnit[] = [
  {
    id: 'basics',
    title: 'Getting started',
    summary: 'Your first programs: how code becomes something a computer runs, and the values a program works with.',
    topics: [
      {
        id: 'pl-first-program',
        title: 'Your first program',
        blurb: 'How source code runs (compiled, interpreted, a virtual machine), main, printing, comments, statements and the errors you will see first.',
      },
      {
        id: 'pl-variables',
        title: 'Variables, values and types',
        blurb: 'A variable is a named box in memory: declaring, assigning and reassigning, static and dynamic typing, type inference, constants and naming rules.',
      },
      {
        id: 'pl-numbers',
        title: 'Numbers and arithmetic',
        blurb: 'Integer sizes and overflow, floating point and its rounding, integer division and % with negatives, precedence and conversions between number types.',
      },
      {
        id: 'pl-text',
        title: 'Characters and strings',
        blurb: 'Characters and their codes, Unicode and UTF-8, string literals and escapes, joining and formatting, and why strings are immutable in most languages.',
      },
      {
        id: 'pl-input-output',
        title: 'Reading input and printing output',
        blurb: 'Reading lines and numbers from standard input, formatted printing, and fast input for programs judged online.',
      },
    ],
  },
  {
    id: 'control',
    title: 'Making decisions and repeating',
    summary: 'Conditions, branches and loops: the shapes every algorithm is built from.',
    topics: [
      {
        id: 'pl-conditions',
        title: 'Booleans and conditions',
        blurb: 'true and false, comparison and logical operators, short-circuiting, truthiness and the bugs it hides.',
      },
      {
        id: 'pl-if',
        title: 'if, else and switch',
        blurb: 'Branching with if and else, chains, switch and match, and the ternary operator.',
      },
      {
        id: 'pl-loops',
        title: 'Loops',
        blurb: 'while, do-while, counted for loops, for-each over a collection, break and continue, and loop invariants.',
      },
    ],
  },
  {
    id: 'functions',
    title: 'Functions',
    summary: 'Naming a piece of work, calling it and getting an answer back; what the call stack does.',
    topics: [
      {
        id: 'pl-functions',
        title: 'Defining and calling functions',
        blurb: 'Parameters and arguments, return values, the call stack frame by frame, overloading and default arguments.',
      },
      {
        id: 'pl-scope',
        title: 'Scope and lifetime',
        blurb: 'Blocks, local and global names, shadowing, and how long a variable lives.',
      },
      {
        id: 'pl-passing',
        title: 'Passing values and references',
        blurb: 'Pass by value, by reference and by sharing: what each language copies when you call a function.',
      },
      {
        id: 'pl-recursion',
        title: 'Recursion',
        blurb: 'A function that calls itself, the base case, the stack drawn frame by frame, and when recursion overflows.',
      },
      {
        id: 'pl-closures',
        title: 'Lambdas and closures',
        blurb: 'Functions as values, anonymous functions, captured variables and higher-order functions.',
      },
    ],
  },
  {
    id: 'collections',
    title: 'Collections',
    summary: 'Holding many values: arrays, lists, maps and sets, and walking through them.',
    topics: [
      {
        id: 'pl-arrays',
        title: 'Arrays and lists',
        blurb: 'Fixed arrays and growable lists (vector, ArrayList, list, slice, Vec), indexing, bounds and how they grow.',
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
  },
  {
    id: 'memory',
    title: 'Memory',
    summary: 'Where values live, who owns them and when they are freed.',
    topics: [
      {
        id: 'pl-memory',
        title: 'Stack and heap',
        blurb: 'What lives on the stack and what on the heap, allocation, and how each language frees memory.',
      },
      {
        id: 'pl-pointers',
        title: 'Pointers',
        blurb: 'Addresses, dereferencing, pointer arithmetic, null, and pointers to arrays and structs.',
        langs: ['c', 'cpp'],
      },
      {
        id: 'pl-dynamic-memory',
        title: 'Dynamic memory in C and C++',
        blurb: 'malloc and free, new and delete, leaks, dangling pointers and double frees, and the tools that find them.',
        langs: ['c', 'cpp'],
      },
      {
        id: 'pl-raii',
        title: 'RAII and smart pointers',
        blurb: 'Constructors and destructors that manage resources, unique_ptr, shared_ptr and the rule of zero.',
        langs: ['cpp'],
      },
      {
        id: 'pl-ownership',
        title: 'Ownership and borrowing',
        blurb: "Rust's ownership rules, moves, borrowing with & and &mut, and the borrow checker's messages.",
        langs: ['rust'],
      },
      {
        id: 'pl-lifetimes',
        title: 'Lifetimes',
        blurb: 'Why Rust needs lifetimes, how to read and write them, and elision.',
        langs: ['rust'],
      },
      {
        id: 'pl-gc',
        title: 'Garbage collection',
        blurb: 'How Java, Python, JavaScript and Go find and free unused objects, and what it costs.',
        langs: ['java', 'python', 'js', 'go'],
      },
    ],
  },
  {
    id: 'types',
    title: 'Building your own types',
    summary: 'Grouping data, giving it behaviour, and the object-oriented ideas behind it.',
    topics: [
      {
        id: 'pl-structs',
        title: 'Structs and records',
        blurb: 'Grouping fields into one value: struct, record, dataclass and object literals.',
      },
      {
        id: 'pl-classes',
        title: 'Classes and objects',
        blurb: 'Classes, constructors, methods, this and self, and encapsulation.',
        langs: ['cpp', 'java', 'python', 'js'],
      },
      {
        id: 'pl-oop-python',
        title: "Python's object model",
        blurb: 'Everything is an object, dunder methods, properties, inheritance and the MRO.',
        langs: ['python'],
      },
      {
        id: 'pl-oop-java',
        title: 'Classes and interfaces in Java',
        blurb: 'Inheritance, abstract classes, interfaces, records and sealed types.',
        langs: ['java'],
      },
      {
        id: 'pl-oop-cpp',
        title: 'Classes in C++',
        blurb: 'Constructors and destructors, copy and move, virtual functions and the vtable.',
        langs: ['cpp'],
      },
      {
        id: 'pl-oop-js',
        title: 'Prototypes and classes in JavaScript',
        blurb: 'The prototype chain, class syntax over it, and this.',
        langs: ['js'],
      },
      {
        id: 'pl-go-types',
        title: 'Methods and interfaces in Go',
        blurb: 'Methods on types, embedding, and interfaces satisfied without saying so.',
        langs: ['go'],
      },
      {
        id: 'pl-rust-traits',
        title: 'Structs, enums and traits in Rust',
        blurb: 'impl blocks, traits, enums with data and pattern matching.',
        langs: ['rust'],
      },
      {
        id: 'pl-generics',
        title: 'Generics',
        blurb: 'Writing code once for many types: templates, generics and type parameters.',
        langs: ['cpp', 'java', 'go', 'rust'],
      },
    ],
  },
  {
    id: 'errors',
    title: 'Errors',
    summary: 'What goes wrong and how a program says so.',
    topics: [
      {
        id: 'pl-errors',
        title: 'Exceptions and error values',
        blurb: 'try and catch, error returns, Result and Option, and when to use each.',
      },
      {
        id: 'pl-resources',
        title: 'Cleaning up resources',
        blurb: 'Closing files and connections: finally, with, try-with-resources, defer and Drop.',
      },
    ],
  },
  {
    id: 'programs',
    title: 'Bigger programs',
    summary: 'Splitting code across files, building it and testing it.',
    topics: [
      {
        id: 'pl-modules',
        title: 'Modules and packages',
        blurb: 'Headers, packages, imports and modules, and how a project is laid out.',
      },
      {
        id: 'pl-testing',
        title: 'Testing your code',
        blurb: "Unit tests in each language's standard tool, assertions and test-driven habits.",
      },
    ],
  },
  {
    id: 'concurrency',
    title: 'Doing many things at once',
    summary: 'Threads, tasks and the event loop.',
    topics: [
      {
        id: 'pl-threads',
        title: 'Threads and shared data',
        blurb: 'Starting threads, races, locks and atomics.',
        langs: ['c', 'cpp', 'java', 'python', 'rust'],
      },
      {
        id: 'pl-goroutines',
        title: 'Goroutines and channels',
        blurb: 'go, channels, select and the sync package.',
        langs: ['go'],
      },
      {
        id: 'pl-event-loop',
        title: 'The event loop and async',
        blurb: 'How JavaScript runs one thing at a time, callbacks, promises and async/await.',
        langs: ['js'],
      },
      {
        id: 'pl-async',
        title: 'Async and await elsewhere',
        blurb: 'asyncio in Python, CompletableFuture in Java, async Rust.',
        langs: ['python', 'java', 'rust'],
      },
    ],
  },
]
