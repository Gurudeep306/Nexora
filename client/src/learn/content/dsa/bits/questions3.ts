import type { Question } from '../../../questions/types'

const T = 'bits'
const P = 'chapter-test'

/* Bit manipulation — the chapter test: twenty questions over every lesson. */
export const questions3: Question[] = [
  {
    id: 'bit-q-t-read', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'Binary to decimal',
    prompt: 'What is 11010 in decimal?',
    answer: 26,
    explain: '16 + 8 + 2 = 26.',
  },
  {
    id: 'bit-q-t-write', topic: T, page: P, kind: 'text', difficulty: 'easy',
    title: 'Decimal to binary',
    prompt: 'Write 37 in binary, with no leading zeros.',
    accept: ['100101'],
    explain: '37 = 32 + 4 + 1: 100101.',
  },
  {
    id: 'bit-q-t-neg', topic: T, page: P, kind: 'text', difficulty: 'medium',
    title: 'A negative byte',
    prompt: 'Write −3 as an 8-bit two’s complement number.',
    accept: ['11111101'],
    explain: '3 = 00000011; flip to 11111100; add 1: 11111101. Check: −128 + 125 = −3.',
  },
  {
    id: 'bit-q-t-byte', topic: T, page: P, kind: 'numeric', difficulty: 'medium',
    title: 'Read a signed byte',
    prompt: 'The signed byte 10000011 holds which value?',
    answer: -125,
    explain: 'The top bit is −128, the rest give 3: −128 + 3 = −125.',
  },
  {
    id: 'bit-q-t-and', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'AND',
    prompt: 'What is 29 & 15?',
    answer: 13,
    explain: '11101 & 01111 = 01101 = 13. AND with 15 keeps the low 4 bits: 29 mod 16 = 13.',
  },
  {
    id: 'bit-q-t-xor', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'XOR',
    prompt: 'What is 25 ^ 7?',
    answer: 30,
    explain: '11001 ^ 00111 = 11110 = 30.',
  },
  {
    id: 'bit-q-t-not', topic: T, page: P, kind: 'numeric', difficulty: 'medium',
    title: 'NOT of a negative',
    prompt: 'What is ~(−8)?',
    answer: 7,
    explain: '~x = −x − 1 = 8 − 1 = 7.',
  },
  {
    id: 'bit-q-t-shl', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'Left shift',
    prompt: 'What is 3 << 5?',
    answer: 96,
    explain: '3 · 2⁵ = 96.',
  },
  {
    id: 'bit-q-t-shr', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'Right shift',
    prompt: 'What is 1000 >> 4?',
    answer: 62,
    explain: '⌊1000 / 16⌋ = 62.',
  },
  {
    id: 'bit-q-t-set', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'Set a bit',
    prompt: 'What is 16 | (1 << 1)?',
    answer: 18,
    explain: '10000 | 00010 = 10010 = 18.',
  },
  {
    id: 'bit-q-t-clear', topic: T, page: P, kind: 'mcq', difficulty: 'easy',
    title: 'Clear a bit',
    prompt: 'Which expression clears bit i of x and leaves the rest alone?',
    options: ['x | ~(1 << i)', 'x & ~(1 << i)', 'x ^ (1 << i)', 'x & (1 << i)'],
    answer: 1,
    explain: 'AND with a mask that is 0 only at bit i. XOR would set the bit if it were 0, and x & (1 << i) wipes everything else.',
  },
  {
    id: 'bit-q-t-low', topic: T, page: P, kind: 'numeric', difficulty: 'medium',
    title: 'Drop the lowest 1',
    prompt: 'What is 44 & 43?',
    answer: 40,
    explain: '44 = 101100. n & (n − 1) drops the lowest 1 (worth 4): 101000 = 40.',
  },
  {
    id: 'bit-q-t-pow2', topic: T, page: P, kind: 'mcq', difficulty: 'medium',
    title: 'A wrong power-of-two test',
    prompt: '`bool isPow2(int n) { return (n & (n - 1)) == 0; }` gives the wrong answer for which n?',
    options: ['1', '0', '2', '1024'],
    answer: 1,
    explain: '0 & −1 = 0, so it says 0 is a power of two. Add n > 0.',
  },
  {
    id: 'bit-q-t-single', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'The single number',
    prompt: 'Every number in 6 11 4 6 4 appears twice except one. Which?',
    answer: 11,
    explain: 'XOR of all: the 6s and 4s cancel, 11 is left.',
  },
  {
    id: 'bit-q-t-missing', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'The missing number',
    prompt: '0 … 7 with one missing: 7 2 0 5 1 6 3. Which is missing?',
    answer: 4,
    explain: 'XOR 0 … 7 with the list; every present number cancels, 4 is left.',
  },
  {
    id: 'bit-q-t-pop', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'Count the ones',
    prompt: 'How many 1 bits does 1023 have?',
    answer: 10,
    explain: '1023 = 2¹⁰ − 1 = ten ones.',
  },
  {
    id: 'bit-q-t-subsets', topic: T, page: P, kind: 'text', difficulty: 'medium',
    title: 'Which subset?',
    prompt: 'Items are a b c d e, item 0 being a. Which letters does mask 21 take? Write them in item order, with no spaces.',
    accept: ['ace'],
    explain: '21 = 10101: bits 0, 2 and 4, which are a, c and e.',
  },
  {
    id: 'bit-q-t-submask', topic: T, page: P, kind: 'numeric', difficulty: 'medium',
    title: 'How many submasks?',
    prompt: 'How many submasks does m = 0b10110 have, counting m itself and 0?',
    answer: 8,
    explain: 'm has 3 set bits, each in or out: 2³ = 8.',
  },
  {
    id: 'bit-q-t-add', topic: T, page: P, kind: 'numeric', difficulty: 'medium',
    title: 'One adder round',
    prompt: 'Adding 6 + 3 without +: what is the carry (6 & 3) << 1 in the first round?',
    answer: 4,
    explain: '110 & 011 = 010; shifted left, 100 = 4. And 6 ^ 3 = 5; next round 5 + 4 gives 1 with carry 8, then 9.',
  },
  {
    id: 'bit-q-t-fill', topic: T, page: P, kind: 'fill', difficulty: 'medium',
    title: 'Complete the submask loop',
    prompt: 'Complete the loop that visits every submask of m, from m down to 0.',
    code: `
for (int sub = m; ; sub = (sub [[0]]) & [[1]]) {
    visit(sub);
    if (sub == 0) break;
}`,
    lang: 'cpp',
    blanks: [['- 1', '-1'], ['m']],
    explain: 'Subtract 1 to flip the low bits, then AND with m to keep only bits m has.',
  },
]
