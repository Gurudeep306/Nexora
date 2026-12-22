import type { PlUnit } from '../curriculum'

/** The path, stage 2 (docs/languages/PLAN.md §3): its stops in order. */
const stage: PlUnit = {
  id: 'values',
  order: 2,
  title: 'Values',
  summary: 'What a program works with: names, numbers, bits, text and input.',
  topics: [
    {
      id: 'pl-variables',
      title: 'Variables, values and types',
      blurb: 'A variable is a named box in memory: declaring, assigning and reassigning, static and dynamic typing, type inference, constants and naming rules.',
    },
    {
      id: 'pl-numbers',
      title: 'Numbers and arithmetic',
      blurb: 'Integer sizes and overflow, floating point and its rounding, integer division and % with negatives, precedence and conversions between number types.',
    },
    {
      id: 'pl-bits',
      title: 'Bits and bitwise operators',
      blurb: 'Numbers as rows of bits: and, or, xor, not, shifts, and the masks built from them.',
    },
    {
      id: 'pl-text',
      title: 'Characters and strings',
      blurb: 'Characters and their codes, Unicode and UTF-8, string literals and escapes, joining and formatting, and why strings are immutable in most languages.',
    },
    {
      id: 'pl-input-output',
      title: 'Reading input and printing output',
      blurb: 'Reading lines and numbers from standard input, formatted printing, and fast input for programs judged online.',
    },
  ],
}
export default stage
