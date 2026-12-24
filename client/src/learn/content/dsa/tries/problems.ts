import { codeQ } from '../../assemble'

const T = 'tries'

/** Judged coding problems — one per problem in scripts/learn/problems/tries_parts/. */
export const codeQuestions = [
  codeQ(T, 'trie-c-count-nodes', 'prefix-tree', 'How many nodes?', 'easy', 'Count the nodes of the trie built from n words.'),
  codeQ(T, 'trie-c-prefix-count', 'prefix-tree', 'Count words with a prefix', 'easy', 'For each prefix, count the words that start with it.'),
  codeQ(T, 'trie-c-distinct-substrings', 'prefix-tree', 'Distinct substrings', 'medium', 'Count the distinct substrings of a string with a trie of its suffixes.'),
  codeQ(T, 'trie-c-prefix-score', 'prefix-tree', 'Sum of prefix scores', 'medium', 'For every word, add up how many words share each of its prefixes.'),
  codeQ(T, 'trie-c-implement', 'insert-search', 'Build a trie', 'easy', 'Write a trie from scratch: insert, search and prefix.'),
  codeQ(T, 'trie-c-multiset', 'insert-search', 'A trie that forgets', 'medium', 'A trie of word counts: add, delete, count copies and count by prefix.'),
  codeQ(T, 'trie-c-phone', 'insert-search', 'Consistent phone list', 'easy', 'Is any phone number a prefix of another?'),
  codeQ(T, 'trie-c-longest-word', 'insert-search', 'Longest word built letter by letter', 'medium', 'The longest word whose every prefix is also a word.'),
  codeQ(T, 'trie-c-suggest', 'autocomplete', 'Search suggestions', 'medium', 'Up to three suggestions after each letter typed.'),
  codeQ(T, 'trie-c-lcp', 'autocomplete', 'Longest common prefix', 'easy', 'The longest prefix shared by every word.'),
  codeQ(T, 'trie-c-replace', 'autocomplete', 'Replace words by roots', 'easy', 'Replace each word of a sentence by its shortest root.'),
  codeQ(T, 'trie-c-top-searches', 'autocomplete', 'Most popular completions', 'medium', 'The three most searched completions of each prefix.'),
  codeQ(T, 'trie-c-kth-word', 'autocomplete', 'K-th word with a prefix', 'hard', 'The k-th word, in dictionary order, that starts with a prefix.'),
  codeQ(T, 'trie-c-unique-prefix', 'autocomplete', 'Shortest unique prefixes', 'medium', 'The shortest prefix that identifies each word.'),
  codeQ(T, 'trie-c-wildcard', 'word-search', 'Search with wildcards', 'medium', 'Add words and search patterns where a dot matches any letter.'),
  codeQ(T, 'trie-c-word-break', 'word-search', 'Word break', 'medium', 'Can the text be split into dictionary words?'),
  codeQ(T, 'trie-c-word-break-ways', 'word-search', 'Count the ways to split', 'medium', 'Count the ways to split the text into dictionary words.'),
  codeQ(T, 'trie-c-grid-words', 'word-search', 'Find the words in a grid', 'hard', 'Find every dictionary word that can be traced in a letter grid.'),
  codeQ(T, 'trie-c-concat-words', 'word-search', 'Words made of words', 'hard', 'Find the words made of two or more other words of the list.'),
  codeQ(T, 'trie-c-stream', 'word-search', 'Watch a stream of letters', 'hard', 'After each letter of a stream, does a word end here?'),
  codeQ(T, 'trie-c-max-xor', 'xor-trie', 'Maximum XOR of two numbers', 'medium', 'The largest XOR of two numbers from the array.'),
  codeQ(T, 'trie-c-max-xor-subarray', 'xor-trie', 'Subarray with the largest XOR', 'medium', 'The largest XOR of a contiguous subarray.'),
  codeQ(T, 'trie-c-xor-multiset', 'xor-trie', 'XOR queries on a changing set', 'hard', 'Add, remove and ask for the best XOR partner in a changing set.'),
  codeQ(T, 'trie-c-xor-less', 'xor-trie', 'Pairs with a small XOR', 'hard', 'Count the pairs whose XOR is below K.'),
  codeQ(T, 'trie-c-xor-limit', 'xor-trie', 'Maximum XOR under a limit', 'hard', 'The best XOR partner among entries at most m, for many queries.'),
]
