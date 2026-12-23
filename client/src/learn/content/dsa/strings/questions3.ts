import type { Question } from '../../../questions/types'

const T = 'strings'
const P = 'chapter-test'

/* Strings — the chapter test: new questions over every lesson. */
export const questions3: Question[] = [
  {
    id: 'str-q-t-code', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'A digit as a number',
    prompt: "`'0'` is 48. What is the code of `'9'`?",
    answer: 57,
    explain: "The digits are consecutive: 48 + 9 = 57. So `c − '0'` gives the digit value.",
  },
  {
    id: 'str-q-t-upper', topic: T, page: P, kind: 'text', difficulty: 'easy',
    title: 'Toggle the case',
    prompt: 'Toggle the case of every letter in `NexoraGuru`.',
    accept: ['nEXORAgURU'],
    explain: 'Each letter moves 32 codes up or down; nothing else changes.',
  },
  {
    id: 'str-q-t-title', topic: T, page: P, kind: 'text', difficulty: 'medium',
    title: 'Number to column',
    prompt: 'Which spreadsheet column has number 28 (A = 1, Z = 26, AA = 27)?',
    accept: ['AB'],
    explain: 'Subtract 1 before each step: 27 → last letter 27 mod 26 = 1 = B, then 27 div 26 = 1; 1 − 1 = 0 → A. Read backwards: AB.',
  },
  {
    id: 'str-q-t-immutable', topic: T, page: P, kind: 'multi', difficulty: 'easy',
    title: 'Which strings cannot change?',
    prompt: 'In which languages are ordinary strings immutable? Choose all.',
    options: ['Java', 'Python', 'JavaScript', 'C++ (`std::string`)', 'C (a `char` array)'],
    answers: [0, 1, 2],
    explain: 'Java, Python and JavaScript strings never change: every "change" makes a new string. `std::string` and C arrays can be edited in place.',
  },
  {
    id: 'str-q-t-builder', topic: T, page: P, kind: 'mcq', difficulty: 'medium',
    title: 'Why a builder is fast',
    prompt: 'Why does appending n characters to a `StringBuilder` take O(n) in total?',
    options: ['It never copies anything', 'It doubles its room when full, so copying adds up to less than 2n', 'It stores characters in a linked list', 'Java caches strings'],
    answer: 1,
    explain: 'Growing copies 1 + 2 + 4 + … < 2n characters in all, so each append is O(1) amortised: the same idea as a dynamic array.',
  },
  {
    id: 'str-q-t-reverse', topic: T, page: P, kind: 'text', difficulty: 'easy',
    title: 'Reverse',
    prompt: 'Reverse `drawer`.',
    accept: ['reward'],
    explain: 'Swap the ends inward: d↔r, r↔e, a↔w → `reward`.',
  },
  {
    id: 'str-q-t-pal-fill', topic: T, page: P, kind: 'fill', difficulty: 'easy',
    title: 'Complete the palindrome check',
    prompt: 'Complete the two-pointer check.',
    code: `
i, j = 0, len(s) - 1
while i [[0]] j:
    if s[i] != s[j]:
        return False
    i, j = i + 1, j [[1]] 1
return True`,
    blanks: [['<'], ['-']],
    explain: 'Loop while the pointers have not met, moving i right and j left.',
  },
  {
    id: 'str-q-t-even-centre', topic: T, page: P, kind: 'mcq', difficulty: 'medium',
    title: 'Why gaps count as centres',
    prompt: 'Expand-around-centre also grows from the gap between two letters. Without the gaps, which palindrome in `cbbd` would it miss?',
    options: ['`c`', '`bb`', '`cbbd`', 'None'],
    answer: 1,
    explain: 'Even-length palindromes like `bb` have no middle letter; their centre is the gap between the two b.',
  },
  {
    id: 'str-q-t-pal-time', topic: T, page: P, kind: 'mcq', difficulty: 'medium',
    title: 'Cost of expanding',
    prompt: 'Time of expand-around-centre for the longest palindrome, worst case (`aaaa…a`)?',
    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'],
    answer: 2,
    explain: '2n − 1 centres, each growing up to n/2 steps. Checking every substring separately would be O(n³); Manacher gets O(n).',
  },
  {
    id: 'str-q-t-anagram', topic: T, page: P, kind: 'mcq', difficulty: 'easy',
    title: 'Anagrams',
    prompt: 'Are `dusty` and `study` anagrams?',
    options: ['Yes', 'No'],
    answer: 0,
    explain: 'Both have d, u, s, t, y once each: every counter ends at 0.',
  },
  {
    id: 'str-q-t-groups', topic: T, page: P, kind: 'numeric', difficulty: 'medium',
    title: 'Anagram groups',
    prompt: 'How many anagram groups do `eat tea tan ate nat bat` form?',
    answer: 3,
    explain: 'Keys: aet (eat, tea, ate), ant (tan, nat), abt (bat). Three groups.',
  },
  {
    id: 'str-q-t-most', topic: T, page: P, kind: 'text', difficulty: 'easy',
    title: 'Most frequent letter',
    prompt: 'Which letter appears most often in `mississippi`? On a tie, give the alphabetically first.',
    accept: ['i'],
    explain: 'i and s both appear 4 times; i comes first in the alphabet. Scan the counters a→z and replace only on a strictly larger count.',
  },
  {
    id: 'str-q-t-atoi-clamp', topic: T, page: P, kind: 'numeric', difficulty: 'medium',
    title: 'Too big for an int',
    prompt: 'With clamping to the 32-bit range, what does `9999999999` become?',
    answer: 2147483647,
    explain: 'It is larger than 2³¹ − 1 = 2147483647, so it clamps to that. Cap the value while reading so it never overflows.',
  },
  {
    id: 'str-q-t-binary', topic: T, page: P, kind: 'text', difficulty: 'medium',
    title: 'Add binary strings',
    prompt: 'Add the binary strings `1011` and `111`.',
    accept: ['10010'],
    explain: '11 + 7 = 18 = 10010. Column by column from the right: 1+1 = 10, 1+1+1 = 11, 0+1+1 = 10, 1+1 = 10, then the carry.',
  },
  {
    id: 'str-q-t-words', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'Count words',
    prompt: 'How many words in `  a   b c  ` (spaces at both ends)?',
    answer: 3,
    explain: 'Words start where a letter follows a space: a, b, c.',
  },
  {
    id: 'str-q-t-compare', topic: T, page: P, kind: 'order', difficulty: 'medium',
    title: 'Sort these',
    prompt: 'Put in dictionary (character code) order: `banana`, `Apple`, `band`, `ban`.',
    items: ['Apple', 'ban', 'banana', 'band'],
    explain: "Capital A (65) is before every lowercase letter. `ban` is a prefix of the others; `banana` vs `band`: first difference `a` < `d`.",
  },
  {
    id: 'str-q-t-sort-key', topic: T, page: P, kind: 'array', difficulty: 'medium',
    title: 'Sort by length, then alphabet',
    prompt: 'Sort `kiwi fig apple date` by length, ties in dictionary order.',
    answer: ['fig', 'date', 'kiwi', 'apple'],
    explain: 'Lengths 3, 4, 4, 5; `date` < `kiwi`. Compare (length, word) pairs.',
  },
  {
    id: 'str-q-t-rle', topic: T, page: P, kind: 'text', difficulty: 'easy',
    title: 'Encode',
    prompt: 'Run-length encode `wwwwbbbw`.',
    accept: ['w4b3w1'],
    explain: 'Runs: wwww, bbb, w. The last w is a separate run because b came between.',
  },
  {
    id: 'str-q-t-iso', topic: T, page: P, kind: 'mcq', difficulty: 'medium',
    title: 'One map is not enough',
    prompt: 'Checking `ab` against `cc` with only the map a→?, b→? (no reverse map), what goes wrong?',
    options: ['Nothing, it correctly says NO', 'It says YES although a and b would both become c', 'It crashes', 'It says NO for the wrong reason'],
    answer: 1,
    explain: 'a→c and b→c never clash in the forward map. The reverse map sees c coming from both a and b.',
  },
  {
    id: 'str-q-t-find-starts', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'How many starts?',
    prompt: 'The simple search for a pattern of length 3 in a text of length 10 tries how many start positions at most?',
    answer: 8,
    explain: 'Starts 0 to n − m = 7: eight positions. A start past 7 would run off the end.',
  },
]
