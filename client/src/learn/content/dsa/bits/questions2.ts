import type { Question } from '../../../questions/types'

const T = 'bits'

/* Bit manipulation — pause-and-predict questions and the checks of lessons 5–8, and the cheatsheet review. */
export const questions2: Question[] = [
  /* ── 5. XOR tricks ── */
  {
    id: 'bit-q-ask-xor', topic: T, page: 'xor-tricks', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: XOR in the next number',
    prompt: 'After 5, 3 and 9, x = 15. The next number is 3. What is x after XORing it in?',
    answer: 12,
    hint: '15 = 1111 and 3 = 0011.',
    explain: '1111 ^ 0011 = 1100 = 12. That is 5 ^ 9: the two 3s have cancelled.',
  },
  {
    id: 'bit-q-ask-two', topic: T, page: 'xor-tricks', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: one group’s XOR',
    prompt: 'For 1 2 1 3 2 5, x = 6 and low = 2 (bit 1). The numbers with bit 1 set are 2, 3 and 2. What does that group XOR to?',
    answer: 3,
    explain: '2 ^ 3 ^ 2 = 3: the two 2s cancel. The other group, 1 1 5, gives 5. The singles are 3 and 5.',
  },
  {
    id: 'bit-q-xr-self', topic: T, page: 'xor-tricks', kind: 'numeric', difficulty: 'easy',
    title: 'Pairs cancel',
    prompt: 'What is 7 ^ 4 ^ 7 ^ 9 ^ 4?',
    answer: 9,
    explain: 'Reorder: (7 ^ 7) ^ (4 ^ 4) ^ 9 = 0 ^ 0 ^ 9 = 9.',
  },
  {
    id: 'bit-q-xr-missing', topic: T, page: 'xor-tricks', kind: 'numeric', difficulty: 'easy',
    title: 'The missing number',
    prompt: 'The numbers 0 to 5 with one missing are 3 0 5 1 2. XOR 0 … 5 with them. What is left?',
    answer: 4,
    explain: 'Every number that is present appears twice and cancels; 4 appears only in 0 … 5.',
  },
  {
    id: 'bit-q-xr-swap', topic: T, page: 'xor-tricks', kind: 'mcq', difficulty: 'medium',
    title: 'The XOR swap',
    prompt: '`a ^= b; b ^= a; a ^= b;` swaps a and b. When does it go wrong?',
    options: ['When a and b are equal values', 'When a and b are the same variable (the same memory)', 'When a or b is negative', 'Never'],
    answer: 1,
    explain: 'If both names refer to one variable, the first line sets it to x ^ x = 0, and it stays 0. Equal values in two different variables swap fine.',
  },
  {
    id: 'bit-q-xr-thrice', topic: T, page: 'xor-tricks', kind: 'mcq', difficulty: 'medium',
    title: 'One among triples',
    prompt: 'Every number appears three times except one. Why does XORing everything fail?',
    options: ['XOR overflows', 'Three copies XOR to the number itself, so nothing cancels', 'XOR is not commutative', 'It works fine'],
    answer: 1,
    explain: 'x ^ x ^ x = x. Count each bit position instead: the count mod 3 is the single number’s bit.',
  },
  {
    id: 'bit-q-xr-prefix', topic: T, page: 'xor-tricks', kind: 'numeric', difficulty: 'medium',
    title: 'Range from prefixes',
    prompt: 'Prefix XORs are p[3] = 6 and p[7] = 13. What is a[4] ^ a[5] ^ a[6] ^ a[7]?',
    answer: 11,
    explain: 'p[7] ^ p[3] = 13 ^ 6 = 1101 ^ 0110 = 1011 = 11. The shared a[1..3] cancels.',
  },

  /* ── 6. Counting bits ── */
  {
    id: 'bit-q-ask-kern', topic: T, page: 'counting-bits', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: steps left',
    prompt: 'Kernighan’s loop on 108 has reached n = 96 = 1100000. How many more steps until n is 0?',
    answer: 2,
    explain: 'One step per remaining 1 bit: 96 → 64 → 0. So 108 has 4 one bits.',
  },
  {
    id: 'bit-q-ask-table', topic: T, page: 'counting-bits', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: bits[7]',
    prompt: 'bits[3] = 2. What is bits[7]?',
    answer: 3,
    explain: '7 >> 1 = 3 and the dropped bit is 1: bits[7] = bits[3] + 1 = 3. Indeed 7 = 111.',
  },
  {
    id: 'bit-q-ct-pop', topic: T, page: 'counting-bits', kind: 'numeric', difficulty: 'easy',
    title: 'Popcount',
    prompt: 'How many 1 bits does 255 have?',
    answer: 8,
    explain: '255 = 11111111.',
  },
  {
    id: 'bit-q-ct-steps', topic: T, page: 'counting-bits', kind: 'numeric', difficulty: 'medium',
    title: 'How many rounds?',
    prompt: 'How many times does `while (n) { n &= n - 1; c++; }` run for n = 2⁴⁰?',
    answer: 1,
    explain: '2⁴⁰ has a single 1 bit, so one step makes it 0. A loop over all 64 bits would run 64 times.',
  },
  {
    id: 'bit-q-ct-ham', topic: T, page: 'counting-bits', kind: 'numeric', difficulty: 'easy',
    title: 'Hamming distance',
    prompt: 'In how many bit positions do 9 and 14 differ?',
    answer: 3,
    explain: '9 ^ 14 = 1001 ^ 1110 = 0111, which has three 1 bits.',
  },
  {
    id: 'bit-q-ct-table', topic: T, page: 'counting-bits', kind: 'fill', difficulty: 'medium',
    title: 'Complete the table',
    prompt: 'Fill in the bit-count table for 0 … n.',
    code: `
bits = [0] * (n + 1)
for i in range(1, n + 1):
    bits[i] = bits[i [[0]]] + (i [[1]])`,
    lang: 'python',
    blanks: [['>> 1', '>>1', '// 2', '//2'], ['& 1', '&1', '% 2', '%2']],
    explain: 'i >> 1 drops the last bit and is already counted; i & 1 is the bit that was dropped.',
  },
  {
    id: 'bit-q-ct-pairs', topic: T, page: 'counting-bits', kind: 'numeric', difficulty: 'hard',
    title: 'Differing pairs in one column',
    prompt: 'Among 10 numbers, 4 have bit 5 set. How many pairs differ at bit 5?',
    answer: 24,
    explain: 'A pair differs there when one has a 1 and the other a 0: 4 × 6 = 24 pairs.',
  },

  /* ── 7. Subsets as bitmasks ── */
  {
    id: 'bit-q-ask-mask', topic: T, page: 'subsets', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: the next sum',
    prompt: 'Items are 3 5 2 7 (item 0 is 3). Mask 5 = 0101 took {3, 2}. What is the sum for mask 6?',
    answer: 7,
    hint: '6 = 0110: which bits are set?',
    explain: 'Bits 1 and 2 are set, so mask 6 takes items 1 and 2: 5 + 2 = 7.',
  },
  {
    id: 'bit-q-ask-sub', topic: T, page: 'subsets', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: the next submask',
    prompt: 'm = 44 = 00101100 and sub = 40 = 00101000. What is (40 − 1) & 44?',
    answer: 36,
    explain: '39 = 00100111, and & 00101100 = 00100100 = 36. The order is 44, 40, 36, 32, 12, 8, 4, 0.',
  },
  {
    id: 'bit-q-ss-count', topic: T, page: 'subsets', kind: 'numeric', difficulty: 'easy',
    title: 'How many masks?',
    prompt: 'How many masks does `for (mask = 0; mask < (1 << 10); mask++)` visit?',
    answer: 1024,
    explain: '2¹⁰ = 1024: every subset of 10 items, the empty one included.',
  },
  {
    id: 'bit-q-ss-member', topic: T, page: 'subsets', kind: 'mcq', difficulty: 'easy',
    title: 'Is item i in?',
    prompt: 'Which expression is 1 exactly when item i is in the subset `mask`?',
    options: ['mask & i', '(mask >> i) & 1', 'mask | (1 << i)', 'mask ^ i'],
    answer: 1,
    explain: 'Slide bit i down to place 0 and keep only it. `mask & (1 << i)` also works as a true/false test.',
  },
  {
    id: 'bit-q-ss-full', topic: T, page: 'subsets', kind: 'numeric', difficulty: 'easy',
    title: 'The full set',
    prompt: 'With 6 items, what is the mask of the whole set, (1 << 6) − 1?',
    answer: 63,
    explain: '111111 = 63: all six bits set.',
  },
  {
    id: 'bit-q-ss-union', topic: T, page: 'subsets', kind: 'match', difficulty: 'medium',
    title: 'Set operations on masks',
    prompt: 'Match each set operation with its bit operation.',
    left: ['Union of A and B', 'Intersection of A and B', 'A without B', 'Size of A'],
    right: ['A | B', 'A & B', 'A & ~B', 'popcount(A)'],
    explain: 'OR keeps items in either, AND items in both, AND with the inverse removes B’s items, and the size is the number of 1 bits.',
  },
  {
    id: 'bit-q-ss-limit', topic: T, page: 'subsets', kind: 'mcq', difficulty: 'medium',
    title: 'When masks run out',
    prompt: 'Trying every subset with masks is fine up to about which n, for a 1-second limit?',
    options: ['n ≤ 10', 'n ≤ 20 to 25', 'n ≤ 100', 'n ≤ 10⁵'],
    answer: 1,
    explain: '2²⁰ ≈ 10⁶ and 2²⁵ ≈ 3 · 10⁷ are fast; 2⁴⁰ ≈ 10¹² is not. For n up to 40, meet in the middle.',
  },

  /* ── 8. Bit tricks interviewers love ── */
  {
    id: 'bit-q-ask-add', topic: T, page: 'tricks', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: the next round',
    prompt: 'Adding 27 + 15: round 1 gave a ^ b = 20 and carries 22. In round 2, what is 20 ^ 22?',
    answer: 2,
    explain: '10100 ^ 10110 = 00010 = 2, with carries (20 & 22) << 1 = 40. Round 3 gives 2 ^ 40 = 42 and no carry: 42 = 27 + 15.',
  },
  {
    id: 'bit-q-ask-gosper', topic: T, page: 'tricks', kind: 'numeric', difficulty: 'hard',
    title: 'Predict: the next number',
    prompt: 'x = 92 = 1011100 (four 1s) and r = x + (x & −x) = 96 = 1100000. What is the smallest number above 92 with four 1 bits?',
    answer: 99,
    hint: 'r has two 1s; two more go at the very bottom.',
    explain: 'r = 1100000 has two 1s, so two must come back at the bottom: 1100011 = 99.',
  },
  {
    id: 'bit-q-tr-add', topic: T, page: 'tricks', kind: 'mcq', difficulty: 'medium',
    title: 'Why the adder stops',
    prompt: 'In `while (b) { c = (a & b) << 1; a ^= b; b = c; }`, why does b eventually become 0 (for 32-bit values)?',
    options: ['a grows each round', 'Each round the carries move at least one place left, and after 32 places they fall off', 'XOR makes b smaller each round', 'It does not; it can loop forever'],
    answer: 1,
    explain: 'The lowest set bit of the carry moves up every round, so within 32 rounds no carry is left in a 32-bit word. In Python, mask to 32 bits or a negative carry runs forever.',
  },
  {
    id: 'bit-q-tr-gosper', topic: T, page: 'tricks', kind: 'numeric', difficulty: 'medium',
    title: 'Next with as many ones',
    prompt: 'What is the smallest number greater than 6 (= 110) with exactly two 1 bits?',
    answer: 9,
    explain: '7 = 111 has three, 8 = 1000 has one, 9 = 1001 has two.',
  },
  {
    id: 'bit-q-tr-pow4', topic: T, page: 'tricks', kind: 'multi', difficulty: 'medium',
    title: 'Powers of four',
    prompt: 'Which are powers of four? Choose all.',
    options: ['1', '8', '16', '32', '256'],
    answers: [0, 2, 4],
    explain: '1, 16 and 256 have their single 1 bit at an even place (0, 4, 8). 8 and 32 are powers of two at odd places.',
  },
  {
    id: 'bit-q-tr-maxxor', topic: T, page: 'tricks', kind: 'numeric', difficulty: 'medium',
    title: 'Largest XOR of two',
    prompt: 'Among 3 10 5 25 2 8, what is the largest XOR of two of them?',
    answer: 28,
    hint: 'Pair the biggest number with one that differs in its top bits.',
    explain: '25 ^ 5 = 11001 ^ 00101 = 11100 = 28. No pair reaches 29 or more.',
  },
  {
    id: 'bit-q-tr-why', topic: T, page: 'tricks', kind: 'mcq', difficulty: 'medium',
    title: 'Why greedy works for max XOR',
    prompt: 'Why is it safe to make the highest possible bit 1 first, whatever it costs below?',
    options: ['XOR is commutative', 'Bit b is worth more than all lower bits together', 'The trie is balanced', 'Numbers are sorted first'],
    answer: 1,
    explain: '2^b > 2^b − 1 = the sum of all lower places, so one higher 1 beats any choice of lower bits.',
  },

  /* ── Cheatsheet review ── */
  {
    id: 'bit-q-rv-match', topic: T, page: 'cheatsheet', kind: 'match', difficulty: 'medium',
    title: 'Pick the trick',
    prompt: 'Match each task with the trick that solves it.',
    left: ['Is n a power of two?', 'The one number without a pair', 'Every subset of 15 items', 'Count the 1 bits of n', 'XOR of a[l..r], many times'],
    right: ['n & (n − 1) == 0', 'XOR everything', 'Masks 0 … 2¹⁵ − 1', 'n &= n − 1 until 0', 'Prefix XORs'],
    explain: 'Each is one fact from the chapter: one 1 bit, pairs cancel, subsets are numbers, drop the lowest 1, and XOR undoes itself.',
  },
  {
    id: 'bit-q-rv-trick', topic: T, page: 'cheatsheet', kind: 'numeric', difficulty: 'medium',
    title: 'Keep the low bits',
    prompt: 'What is 1000 & ((1 << 4) − 1)?',
    answer: 8,
    explain: '(1 << 4) − 1 = 15 keeps the low 4 bits, which is 1000 mod 16 = 8.',
  },
  {
    id: 'bit-q-rv-bug', topic: T, page: 'cheatsheet', kind: 'mcq', difficulty: 'medium',
    title: 'JavaScript and 64 bits',
    prompt: 'In JavaScript, what is `2 ** 40 | 0`?',
    options: ['2⁴⁰', '0', '−1', '40'],
    answer: 1,
    explain: 'Bitwise operators cut a number to 32 bits first. 2⁴⁰ has no bits in the low 32, so the result is 0. Use BigInt for 64-bit work.',
  },
  {
    id: 'bit-q-rv-order', topic: T, page: 'cheatsheet', kind: 'order', difficulty: 'medium',
    title: 'Two singles, step by step',
    prompt: 'Put the steps for finding the two numbers without a pair in order.',
    items: ['XOR every number to get p ^ q', 'Take low = (p ^ q) & −(p ^ q)', 'Split the numbers by whether they have that bit', 'XOR each group to get p and q'],
    explain: 'The XOR of all is p ^ q; any 1 bit of it separates p from q; each group then holds one single plus whole pairs.',
  },
]
