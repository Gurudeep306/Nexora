import type { Question } from '../../../questions/types'

const T = 'string-algorithms'

/** Quiz questions for KMP, borders and periods, and the Z-function. */
export const questions1: Question[] = [
  // ── KMP and the prefix function
  {
    id: 'sal-q-naive-waste', topic: T, page: 'kmp', kind: 'mcq', difficulty: 'easy',
    title: 'What the naive search throws away',
    prompt: 'The naive search just matched "aaa" and then failed on the 4th letter. What does it do next?',
    options: [
      'Moves the pattern one step right and compares from the pattern’s first letter again',
      'Moves the pattern past all 4 letters it has read',
      'Keeps the 3 matched letters and only re-checks the failing one',
      'Stops: the pattern cannot appear in this text',
    ],
    answer: 0,
    explain: 'The naive search forgets everything: it shifts by one and starts again at P[0], so the same text letters are read again and again. Skipping all 4 letters would be fast but wrong, because a match can start inside the letters already read ("aaab" in "aaaab" starts at 1).',
  },
  {
    id: 'sal-q-pi-next', topic: T, page: 'kmp', kind: 'numeric', difficulty: 'medium',
    title: 'After the fall',
    prompt: 'For s = "aabaaab" the border fell back to j = 1. The next step compares s[5] = a with s[1]. What is π[5]?',
    answer: 2,
    hint: 'If s[5] equals s[j], the border grows to j + 1.',
    explain: 's[5] = a equals s[1] = a, so the border grows from 1 to 2: "aa" is both a prefix and a suffix of "aabaaa". It is not 3, because the longer border "aab" failed: s[5] = a differs from s[2] = b.',
  },
  {
    id: 'sal-q-kmp-slide', topic: T, page: 'kmp', kind: 'numeric', difficulty: 'medium',
    title: 'Where does the pattern go?',
    prompt: 'Searching "abcabd" in "abcabcabd": 5 letters matched at start 0, then T[5] = c ≠ P[5] = d. π[4] = 2. After the slide, at which text position does the pattern start?',
    answer: 3,
    hint: 'i stays at 5 and j becomes π[4]. The pattern starts at i − j.',
    explain: 'j becomes 2, and the text pointer stays at 5, so the pattern now starts at 5 − 2 = 3, where the border "ab" lines up. That is exactly where the match is. Starting at 1 (the naive next shift) would be correct but slow; KMP proves starts 1 and 2 cannot match.',
  },
  {
    id: 'sal-q-pi-array', topic: T, page: 'kmp', kind: 'array', difficulty: 'medium',
    title: 'Fill in π',
    prompt: 'Write the prefix function of "abacabab", separated by commas.',
    answer: [0, 0, 1, 0, 1, 2, 3, 2],
    explain: 'π[i] is the longest proper prefix of s[0..i] that is also its suffix. At i = 6 the prefix "abacaba" has border "aba" (3). At i = 7, "b" cannot extend "abac", so we fall to the border of "aba", which is "a", and "ab" fits: 2, not 4.',
  },
  {
    id: 'sal-q-kmp-bound', topic: T, page: 'kmp', kind: 'mcq', difficulty: 'medium',
    title: 'Why KMP is linear',
    prompt: 'Why does KMP make at most about 2n comparisons on a text of length n?',
    options: [
      'Each comparison either moves the text pointer forward or makes j smaller, and j can only shrink as much as it has grown',
      'Because the pattern is always shorter than the text',
      'Because it compares from right to left',
      'Because each fall makes j zero',
    ],
    answer: 0,
    explain: 'A match moves i and j forward (at most n times in total). A mismatch makes j smaller, and j never grows by more than n overall, so the falls total at most n. A fall does not always reset j to 0: it goes to the next border.',
  },
  {
    id: 'sal-q-kmp-fill', topic: T, page: 'kmp', kind: 'fill', difficulty: 'medium',
    title: 'The prefix function loop',
    prompt: 'Fill in the two missing pieces of the prefix function.',
    lang: 'python',
    code: `pi = [0] * n
for i in range(1, n):
    j = pi[i - 1]
    while j > 0 and s[i] != s[j]:
        j = [[0]]
    if s[i] == s[j]:
        j += 1
    pi[i] = [[1]]`,
    blanks: [['pi[j - 1]', 'pi[j-1]'], ['j']],
    explain: 'On a mismatch, fall to the next shorter border: pi[j − 1]. Writing pi[j] would skip a border (it describes the string one letter longer). After the loop j is the length of the best border, so pi[i] = j.',
  },
  {
    id: 'sal-q-kmp-reset', topic: T, page: 'kmp', kind: 'mcq', difficulty: 'hard',
    title: 'After a full match',
    prompt: 'KMP has just found the pattern "aa" ending at text position i. What must j become to find overlapping matches?',
    options: ['π[m − 1] (here 1)', '0', 'm', 'π[0]'],
    answer: 0,
    explain: 'After a full match, continue from the longest border of the whole pattern, π[m − 1]. For "aa" that is 1, so in "aaa" both matches (at 0 and 1) are found. Setting j = 0 misses overlapping matches; leaving j = m reads past the pattern.',
  },

  // ── Borders and periods
  {
    id: 'sal-q-border-chain', topic: T, page: 'borders-periods', kind: 'numeric', difficulty: 'medium',
    title: 'The next border',
    prompt: 'The borders of "abacabaabacaba" are being listed: 7, then 3. The next one is π[2] of the string. What is it?',
    answer: 1,
    hint: 'π[2] is the best border of "aba".',
    explain: 'The best border of "aba" is "a", so the next border is 1. A border of a border is again a border, so walking π gives every border, longest first: 7, 3, 1. It is not 0 yet: 0 comes after 1 and ends the chain.',
  },
  {
    id: 'sal-q-period-def', topic: T, page: 'borders-periods', kind: 'numeric', difficulty: 'easy',
    title: 'Smallest period',
    prompt: 'What is the smallest period of "abaabaab" (the smallest p with s[i] = s[i + p] for every valid i)?',
    answer: 3,
    explain: 'π of the whole string is 5 ("abaab"), and the smallest period is n − π[n − 1] = 8 − 5 = 3: "aba" repeated, cut short. It is not 8: the whole length is always a period, but not the smallest here.',
  },
  {
    id: 'sal-q-periods-all', topic: T, page: 'borders-periods', kind: 'multi', difficulty: 'medium',
    title: 'Every period',
    prompt: 'Select every period of "aabaa".',
    options: ['1', '2', '3', '4', '5'],
    answers: [2, 3, 4],
    explain: 'Its borders are "aa" (2) and "a" (1), giving periods 5 − 2 = 3 and 5 − 1 = 4, and the length 5 is always a period. 1 is not a period (s[1] = a but s[2] = b), nor is 2 (s[0] = a but s[2] = b).',
  },
  {
    id: 'sal-q-power', topic: T, page: 'borders-periods', kind: 'numeric', difficulty: 'medium',
    title: 'Highest power',
    prompt: 's = "abababab". What is the largest k such that s is some string repeated k times?',
    answer: 4,
    explain: 'π[7] = 6, so the smallest period is 8 − 6 = 2, and 2 divides 8: s = "ab" × 4. If the smallest period did not divide n (say "ababa"), the answer would be 1.',
  },
  {
    id: 'sal-q-shortest-pal', topic: T, page: 'borders-periods', kind: 'mcq', difficulty: 'hard',
    title: 'Palindrome in front',
    prompt: 'To make s a palindrome by adding the fewest letters in front, you need the longest palindromic prefix of s. Which string’s π gives it?',
    options: ['s + "#" + reverse(s)', 's + s', 'reverse(s) + s', 's + "#" + s'],
    answer: 0,
    explain: 'A prefix of s that is a palindrome equals its own reverse, so it is a border of s + "#" + reverse(s); the "#" keeps the border from crossing the middle. s + s only finds periods. Without the separator a border could be longer than s.',
  },
  {
    id: 'sal-q-border-period-match', topic: T, page: 'borders-periods', kind: 'match', difficulty: 'easy',
    title: 'Borders and periods',
    prompt: 'Match each string with its smallest period.',
    left: ['abcabcab', 'aaaa', 'abacaba', 'abcd'],
    right: ['3', '1', '4', '4 (no border)'],
    explain: 'Smallest period = n − (longest border). "abcabcab": 8 − 5 = 3. "aaaa": 4 − 3 = 1. "abacaba": 7 − 3 = 4. "abcd" has no border, so its smallest period is its length, 4.',
  },

  // ── Z-function
  {
    id: 'sal-q-z-inside', topic: T, page: 'z-function', kind: 'mcq', difficulty: 'hard',
    title: 'Inside the box',
    prompt: 'i = 5 is inside the Z-box [4, 8), and the copied value z[1] = 1 is less than r − i = 3. Can z[5] end up larger than 1?',
    options: [
      'No: inside the box s[5..7] repeats s[1..3], and z[1] = 1 says that match stops after 1 letter',
      'Yes: it has to be extended letter by letter, and it may grow past the box',
      'Yes, up to r − i = 3',
      'It depends on letters after the end of the string',
    ],
    answer: 0,
    explain: 'When the copied value is strictly less than r − i, the whole comparison happens inside the box, where the text equals the prefix, so z[5] = z[1] exactly. Only when the copy reaches the edge of the box (z[i − l] ≥ r − i) can it grow, and then we extend past r.',
  },
  {
    id: 'sal-q-z-def', topic: T, page: 'z-function', kind: 'array', difficulty: 'easy',
    title: 'Write the Z-array',
    prompt: 'Write the Z-array of "aabaab", with z[0] = n, separated by commas.',
    answer: [6, 1, 0, 3, 1, 0],
    explain: 'z[i] is how many letters starting at i match the start of the string. At 3, "aab" matches "aab" (3); at 1, "a" then b ≠ a (1). Confusing it with π (which looks at endings) would give 0,1,0,1,2,3.',
  },
  {
    id: 'sal-q-z-search', topic: T, page: 'z-function', kind: 'numeric', difficulty: 'medium',
    title: 'Searching with Z',
    prompt: 'To find "ab" in "xabab", compute z of "ab$xabab". The pattern occurs wherever z equals 2. How many occurrences are there?',
    answer: 2,
    explain: 'z of "ab$xabab" is [8, 0, 0, 0, 2, 0, 2, 0]: two values equal the pattern length, at positions 4 and 6 (text positions 1 and 3). The "$" stops any z from running past the pattern, so no value can exceed 2.',
  },
  {
    id: 'sal-q-z-vs-pi', topic: T, page: 'z-function', kind: 'match', difficulty: 'medium',
    title: 'Z or π?',
    prompt: 'Match each question about a string with the array that answers it most directly.',
    left: ['How long is the prefix starting at i?', 'Longest border of s[0..i]?', 'Does pattern P occur in T (either works)?'],
    right: ['z[i]', 'π[i]', 'z or π of P + # + T'],
    explain: 'z looks forwards from i (how much of the start reappears there); π looks backwards from i (the best border ending there). Both find a pattern with the separator trick in O(n + m).',
  },
  {
    id: 'sal-q-z-cost', topic: T, page: 'z-function', kind: 'mcq', difficulty: 'medium',
    title: 'Why the Z pass is linear',
    prompt: 'Why does the Z-function run in O(n)?',
    options: [
      'Every successful comparison pushes the right end r of the box forward, and r never moves back',
      'Because z values add up to at most n',
      'Because each i compares at most one letter',
      'Because the box is always [0, n)',
    ],
    answer: 0,
    explain: 'A comparison that matches extends past r and moves it right; r moves at most n times in total. Each i also has at most one failing comparison. The z values themselves can add up to n²/2 (for "aaaa…"), so that is not the reason.',
  },
  {
    id: 'sal-q-z-fill', topic: T, page: 'z-function', kind: 'fill', difficulty: 'medium',
    title: 'Copy from the box',
    prompt: 'Fill in the starting value of z[i] when i is inside the box [l, r).',
    lang: 'python',
    code: `if i < r:
    z[i] = min([[0]], r - i)
while i + z[i] < n and s[z[i]] == s[i + z[i]]:
    z[i] += 1`,
    blanks: [['z[i - l]', 'z[i-l]']],
    explain: 'Inside the box, s[l..r) equals s[0..r − l), so position i behaves like position i − l. The value is capped by r − i because past r nothing is known yet. z[i] alone would be 0 here; z[l] would copy the wrong place.',
  },
]
