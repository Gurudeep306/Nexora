import { codeQ } from '../../assemble'

const T = 'string-algorithms'

/** Judged coding problems, one per problem in scripts/learn/problems/string-algorithms.py. */
export const codeQuestions = [
  codeQ(T, 'sal-c-find-all', 'kmp', 'Find every occurrence', 'easy', 'Every start of a pattern in a text, in O(n + m) with KMP.'),
  codeQ(T, 'sal-c-rotation', 'kmp', 'Is it a rotation?', 'easy', 'B is a rotation of A exactly when B appears inside A + A.'),
  codeQ(T, 'sal-c-prefix-function', 'kmp', 'Compute the prefix function', 'easy', 'π for a string of 2·10⁵ letters, in one pass.'),
  codeQ(T, 'sal-c-string-power', 'borders-periods', 'The highest power', 'medium', 'The largest k with s = tᵏ: the smallest period decides it.'),
  codeQ(T, 'sal-c-borders', 'borders-periods', 'Every border', 'medium', 'Walk the chain π[n−1], π[π[n−1]−1], … to list all borders.'),
  codeQ(T, 'sal-c-periods', 'borders-periods', 'Every period', 'medium', 'Each border b gives the period n − b.'),
  codeQ(T, 'sal-c-shortest-palindrome', 'borders-periods', 'Shortest palindrome by adding in front', 'medium', 'The longest palindromic prefix is a border of s + # + reverse(s).'),
  codeQ(T, 'sal-c-prefix-counts', 'borders-periods', 'How often does each prefix occur?', 'hard', 'Count every prefix’s occurrences by pushing counts down the border chains.'),
  codeQ(T, 'sal-c-z-array', 'z-function', 'Compute the Z-function', 'easy', 'z for a string of 2·10⁵ letters with the Z-box.'),
  codeQ(T, 'sal-c-prefix-at', 'z-function', 'Longest prefix starting here', 'medium', 'Answer many queries “how much of s starts at i?” after one Z pass.'),
  codeQ(T, 'sal-c-password', 'z-function', 'Prefix, suffix and in the middle', 'hard', 'The longest piece that is a prefix, a suffix and also appears inside.'),
  codeQ(T, 'sal-c-substring-equal', 'rolling-hash', 'Are these two pieces equal?', 'medium', 'Compare two substrings in O(1) each with prefix hashes.'),
  codeQ(T, 'sal-c-distinct-k', 'rolling-hash', 'Different pieces of length k', 'medium', 'Count different windows of length k by their hashes.'),
  codeQ(T, 'sal-c-lcp-queries', 'rolling-hash', 'How far do two suffixes agree?', 'medium', 'Binary search the length; each step is one hash comparison.'),
  codeQ(T, 'sal-c-longest-repeat', 'rolling-hash', 'Longest repeated piece', 'hard', 'Binary search the length; a hash set finds a repeat of that length.'),
  codeQ(T, 'sal-c-longest-palindrome', 'manacher', 'Longest palindromic piece', 'medium', 'Manacher finds it in O(n) for 2·10⁵ letters.'),
  codeQ(T, 'sal-c-count-palindromes', 'manacher', 'Count palindromic pieces', 'medium', 'Every centre’s radius tells how many palindromes it holds.'),
  codeQ(T, 'sal-c-pal-prefixes', 'manacher', 'Palindromic prefixes', 'medium', 'A prefix is a palindrome when the radius at its centre reaches the start.'),
  codeQ(T, 'sal-c-palindrome-queries', 'manacher', 'Is this piece a palindrome?', 'hard', 'Answer each query in O(1) from Manacher’s radii.'),
  codeQ(T, 'sal-c-suffix-array', 'suffix-array', 'Build the suffix array', 'hard', 'Sort all suffixes by prefix doubling.'),
  codeQ(T, 'sal-c-lcp-array', 'suffix-array', 'Build the LCP array', 'hard', 'Kasai: neighbours’ common prefixes in O(n).'),
  codeQ(T, 'sal-c-distinct-substrings', 'suffix-array', 'Count different substrings', 'hard', 'n(n+1)/2 minus the sum of the LCP array.'),
  codeQ(T, 'sal-c-lcs-two', 'suffix-array', 'Longest common piece of two strings', 'hard', 'Join them with a separator; neighbours from different strings hold the answer.'),
  codeQ(T, 'sal-c-min-rotation', 'suffix-array', 'Smallest rotation', 'hard', 'The smallest rotation is the first long-enough suffix of s + s.'),
  codeQ(T, 'sal-c-kth-substring', 'suffix-array', 'The k-th different substring', 'hard', 'Each suffix in order adds its new prefixes; count until you reach k.'),
  codeQ(T, 'sal-c-repeat-k', 'suffix-array', 'Repeated at least k times', 'hard', 'The best window of k − 1 neighbouring LCP values, by a sliding minimum.'),
  codeQ(T, 'sal-c-pattern-exists', 'aho-corasick', 'Which patterns appear?', 'hard', 'Many patterns, one pass over the text with Aho–Corasick.'),
  codeQ(T, 'sal-c-pattern-count', 'aho-corasick', 'How often does each pattern appear?', 'hard', 'Count visits per state, then push them up the failure links.'),
  codeQ(T, 'sal-c-pattern-first', 'aho-corasick', 'Where does each pattern first appear?', 'hard', 'The first visit of each state, carried along the failure links.'),
  codeQ(T, 'sal-c-censor', 'aho-corasick', 'Hide the banned words', 'hard', 'Mark the longest banned word ending at each position with a difference array.'),
]
