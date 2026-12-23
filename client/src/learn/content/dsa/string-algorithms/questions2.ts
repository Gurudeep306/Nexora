import type { Question } from '../../../questions/types'

const T = 'string-algorithms'

/** Quiz questions for rolling hashes (Rabin–Karp) and palindromes (Manacher). */
export const questions2: Question[] = [
  // ── Rolling hash
  {
    id: 'sal-q-rk-check', topic: T, page: 'rolling-hash', kind: 'mcq', difficulty: 'easy',
    title: 'Equal hashes',
    prompt: 'Window 3 is "bbd". Its hash mod 13 equals the hash of the pattern "abc". What will the letter-by-letter check find?',
    options: [
      'The letters differ: it is a false alarm, so no match is reported',
      'A match, because equal hashes mean equal strings',
      'Nothing: Rabin–Karp never compares letters',
      'An error, because two strings cannot share a hash',
    ],
    answer: 0,
    explain: 'Different strings can share a hash (a collision), especially with a tiny modulus like 13. Equal hashes only say "maybe"; the check compares b with a and stops. Unequal hashes, on the other hand, prove the strings differ.',
  },
  {
    id: 'sal-q-hash-ab', topic: T, page: 'rolling-hash', kind: 'numeric', difficulty: 'easy',
    title: 'Hash a short string',
    prompt: 'With a = 1, b = 2, …, base B = 31 and modulus M = 101, what is hash("ab") = (1·31 + 2) mod 101?',
    answer: 33,
    explain: 'Polynomial hashing reads the string as a number in base 31: 1·31 + 2 = 33, already below 101. Adding the letter values (1 + 2 = 3) would make "ab" and "ba" equal, which is why the position weights matter.',
  },
  {
    id: 'sal-q-hash-roll', topic: T, page: 'rolling-hash', kind: 'numeric', difficulty: 'medium',
    title: 'Roll the window',
    prompt: 'hash("ab") = 33 with B = 31, M = 101 (a = 1, b = 2, c = 3). Roll one step to "bc": remove a, shift, add c. What is hash("bc")?',
    answer: 65,
    hint: 'Remove 1·31, multiply what is left by 31, add 3.',
    explain: '33 − 1·31 = 2; 2·31 + 3 = 65. That is the same as hashing "bc" directly (2·31 + 3), but it took O(1) work instead of re-reading the window.',
  },
  {
    id: 'sal-q-hash-sub', topic: T, page: 'rolling-hash', kind: 'fill', difficulty: 'medium',
    title: 'Hash of any piece',
    prompt: 'h[k] is the hash of the first k letters and p[k] = Bᵏ mod M. Fill in the hash of s[l..r] (inclusive).',
    lang: 'python',
    code: `def piece(l, r):
    return (h[r + 1] - h[l] * p[[[0]]]) % M`,
    blanks: [['r - l + 1', 'r-l+1', 'r + 1 - l']],
    explain: 'h[r + 1] holds s[0..r]; the part s[0..l−1] sits r − l + 1 places further left, so it was multiplied by B^(r − l + 1). Subtract it and only s[l..r] is left. p[l] would scale the wrong part.',
  },
  {
    id: 'sal-q-birthday', topic: T, page: 'rolling-hash', kind: 'mcq', difficulty: 'hard',
    title: 'One modulus is not enough',
    prompt: 'You hash 10⁵ different strings with one modulus M ≈ 10⁹. About how likely is at least one collision among them?',
    options: ['About 99%', 'About 1%', 'About 0.0001%', 'Exactly 0'],
    answer: 0,
    explain: 'There are about 5·10⁹ pairs and each collides with chance 1/M, so about 5 collisions are expected: 1 − e⁻⁵ ≈ 99%. This is the birthday paradox. With two moduli (M ≈ 10¹⁸ together) the chance drops to about 5·10⁻⁹.',
  },
  {
    id: 'sal-q-hash-safe', topic: T, page: 'rolling-hash', kind: 'multi', difficulty: 'medium',
    title: 'Making hashes safe',
    prompt: 'Select every choice that makes hash collisions unlikely, even against tests made to break hashes.',
    options: [
      'Use two different moduli and compare both hashes',
      'Pick the base at random when the program starts',
      'Use the large prime modulus 2⁶¹ − 1',
      'Use a small modulus like 101 for speed',
      'Let 64-bit overflow do the modulo, with a fixed base',
    ],
    answers: [0, 1, 2],
    explain: 'Two moduli or one huge prime make the collision chance tiny, and a random base means no test can be prepared against it. A modulus of 101 collides all the time. Plain 64-bit overflow with a fixed base is broken by known strings (the Thue–Morse strings), whatever the base.',
  },
  {
    id: 'sal-q-hash-zero', topic: T, page: 'rolling-hash', kind: 'mcq', difficulty: 'medium',
    title: 'Why a = 1, not 0?',
    prompt: 'Why do we give "a" the value 1 instead of 0?',
    options: [
      'With a = 0, "a", "aa" and "aaa" would all hash to 0',
      'Because 0 cannot be stored in an array',
      'To make the base odd',
      'It does not matter at all',
    ],
    answer: 0,
    explain: 'A letter worth 0 adds nothing, so strings that differ only by leading a’s get the same hash. Comparing equal-length pieces would still work, but strings of different lengths collide for sure. Starting at 1 avoids this for free.',
  },
  {
    id: 'sal-q-rk-cost', topic: T, page: 'rolling-hash', kind: 'match', difficulty: 'medium',
    title: 'What costs what',
    prompt: 'Match each operation with its cost (n = text length, m = pattern length).',
    left: ['Build prefix hashes', 'Compare two pieces by hash', 'Rabin–Karp, expected', 'Rabin–Karp if every window collides'],
    right: ['O(n)', 'O(1)', 'O(n + m)', 'O(n·m)'],
    explain: 'The prefix table is one pass; then any piece’s hash is O(1). Rabin–Karp checks letters only when hashes agree, so normally it is O(n + m). If every window collided (a tiny modulus or a crafted test), each check costs m: O(n·m).',
  },

  // ── Palindromes: expand around centre and Manacher
  {
    id: 'sal-q-man-final', topic: T, page: 'manacher', kind: 'numeric', difficulty: 'medium',
    title: 'Start at 3, end at…?',
    prompt: 'At i = 11 in t = "#a#b#a#c#a#b#a#c#", the mirror gives a starting radius of 3. Growing on from there, what is d[11]?',
    answer: 5,
    hint: 't[11] = b. Compare t[11 − 4] with t[11 + 4], and so on.',
    explain: 't[7] = t[15] = c (radius 4), then t[6] = t[16] = # (radius 5), and then the string ends. d[11] = 5: "cabac". The first 3 steps were free, copied from the mirror; that saving is what makes Manacher linear.',
  },
  {
    id: 'sal-q-pal-count', topic: T, page: 'manacher', kind: 'numeric', difficulty: 'easy',
    title: 'Count the palindromes',
    prompt: 'How many palindromic substrings does "abba" have? (Count positions: the two "b"s are different substrings.)',
    answer: 6,
    explain: 'Four single letters, "bb" and "abba": 6. "aba"-style odd palindromes of length 3 do not appear here. Counting only different strings would give 4 (a, b, bb, abba), but positions are counted.',
  },
  {
    id: 'sal-q-centres', topic: T, page: 'manacher', kind: 'numeric', difficulty: 'easy',
    title: 'How many centres?',
    prompt: 'Expanding around centres in a string of length 6: how many centres are there (letters and gaps between letters)?',
    answer: 11,
    explain: '6 letters (odd-length palindromes) and 5 gaps between them (even-length palindromes): 2n − 1 = 11. Forgetting the gaps misses every even palindrome, such as "abba".',
  },
  {
    id: 'sal-q-man-transform', topic: T, page: 'manacher', kind: 'numeric', difficulty: 'easy',
    title: 'The # trick',
    prompt: 'Manacher turns "abcde" into "#a#b#c#d#e#". How long is the new string?',
    answer: 11,
    explain: '2n + 1 = 11: a # before, between and after the letters. Now every palindrome has odd length with a single middle, so one loop handles both kinds.',
  },
  {
    id: 'sal-q-man-cap', topic: T, page: 'manacher', kind: 'mcq', difficulty: 'hard',
    title: 'Why the cap?',
    prompt: 'Inside the box [l, r], Manacher starts d[i] at min(d[mirror], r − i). Why not just d[mirror]?',
    options: [
      'Beyond r the letters have not been compared, so the mirror says nothing about them',
      'Because d[mirror] is always too small',
      'To keep the index inside the array; the value would otherwise be right',
      'Because r − i is always smaller',
    ],
    answer: 0,
    explain: 'The mirror image is only exact inside the box, which is one palindrome. Past r, the palindrome around i may stop sooner than the one around its mirror. In "abacabac" at i = 15, the mirror’s radius is 7 but the box allows only 1, and d[15] is 1.',
  },
  {
    id: 'sal-q-expand-cost', topic: T, page: 'manacher', kind: 'mcq', difficulty: 'medium',
    title: 'The simple way’s worst case',
    prompt: 'Expanding around every centre finds the longest palindrome. What is its worst case, and on which input?',
    options: ['O(n²), on "aaaa…a"', 'O(n), always', 'O(n log n), on random letters', 'O(n³), on "abab…"'],
    answer: 0,
    explain: 'In "aaa…a" every centre grows to the edge of the string, so the total is about n²/4 comparisons. On random letters it is fast in practice, but the worst case is what a judge tests. Manacher is O(n) on every input.',
  },
  {
    id: 'sal-q-man-order', topic: T, page: 'manacher', kind: 'order', difficulty: 'medium',
    title: 'One step of Manacher',
    prompt: 'Put one step of Manacher’s loop (for centre i) in order.',
    items: [
      'If i is inside the box, start d[i] from min(d[mirror], r − i); else from 0',
      'Grow d[i] while the letters on both sides match',
      'If i + d[i] passes r, move the box to [i − d[i], i + d[i]]',
      'Remember i if d[i] is the best so far',
    ],
    explain: 'Copy what the box already proves, compare only past it, then update the box so later centres can copy from this one. r only moves right, so the growing step costs O(n) in total.',
  },
  {
    id: 'sal-q-pal-query', topic: T, page: 'manacher', kind: 'mcq', difficulty: 'hard',
    title: 'Is this piece a palindrome?',
    prompt: 'After Manacher on t (s[k] sits at t[2k + 1]), how do you test whether s[l..r] is a palindrome in O(1)?',
    options: [
      'Check d[l + r + 1] ≥ r − l + 1',
      'Check d[l] ≥ r − l',
      'Check that s[l] = s[r]',
      'It needs O(r − l) work per query',
    ],
    answer: 0,
    explain: 'The middle of s[l..r] sits at t[l + r + 1]; the piece is a palindrome exactly when the longest palindrome centred there is at least as long as the piece. Checking only the end letters is not enough ("abca").',
  },
]
