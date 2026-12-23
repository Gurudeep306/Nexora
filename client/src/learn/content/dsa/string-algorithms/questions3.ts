import type { Question } from '../../../questions/types'

const T = 'string-algorithms'

/** Quiz questions for suffix arrays (with LCP) and Aho–Corasick. */
export const questions3: Question[] = [
  // ── Suffix array and LCP
  {
    id: 'sal-q-sa-pair', topic: T, page: 'suffix-array', kind: 'mcq', difficulty: 'medium',
    title: 'Which pair?',
    prompt: 'In "banana", round 0 ranks first letters a = 0, b = 1, n = 2. Suffix 1 is "anana". Which pair (its rank, rank of suffix 2) does it get in round 1?',
    options: ['(0, 2)', '(0, 1)', '(2, 0)', '(1, 2)'],
    answer: 0,
    explain: 'Suffix 1 starts with a (rank 0) and the suffix after it, "nana", starts with n (rank 2): (0, 2). Together the two ranks describe its first 2 letters, "an". (2, 0) would describe "na", which is suffix 2.',
  },
  {
    id: 'sal-q-sa-abab', topic: T, page: 'suffix-array', kind: 'array', difficulty: 'easy',
    title: 'Sort the suffixes',
    prompt: 'Write the suffix array of "abab": the start positions of its suffixes in sorted order, separated by commas.',
    answer: [2, 0, 3, 1],
    explain: 'The suffixes are abab (0), bab (1), ab (2), b (3). Sorted: ab, abab, b, bab, so the starts are 2, 0, 3, 1. "ab" comes before "abab" because a prefix sorts first.',
  },
  {
    id: 'sal-q-lcp-abab', topic: T, page: 'suffix-array', kind: 'array', difficulty: 'medium',
    title: 'Neighbours’ common prefixes',
    prompt: 'The sorted suffixes of "abab" are ab, abab, b, bab. Write the LCP of each adjacent pair (3 numbers).',
    answer: [2, 0, 1],
    explain: 'ab / abab share "ab" (2); abab / b share nothing (0); b / bab share "b" (1). Sorted order puts similar suffixes next to each other, so these 3 numbers hold every repeat.',
  },
  {
    id: 'sal-q-kasai-next', topic: T, page: 'suffix-array', kind: 'numeric', difficulty: 'medium',
    title: 'Start at 2',
    prompt: 'Kasai knows "nana" shares at least 2 letters with its neighbour above, "na". What is their LCP?',
    answer: 2,
    explain: '"na" has only 2 letters, so the common prefix cannot grow past 2. Kasai started at 2 for free (h − 1 from the previous step) and its first comparison runs off the end of "na".',
  },
  {
    id: 'sal-q-kasai-why', topic: T, page: 'suffix-array', kind: 'mcq', difficulty: 'hard',
    title: 'Why Kasai is linear',
    prompt: 'Kasai visits suffixes in text order 0, 1, 2, … Why is its total work O(n)?',
    options: [
      'Going from suffix i to i + 1 lowers h by at most 1, and h never exceeds n, so it rises at most about 2n times overall',
      'Because every LCP value is at most 1',
      'Because it visits the suffixes in sorted order',
      'Because it uses hashing',
    ],
    answer: 0,
    explain: 'Removing the first letter of suffix i (and of its neighbour) keeps at least h − 1 letters in common. So h falls by at most 1 per step (n in total) and can rise at most n + n times. Visiting in sorted order would lose that property.',
  },
  {
    id: 'sal-q-distinct', topic: T, page: 'suffix-array', kind: 'numeric', difficulty: 'medium',
    title: 'Different substrings',
    prompt: '"banana" has n(n+1)/2 = 21 substrings by position and its LCP values add up to 6. How many different substrings does it have?',
    answer: 15,
    explain: 'Each suffix brings its own prefixes, but the first LCP of them already appeared in the suffix above it. So the count is 21 − 6 = 15. Using the sum of all suffix lengths alone counts repeats like "ana" twice.',
  },
  {
    id: 'sal-q-sa-rounds', topic: T, page: 'suffix-array', kind: 'numeric', difficulty: 'easy',
    title: 'How many rounds?',
    prompt: 'Prefix doubling compares 1, 2, 4, 8 … letters. For n = 1000, after at most how many doubling rounds are all ranks different?',
    answer: 10,
    explain: 'After k rounds suffixes are ordered by 2ᵏ letters; once 2ᵏ ≥ n every suffix is distinguished. 2¹⁰ = 1024 ≥ 1000, so at most 10 rounds. It often stops earlier, as soon as all ranks differ.',
  },
  {
    id: 'sal-q-sa-uses', topic: T, page: 'suffix-array', kind: 'match', difficulty: 'hard',
    title: 'One array, many answers',
    prompt: 'Match each problem with how the suffix array and LCP answer it.',
    left: ['Longest repeated substring', 'Number of different substrings', 'Longest common substring of A and B', 'Does P occur in s?'],
    right: ['Largest LCP value', 'n(n+1)/2 − sum of LCP', 'Largest LCP between neighbours from different strings in A#B', 'Binary search for P among sorted suffixes'],
    explain: 'Every repeat is a common prefix of two suffixes, and the longest ones sit next to each other in sorted order. Joining A#B and looking only at neighbours from different sides gives common pieces; the sorted order also allows binary search in O(m log n).',
  },

  // ── Aho–Corasick
  {
    id: 'sal-q-aho-she-link', topic: T, page: 'aho-corasick', kind: 'mcq', difficulty: 'medium',
    title: 'Where does “she” fall back to?',
    prompt: 'Patterns: he, she, his, hers. The failure link of node "she" is the node of its longest proper suffix that is in the trie. Which node?',
    options: ['"he"', '"e"', 'The root', '"sh"'],
    answer: 0,
    explain: 'The proper suffixes of "she" are "he" and "e". "he" is a path in the trie, so fail("she") = "he". "e" is not in the trie (no pattern starts with e), and "sh" is a prefix, not a suffix.',
  },
  {
    id: 'sal-q-aho-match-he', topic: T, page: 'aho-corasick', kind: 'mcq', difficulty: 'medium',
    title: 'One state, two matches',
    prompt: 'Reading "ushe…", the automaton is in state "she" and reports "she". Which other pattern ends here too?',
    options: ['"he", reached through the failure link', 'None', '"hers"', '"his"'],
    answer: 0,
    explain: '"he" is a suffix of "she", so it ends at the same text position. The failure link (or the merged output list) reports it. "hers" ends two letters later; missing "he" here is the classic Aho–Corasick bug.',
  },
  {
    id: 'sal-q-trie-nodes', topic: T, page: 'aho-corasick', kind: 'numeric', difficulty: 'easy',
    title: 'Count the trie',
    prompt: 'How many nodes, including the root, does the trie of he, she, his, hers have?',
    answer: 10,
    explain: 'root, h, he, her, hers, hi, his, s, sh, she: 10. Shared prefixes share nodes: "he" and "hers" use the same first two, so the total is less than the 12 letters plus the root.',
  },
  {
    id: 'sal-q-aho-order', topic: T, page: 'aho-corasick', kind: 'order', difficulty: 'medium',
    title: 'Build, then search',
    prompt: 'Put the steps of Aho–Corasick in order.',
    items: [
      'Insert every pattern into a trie',
      'Visit the trie level by level (BFS) and set each node’s failure link',
      'Add each failure target’s matches to the node’s own matches',
      'Read the text once, following edges and failure links, and report matches',
    ],
    explain: 'Failure links need the trie; BFS order guarantees the shorter suffix’s link is ready first; outputs are merged as links are made; then a single pass reads the text.',
  },
  {
    id: 'sal-q-aho-bfs', topic: T, page: 'aho-corasick', kind: 'mcq', difficulty: 'hard',
    title: 'Why breadth first?',
    prompt: 'Why are failure links computed in BFS order rather than DFS order?',
    options: [
      'A node’s failure target is shallower, so BFS has already finished it',
      'BFS uses less memory',
      'DFS would visit some nodes twice',
      'The order does not matter',
    ],
    answer: 0,
    explain: 'fail(v) is a proper suffix, so it is strictly shallower than v, and computing fail(v) uses fail(parent) and links of shallower nodes. BFS finishes every shallower node first; DFS may reach v before the node its link points to.',
  },
  {
    id: 'sal-q-aho-count', topic: T, page: 'aho-corasick', kind: 'numeric', difficulty: 'medium',
    title: 'Matches in “ushers”',
    prompt: 'Patterns he, she, his, hers. How many matches does Aho–Corasick report in the text "ushers"?',
    answer: 3,
    explain: '"she" at 1, "he" at 2 and "hers" at 2: 3 matches in one pass. A search that stops at the first pattern found per position would report only 2.',
  },
  {
    id: 'sal-q-aho-fail-hers', topic: T, page: 'aho-corasick', kind: 'text', difficulty: 'medium',
    title: 'Fail of “hers”',
    prompt: 'Patterns he, she, his, hers. Which trie node is the failure link of "hers"? (Type the string the node spells.)',
    accept: ['s', '"s"'],
    explain: 'Proper suffixes of "hers": "ers", "rs", "s". Only "s" is a path in the trie (the start of "she"), so fail("hers") = "s". After reading "hers", the text could still be starting "she".',
  },
  {
    id: 'sal-q-aho-cost', topic: T, page: 'aho-corasick', kind: 'mcq', difficulty: 'medium',
    title: 'Cost of the search',
    prompt: 'k patterns of total length m, a text of length n, and z matches reported. What does Aho–Corasick cost (alphabet fixed)?',
    options: ['O(m + n + z)', 'O(k·n)', 'O(m·n)', 'O(n log m)'],
    answer: 0,
    explain: 'Building the trie and links is O(m) (times the alphabet size for a full table); the text is read once, O(n); each reported match costs O(1). Running KMP once per pattern would be O(k·n + m).',
  },
]
