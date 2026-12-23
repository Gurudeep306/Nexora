import type { Question } from '../../../questions/types'

const T = 'strings'

/* Strings — questions for lessons 5–7 (parsing, comparing, classic problems) and the cheatsheet's review. */
export const questions2: Question[] = [
  /* ───────── 5. Parsing ───────── */
  {
    id: 'str-q-ask-words', topic: T, page: 'parsing', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: how many words?',
    prompt: 'The scan is reading `go  to   it` (two spaces, then three). How many words will it count?',
    answer: 3,
    explain: 'A word starts only where a letter follows a space or the start, so the extra spaces add nothing: go, to, it.',
  },
  {
    id: 'str-q-ps-atoi', topic: T, page: 'parsing', kind: 'numeric', difficulty: 'easy',
    title: 'String to integer',
    prompt: 'Using the rules skip spaces, one sign, digits until a non-digit: what does `   -42abc` become?',
    answer: -42,
    explain: 'Skip 3 spaces, sign −, digits 4 and 2 (value 4, then 4 × 10 + 2 = 42), stop at `a`: −42.',
  },
  {
    id: 'str-q-ps-atoi-none', topic: T, page: 'parsing', kind: 'numeric', difficulty: 'easy',
    title: 'No digits first',
    prompt: 'With the same rules, what does `words 987` become?',
    answer: 0,
    explain: 'After skipping spaces (none), the first character `w` is not a sign or digit, so no digits are read: 0. The 987 later on is ignored.',
  },
  {
    id: 'str-q-ps-split', topic: T, page: 'parsing', kind: 'numeric', difficulty: 'medium',
    title: 'Splitting on one space',
    prompt: 'In Java, how many parts does `"a  b".split(" ")` (two spaces) return?',
    answer: 3,
    explain: '`a`, an empty string between the two spaces, and `b`. Split on runs of spaces (`"\\\\s+"`) or scan with an inWord flag to avoid empty words.',
  },
  {
    id: 'str-q-ps-add', topic: T, page: 'parsing', kind: 'text', difficulty: 'easy',
    title: 'Adding digit strings',
    prompt: 'Add `999` and `1` digit by digit from the right, with carries. What string do you get?',
    accept: ['1000'],
    explain: '9 + 1 = 10 (write 0, carry 1) three times, then the last carry writes 1: `1000`. Forgetting the final carry gives `000`.',
  },
  {
    id: 'str-q-ps-sum', topic: T, page: 'parsing', kind: 'numeric', difficulty: 'easy',
    title: 'Numbers inside text',
    prompt: 'Every run of digits is one number. What is the sum of the numbers in `a12b007c3`?',
    answer: 22,
    explain: '12 + 7 + 3 = 22. `007` is 7: value × 10 + digit ignores leading zeros.',
  },
  {
    id: 'str-q-ps-reverse', topic: T, page: 'parsing', kind: 'text', difficulty: 'easy',
    title: 'Reverse the words',
    prompt: 'Reverse the order of the words in `  the sky  is blue ` (single spaces in the answer, none at the ends).',
    accept: ['blue is sky the'],
    explain: 'The words are the, sky, is, blue. Written last to first: `blue is sky the`.',
  },
  {
    id: 'str-q-ps-fill-atoi', topic: T, page: 'parsing', kind: 'fill', difficulty: 'medium',
    title: 'Complete the digit loop',
    prompt: 'Complete the loop that reads the digits of `s` from index `i` into `v`.',
    code: `
while i < len(s) and s[i].isdigit():
    v = v * [[0]] + (ord(s[i]) - ord([[1]]))
    i += 1`,
    blanks: [['10'], ["'0'", '"0"']],
    explain: "Each new digit shifts the old value one place left (× 10) and is added; `ord(c) − ord('0')` turns the character into its digit.",
  },

  /* ───────── 6. Comparing and sorting ───────── */
  {
    id: 'str-q-ask-compare', topic: T, page: 'comparing', kind: 'mcq', difficulty: 'easy',
    title: 'Predict: which is smaller?',
    prompt: '`apple` and `apply` agree on their first letters. In dictionary order, which comes first?',
    options: ['apple', 'apply', 'They are equal'],
    answer: 0,
    explain: 'The first difference is at index 4: `e` (101) < `y` (121), so `apple` comes first. Nothing after that position matters.',
  },
  {
    id: 'str-q-cmp-prefix', topic: T, page: 'comparing', kind: 'mcq', difficulty: 'easy',
    title: 'A prefix',
    prompt: 'In dictionary order, how do `car` and `card` compare?',
    options: ['`car` < `card`', '`car` > `card`', 'They are equal'],
    answer: 0,
    explain: 'They agree until `car` runs out. A string that is a prefix of another comes first.',
  },
  {
    id: 'str-q-cmp-len', topic: T, page: 'comparing', kind: 'mcq', difficulty: 'easy',
    title: 'Length is not order',
    prompt: 'Which comes first in dictionary order: `z` or `aaaa`?',
    options: ['`z`', '`aaaa`'],
    answer: 1,
    explain: 'Index 0 decides: `a` < `z`. Length only matters when one string is a prefix of the other.',
  },
  {
    id: 'str-q-cmp-case', topic: T, page: 'comparing', kind: 'mcq', difficulty: 'medium',
    title: 'Capitals first',
    prompt: 'Comparing by character code (as `strcmp`, `compareTo` and Python `<` do), which comes first: `Zebra` or `apple`?',
    options: ['`Zebra`', '`apple`'],
    answer: 0,
    explain: "'Z' is 90 and 'a' is 97, so every capital comes before every lowercase letter. For a human dictionary order, compare lowercased copies.",
  },
  {
    id: 'str-q-cmp-lcp', topic: T, page: 'comparing', kind: 'text', difficulty: 'easy',
    title: 'Common prefix',
    prompt: 'What is the longest common prefix of `interview`, `internet` and `interval`?',
    accept: ['inter'],
    explain: 'All three start with `inter`; the next letters (v, n, v) are not all equal.',
  },
  {
    id: 'str-q-cmp-largest', topic: T, page: 'comparing', kind: 'text', difficulty: 'hard',
    title: 'Largest number',
    prompt: 'Arrange `3 30 34 5 9` side by side to form the largest number. What is it?',
    accept: ['9534330'],
    hint: 'Put a before b when a + b > b + a as strings.',
    explain: 'Order by "a first if ab > ba": 9, 5, 34, 3, 30 (since 330 > 303). Result `9534330`.',
  },
  {
    id: 'str-q-cmp-version', topic: T, page: 'comparing', kind: 'mcq', difficulty: 'medium',
    title: 'Version numbers',
    prompt: 'Comparing part by part as numbers, how do versions `1.10` and `1.9` compare?',
    options: ['1.10 is newer', '1.9 is newer', 'They are the same'],
    answer: 0,
    explain: 'Second part: 10 > 9. As plain strings `1.10` < `1.9` (because `1` < `9`), which is why the parts must be compared as numbers.',
  },
  {
    id: 'str-q-cmp-sort-cost', topic: T, page: 'comparing', kind: 'mcq', difficulty: 'medium',
    title: 'Sorting strings',
    prompt: 'Sorting n strings of length up to L with a comparison sort costs, in the worst case:',
    options: ['O(n log n)', 'O(L · n log n)', 'O(n + L)', 'O(L log L)'],
    answer: 1,
    explain: 'There are O(n log n) comparisons and each one may read up to L characters.',
  },

  /* ───────── 7. Classic problems ───────── */
  {
    id: 'str-q-ask-rle', topic: T, page: 'classic', kind: 'text', difficulty: 'easy',
    title: 'Predict: the encoding',
    prompt: 'What will the full run-length encoding of `aaabccdd` be?',
    accept: ['a3b1c2d2'],
    explain: 'Runs: aaa, b, cc, dd → `a3b1c2d2`. Every letter is part of exactly one run.',
  },
  {
    id: 'str-q-cl-rotation', topic: T, page: 'classic', kind: 'mcq', difficulty: 'easy',
    title: 'A rotation?',
    prompt: 'Is `erbottlewat` a rotation of `waterbottle`?',
    options: ['Yes', 'No'],
    answer: 0,
    explain: '`waterbottlewaterbottle` contains `erbottlewat` (starting at index 3), and the lengths match.',
  },
  {
    id: 'str-q-cl-iso', topic: T, page: 'classic', kind: 'mcq', difficulty: 'medium',
    title: 'Isomorphic?',
    prompt: 'Are `badc` and `baba` isomorphic?',
    options: ['Yes', 'No'],
    answer: 1,
    explain: 'b→b, a→a, then d→b: but b already came from b. Two letters would share one name, which the second map (b → a) catches.',
  },
  {
    id: 'str-q-cl-roman', topic: T, page: 'classic', kind: 'numeric', difficulty: 'easy',
    title: 'Read a Roman numeral',
    prompt: 'What is `XLIX`?',
    answer: 49,
    explain: 'X before L is subtracted (−10 + 50 = 40), I before X too (−1 + 10 = 9): 49.',
  },
  {
    id: 'str-q-cl-to-roman', topic: T, page: 'classic', kind: 'text', difficulty: 'medium',
    title: 'Write a Roman numeral',
    prompt: 'Write 444 in Roman numerals.',
    accept: ['CDXLIV'],
    explain: 'Greedy with the pairs included: CD (400), XL (40), IV (4) → `CDXLIV`.',
  },
  {
    id: 'str-q-cl-find', topic: T, page: 'classic', kind: 'numeric', difficulty: 'easy',
    title: 'Where is it?',
    prompt: 'At which index does `aab` first appear in `aaaaab`?',
    answer: 3,
    explain: 'Starts 0, 1 and 2 match `aa` and then fail on the third letter; start 3 reads `aab`.',
  },
  {
    id: 'str-q-cl-find-worst', topic: T, page: 'classic', kind: 'mcq', difficulty: 'medium',
    title: 'Worst case of the simple search',
    prompt: 'Trying every start position, how long can the simple search take for a text of length n and a pattern of length m?',
    options: ['O(n + m)', 'O(n · m)', 'O(n log m)', 'O(m²)'],
    answer: 1,
    explain: 'Text `aaaa…a`, pattern `aa…ab`: every start matches m − 1 letters before failing. KMP and the Z-function avoid re-reading and reach O(n + m).',
  },

  /* ───────── Cheatsheet: mixed review ───────── */
  {
    id: 'str-q-rv-match', topic: T, page: 'cheatsheet', kind: 'match', difficulty: 'medium',
    title: 'Pick the technique',
    prompt: 'Match each problem with the technique that solves it simply.',
    left: ['Are two words anagrams?', 'Longest palindromic substring', 'Is b a rotation of a?', 'Build a long string from pieces', 'First character that appears once'],
    right: ['26 counters', 'Grow from every centre', 'Search for b inside a + a', 'A builder, or a list and join', 'Count first, then scan again'],
    explain: 'Counting answers "same letters?" questions; centres find palindromes; doubling turns rotation into search; builders avoid O(n²) copying; two passes find the first unique.',
  },
  {
    id: 'str-q-rv-order', topic: T, page: 'cheatsheet', kind: 'order', difficulty: 'easy',
    title: 'Order the parsing steps',
    prompt: 'Put the steps of reading an integer from text in order.',
    items: ['Skip leading spaces', 'Read one optional sign', 'Read digits: value × 10 + digit', 'Stop at the first non-digit', 'Clamp to the int range'],
    explain: 'Spaces, sign, digits, stop, clamp. Capping the value while reading keeps it from overflowing.',
  },
  {
    id: 'str-q-rv-quadratic', topic: T, page: 'cheatsheet', kind: 'multi', difficulty: 'medium',
    title: 'Which are O(n²)?',
    prompt: 'Which of these take O(n²) time on a string of length n? Choose all.',
    options: ['`s = s + c` n times in Java', 'Counting letters with 26 counters', 'Checking every pair of positions for a repeated letter', 'Reversing with two pointers', 'Deleting characters one at a time with `erase` from the front'],
    answers: [0, 2, 4],
    explain: 'Repeated concatenation copies 1 + 2 + … + n; all pairs is n²/2; each `erase` at the front shifts the rest. Counting and two-pointer reversal are O(n).',
  },
  {
    id: 'str-q-rv-count-pal', topic: T, page: 'cheatsheet', kind: 'numeric', difficulty: 'medium',
    title: 'Count palindromic substrings',
    prompt: 'How many substrings of `aaa` are palindromes (equal substrings at different places count separately)?',
    answer: 6,
    explain: 'Three `a`, two `aa`, one `aaa`: 6. Growing from each centre counts each one exactly once.',
  },
  {
    id: 'str-q-rv-fill-anagram', topic: T, page: 'cheatsheet', kind: 'fill', difficulty: 'easy',
    title: 'Complete the anagram check',
    prompt: 'Complete the one-array anagram check.',
    code: `
cnt = [0] * 26
for c in a: cnt[ord(c) - ord('a')] [[0]] 1
for c in b: cnt[ord(c) - ord('a')] [[1]] 1
return all(x == [[2]] for x in cnt)`,
    blanks: [['+='], ['-='], ['0']],
    explain: 'Add for a, subtract for b; anagrams leave every counter at 0.',
  },
]
