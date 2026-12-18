/*
  What each subject is for, where two subjects cover similar ground (the owner,
  2026-12-18: "I see two courses of DSA, I don't know why; structure them so the
  confusion won't happen"). Pairs found by comparing lesson titles across the
  course tree: DSA, Algorithms and Programming & Data Structures (C) share 9
  lessons; the rest share a few. Each line says what the subject does that the
  others don't, and `see` points to the neighbour and why someone would go there.
  Shown on the Courses cards; every claim must stay true to the subject's chapters.
*/
export interface SubjectRole {
  line: string
  see?: { id: string; name: string; why: string }[]
}

export const SUBJECT_ROLES: Record<string, SubjectRole> = {
  dsa: {
    line: 'The full course: every structure and algorithm, animated, with problems judged in five languages.',
    see: [
      { id: 'algo', name: 'Algorithms', why: 'for proofs and analysis' },
      { id: 'c', name: 'Programming & Data Structures (C)', why: 'for C and pointers' },
    ],
  },
  algo: {
    line: 'The theory side: analysis, recurrences, design paradigms and complexity, with proofs and GATE questions.',
    see: [{ id: 'dsa', name: 'Data Structures & Algorithms', why: 'to write the code' }],
  },
  c: {
    line: 'Programming in C: pointers, recursion and the data structures written in C, with GATE questions.',
    see: [{ id: 'dsa', name: 'Data Structures & Algorithms', why: 'for the structures in depth' }],
  },
  prob: {
    line: 'Probability first: events, conditioning, random variables and distributions, then the statistics GATE asks.',
    see: [{ id: 'statistics', name: 'Statistics', why: 'for testing and regression in depth' }],
  },
  statistics: {
    line: 'Statistics in depth: describing data, sampling, hypothesis testing and regression.',
    see: [{ id: 'prob', name: 'Probability & Statistics', why: 'for the probability underneath' }],
  },
  dm: {
    line: 'Logic, sets, counting, recurrences and a first look at graphs.',
    see: [{ id: 'graph-theory', name: 'Graph Theory', why: 'for graphs in depth' }],
  },
  'graph-theory': {
    line: 'Graphs in depth: connectivity, matchings, flows, colouring and planarity.',
    see: [{ id: 'dm', name: 'Discrete Mathematics', why: 'for the basics first' }],
  },
  dbms: {
    line: 'How databases work: data models, design theory, transactions and indexing.',
    see: [{ id: 'sql', name: 'SQL', why: 'to write queries day to day' }],
  },
  sql: {
    line: 'Writing SQL itself: querying, joins, changing data, design and performance.',
    see: [{ id: 'dbms', name: 'Databases', why: 'for how a database works inside' }],
  },
  toc: {
    line: 'Automata, grammars, Turing machines and what can be decided.',
    see: [{ id: 'complexity', name: 'Complexity Theory', why: 'for P, NP and beyond' }],
  },
  complexity: {
    line: 'P and NP, space, randomness and approximation: what can be computed efficiently.',
    see: [{ id: 'toc', name: 'Theory of Computation', why: 'for automata and decidability first' }],
  },
}
