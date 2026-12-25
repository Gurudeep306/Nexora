import type { Block, Page } from '../../../types'
import { divisibility as oldDivisibility, extendedEuclid, gcdLcm as oldGcd, primes as oldPrimes } from './pages1'
import { divisorFunctions as oldDivisor, fastPower as oldFastPower, modularArithmetic as oldModular, sieve } from './pages2'
import { crt, modularInverse as oldInverse } from './pages3'
import { cheatsheet as oldCheatsheet, numberPatterns } from './pages4'

/*
  Math, lesson format 2 (docs/dsa/LESSON-FORMAT.md), lessons 1–7.
  The short visible layer is new; the earlier, longer pages live on, folded
  under "Go deeper". Code blocks that were already verified are reused.
*/

/** An earlier page's teaching, folded under "Go deeper" (without its checks, practice lists and any block shown above). */
export const fold = (title: string, p: Page, shown: Block[] = []): Block => ({
  t: 'deeper',
  title,
  blocks: p.blocks.filter((b) => b.t !== 'check' && b.t !== 'practice' && !shown.includes(b)),
})

/** A block of an earlier page, found by its kind and title. */
export const blockOf = (p: Page, t: Block['t'], title: string): Block => {
  const b = p.blocks.find((x) => x.t === t && 'title' in x && x.title === title)
  if (!b) throw new Error(`no ${t} block "${title}" on ${p.id}`)
  return b
}

/* ───────────────────────── 1. Digits and divisibility ───────────────────────── */

const countCode = blockOf(oldDivisibility, 'code', 'Count multiples of k in [L, R] (any signs, k > 0)')

export const divisibility: Page = {
  id: 'divisibility',
  title: 'Digits and divisibility',
  summary: 'What / and % really do, counting multiples with one division, and digits as remainders.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'How many numbers between 7 and 23 are divisible by 4? You could test all 17. One division answers it for 7 to 23, and just as fast for 7 to 7 billion.',
    },
    {
      t: 'why',
      problem: 'A bus leaves every 4 minutes. How many buses leave between minute 7 and minute 23?',
      first: 'Go through the minutes one by one and test each.',
      hurts: 'That is 17 tests here. For a range up to 7 billion it is 7 billion tests, for one small question.',
      idea: 'Multiples are **evenly spaced**. Up to minute 23 there are 23 ÷ 4 = 5 of them, rounded down. One division counts them all.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Divisible', md: '20 is divisible by 4, since nothing is left over.' },
        { term: 'Multiple', md: '4, 8, 12, … are the multiples of 4.' },
        { term: 'Quotient', md: 'How many whole times it fits: 23 = **5** · 4 + 3.' },
        { term: 'Remainder', md: 'What is left over: the 3 in that line.' },
        { term: '⌊x⌋', md: 'Round down: ⌊5.75⌋ = 5.' },
        { term: 'mod', md: 'Take the remainder: 23 mod 4 = 3. In code, `23 % 4`.' },
      ],
    },
    { t: 'viz', algo: 'math-buses', caption: 'Make the hour longer: the number of divisions stays the same.' },
    {
      t: 'think',
      items: [
        { ask: 'I could test every number from 7 to 23. What is wrong with that?', md: 'Nothing, for 17 numbers. For a range up to a billion I would do the same boring step a billion times. Boring steps have a **pattern**.' },
        { ask: 'What is the pattern?', md: 'The multiples stand at equal distances: 4, 8, 12, … So how many fit up to 23 is one division.' },
        { ask: 'But my range does not begin at 1.', md: 'Then count too many on purpose: all up to R. Afterwards take away those before L.' },
        { ask: 'Is L itself still wanted?', md: 'Yes. So take away only the ones up to L − 1. Off-by-one errors begin here, so ask this each time.' },
        { ask: 'Where else does this help?', md: 'Whenever "from L to R" is hard and "up to X" is easy. Prefix sums use the same thought.' },
      ],
    },
    {
      t: 'viz',
      algo: 'math-div-count',
      caption: 'Count the multiples up to R, then take away the ones below L.',
      ask: [{ at: 'all', nth: 2, q: 'math-q-ask-div-count' }],
    },
    {
      t: 'md',
      md: 'Every integer a splits as `a = q·b + r` with `0 ≤ r < b`. Up to R there are `⌊R/k⌋` multiples of k, so a range [L, R] holds `⌊R/k⌋ − ⌊(L−1)/k⌋`. Careful with negatives: C++, Java, JS and C round `/` toward zero, so `-7 % 3` is `-1` there but `2` in Python. Write `((a % m) + m) % m` to get the usual remainder.',
    },
    {
      t: 'steps',
      title: 'By hand: multiples of 4 from 7 to 23',
      items: [
        { title: 'Up to 23', md: '⌊23 / 4⌋ = 5. They are 4, 8, 12, 16, 20.' },
        { title: 'Which are too early?', md: 'Those up to 6, because 7 itself still belongs to the range.' },
        { title: 'Up to 6', md: '⌊6 / 4⌋ = 1. That is the 4.' },
        { title: 'Take away', md: '5 − 1 = 4: the numbers 8, 12, 16, 20.' },
      ],
    },
    {
      t: 'idea',
      md: '**Counting by division: ⌊R/k⌋ multiples of k lie in 1…R.**',
      points: ['n % 10 is the last digit, n / 10 drops it', 'A number mod 9 equals its digit sum mod 9', 'Huge numbers as strings: r = (10·r + digit) mod m'],
    },
    countCode,
    {
      t: 'complexity',
      title: 'Costs on this page',
      rows: [
        { op: 'Count multiples in [L, R]', time: 'O(1)' },
        { op: 'Digits of n, digit sum', time: 'O(log₁₀ n)' },
        { op: 'A huge decimal string mod m', time: 'O(length)' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A range',
          ask: 'How many numbers from 10 to 50 are divisible by 6?',
          work: ['50 ÷ 6 = 8, rounded down.', 'Before 10: 9 ÷ 6 = 1.', '8 − 1.'],
          answer: '7: from 12 to 48',
        },
        {
          title: 'Digits',
          ask: 'Add the digits of 5,283 with % and /.',
          work: ['5283 % 10 = 3, go on with 528.', '8, then 52. 2, then 5. 5, then 0.', '3 + 8 + 2 + 5.'],
          answer: '18, and so 5,283 is divisible by 9',
        },
        {
          title: 'A very long number',
          ask: 'Is the remainder of 123456 after 7 reachable while reading one digit at a time?',
          work: ['r = 1; 12 → 5; 53 → 4; 44 → 2; 25 → 4; 46 → 4.', 'Each time: 10 · r + next digit, then mod 7.'],
          answer: 'yes, it is 4',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Clocks', md: '50 hours from now is 2 hours later on the clock, because 50 mod 24 = 2.' },
        { place: 'Pages', md: '95 results with 10 on each page need 9 full pages and one more for the remainder.' },
        { place: 'Check digits', md: 'Card numbers carry a last digit chosen so that a certain sum is divisible by 10. A typing mistake shows at once.' },
      ],
    },
    {
      t: 'check',
      title: 'Check yourself',
      ids: ['math-q-div-count', 'math-q-div-java-mod', 'math-q-div-python-floor', 'math-q-div-ceil-fill', 'math-q-div-rules', 'math-q-div-11', 'math-q-div-pow10', 'math-q-div-lang-match'],
    },
    fold('Division, remainders and congruences, in full', oldDivisibility, [countCode]),
    fold('Digits, bases, square roots and big numbers', numberPatterns),
    {
      t: 'deeper',
      title: 'More questions on number patterns',
      blocks: [{ t: 'check', ids: ['math-q-pat-isqrt-float', 'math-q-pat-mod16', 'math-q-pat-base-neg2', 'math-q-pat-floor-sum', 'math-q-pat-blocks', 'math-q-pat-block-end', 'math-q-pat-gcd-sum', 'math-q-pat-overflow-fill', 'math-q-pat-mul-array', 'math-q-pat-digit9'] }],
    },
  ],
}

/* ───────────────────────── 2. GCD and LCM ───────────────────────── */

const euclidCode = blockOf(oldGcd, 'code', 'Euclid’s algorithm, iterative and recursive')
const lcmCode = blockOf(oldGcd, 'code', 'lcm without overflow, and gcd / lcm of an array')

export const gcdLcm: Page = {
  id: 'gcd-lcm',
  title: 'GCD and LCM',
  summary: 'Euclid’s algorithm in a few lines, why it takes only O(log n) steps, and the LCM without overflow.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'Tiles of size 1071 by 462: what is the largest square that fits both sides exactly? Listing divisors is slow. A 2,300-year-old trick needs three divisions.',
    },
    {
      t: 'why',
      problem: 'A floor of 1071 by 462 cm has to be covered with equal square tiles, without cutting any. How large can a tile be?',
      first: 'Try each size from 462 downwards until one divides both sides.',
      hurts: 'Here it takes 442 tries. With sides of 18 digits you would never finish.',
      idea: 'Lay the largest squares you can, 462 by 462. A strip is left over. A tile that fits the whole floor also fits **that strip**, so the problem has become smaller.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Divisor', md: 'A number that divides another without a remainder.' },
        { term: 'GCD', md: 'The greatest common divisor: the largest number that divides both.' },
        { term: 'LCM', md: 'The least common multiple: the smallest number that both divide.' },
        { term: 'Coprime', md: 'Two numbers whose GCD is 1, such as 8 and 15.' },
      ],
    },
    { t: 'viz', algo: 'math-gcd-tiles', caption: 'Each strip that is left is a smaller floor with the same answer.' },
    {
      t: 'think',
      items: [
        { ask: 'What would I try first?', md: 'Every tile size from 462 down to 1, until one fits both sides. It works, and may take 462 tries.' },
        { ask: 'Can I make the problem smaller, with the same answer?', md: 'Lay full squares of 462 along the floor. A tile that fits the whole floor also fits the strip that is left.' },
        { ask: 'And the other way round?', md: 'A tile that fits the strip and the 462 also fits the whole floor. So **no answer is lost and none is added**.' },
        { ask: 'So what do I do with the strip?', md: 'Ask the same question again: 462 by 147. The sizes fall fast.' },
        { ask: 'When do I stop?', md: 'When nothing is left over. Then the short side itself is the tile. Look for this step elsewhere: a smaller problem with the same answer.' },
      ],
    },
    {
      t: 'viz',
      algo: 'math-gcd-euclid',
      caption: 'Replace (a, b) by (b, a mod b) until b is 0.',
      ask: [{ at: 'loop', nth: 2, q: 'math-q-ask-gcd' }],
    },
    {
      t: 'md',
      md: 'Any number dividing a and b also divides `a mod b = a − q·b`, and back again. So `gcd(a, b) = gcd(b, a mod b)`, and `gcd(a, 0) = a`. The remainder at least halves every two steps, so Euclid takes O(log min(a, b)) steps. The LCM follows: `lcm(a, b) = a / gcd(a, b) × b`. Divide first, or the product can overflow.',
    },
    {
      t: 'steps',
      title: 'By hand: gcd(1071, 462)',
      items: [
        { title: '1071 mod 462', md: 'Two squares fit, and 147 is left. The pair is now (462, 147).' },
        { title: '462 mod 147', md: '3 · 147 = 441, and 21 is left. The pair is (147, 21).' },
        { title: '147 mod 21', md: '7 · 21 = 147, and 0 is left. The pair is (21, 0).' },
        { title: 'Read the answer', md: 'The tile is 21 cm. Check: 1071 = 51 · 21 and 462 = 22 · 21.' },
      ],
    },
    {
      t: 'idea',
      md: '**gcd(a, b) = gcd(b, a mod b): the pair shrinks fast and the answer never changes.**',
      points: ['Stop when b = 0; the answer is a', 'lcm = a / gcd × b, dividing first', 'gcd of many numbers: fold it, gcd(gcd(a, b), c)'],
    },
    euclidCode,
    lcmCode,
    blockOf(oldGcd, 'complexity', 'GCD and LCM'),
    {
      t: 'examples',
      items: [
        {
          title: 'Two numbers',
          ask: 'gcd(84, 30) by Euclid.',
          work: ['84 mod 30 = 24.', '30 mod 24 = 6.', '24 mod 6 = 0.'],
          answer: '6',
        },
        {
          title: 'Two buses',
          ask: 'One bus comes every 12 minutes, one every 18. Both are here now. When are they together again?',
          work: ['That is the lcm. gcd(12, 18) = 6.', '12 / 6 · 18 = 36.'],
          answer: 'in 36 minutes',
        },
        {
          title: 'Shorten a fraction',
          ask: 'Write 91/156 as simply as possible.',
          work: ['156 mod 91 = 65. 91 mod 65 = 26.', '65 mod 26 = 13. 26 mod 13 = 0.', 'Divide both by 13.'],
          answer: '7/12',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Making fractions simple', md: '462/1071 becomes 22/51 when both are divided by the GCD.' },
        { place: 'Two bells', md: 'One rings every 12 minutes, one every 18. They ring together every LCM = 36 minutes.' },
        { place: 'Screen sizes', md: '1920 × 1080 is called 16:9, because the GCD is 120.' },
        { place: 'Secure websites', md: 'Making RSA keys needs numbers that are coprime, and this method tests it.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['math-q-gcd-trace', 'math-q-gcd-lcm', 'math-q-gcd-overflow', 'math-q-gcd-worst', 'math-q-gcd-identities', 'math-q-gcd-fold', 'math-q-gcd-binary-order', 'math-q-gcd-steps'] },
    fold('Euclid’s algorithm, in full: proofs, identities and binary GCD', oldGcd, [euclidCode, lcmCode, blockOf(oldGcd, 'complexity', 'GCD and LCM')]),
  ],
}

/* ───────────────────────── 3. Primes and the sieve ───────────────────────── */

const sieveCode = blockOf(sieve, 'code', 'Sieve of Eratosthenes — all primes ≤ n')
const trialCode = blockOf(oldPrimes, 'code', 'Primality by trial division (6k ± 1), O(√n)')

export const primes: Page = {
  id: 'primes',
  title: 'Primes and the sieve',
  summary: 'Test one number in O(√n); find every prime up to n at once with the sieve of Eratosthenes.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Is 97 prime? You only need to try divisors up to 9. Which numbers up to a million are prime? Testing each would be slow; crossing out multiples finds them all at once.',
    },
    {
      t: 'why',
      problem: 'You need all prime numbers up to ten lakh, for many questions that will follow.',
      first: 'Take each number and test whether something divides it.',
      hurts: 'Even when you stop at the square root, that is up to 1,000 divisions for each of ten lakh numbers.',
      idea: `Turn it around. Don't ask each number who divides it. Let **each prime cross out its multiples**. What nobody crosses out is prime.`,
    },
    {
      t: 'terms',
      items: [
        { term: 'Prime', md: 'A number above 1 that only 1 and itself divide: 2, 3, 5, 7, …' },
        { term: 'Composite', md: 'A number that splits into smaller ones: 12 = 3 · 4.' },
        { term: '√n', md: 'The square root: the number that times itself gives n. √100 = 10.' },
        { term: 'Sieve', md: 'A net that lets composites fall through and keeps the primes.' },
      ],
    },
    { t: 'viz', algo: 'math-chairs', caption: 'Try 12, 13, 25 and 29. When can you stop?' },
    {
      t: 'think',
      items: [
        { ask: 'How do I show that 97 is prime?', md: 'I must show that **no** number divides it. At first sight that means trying 2 to 96.' },
        { ask: 'Do I really need the large ones?', md: 'If 97 = a · b, one of the two is small. Both can’t be above √97, or the product would be too large.' },
        { ask: 'So which ones do I try?', md: 'Those with d · d ≤ 97: up to 9. If no small partner exists, no large one does either.' },
        { ask: 'Now I need all primes up to a million. The same for each?', md: 'Then I would divide by 2 half a million times, and learn little. Turn it round: let 2 cross out **its** multiples.' },
        { ask: 'What does that save?', md: 'No division at all, and each number is touched only a few times. Don’t ask each number for its divisors. Ask each divisor for its numbers.' },
      ],
    },
    {
      t: 'viz',
      algo: 'math-sieve-eratosthenes',
      caption: 'Each prime crosses out its multiples, starting from its square.',
      ask: [{ at: 'cross', nth: 1, q: 'math-q-ask-sieve' }],
    },
    {
      t: 'md',
      md: 'If n = a·b with a ≤ b, then a ≤ √n. So **trial division** tries d = 2, 3, … while `d·d ≤ n`: O(√n). For many numbers, the **sieve** starts with all of 2…n marked prime. Each number still marked when we reach it is prime, and it crosses out p², p² + p, …; smaller multiples were crossed by a smaller prime. Total work: O(n log log n), almost linear.',
    },
    {
      t: 'steps',
      title: 'By hand: all primes up to 30',
      items: [
        { title: '2 is prime', md: 'Cross out 4, 6, 8, …, 30.' },
        { title: '3 is prime', md: 'Start at 9, since 6 has gone already: 9, 15, 21, 27.' },
        { title: '5 is prime', md: 'Start at 25. That is the only new one.' },
        { title: '7 · 7 = 49', md: 'It is above 30, so stop crossing out.' },
        { title: 'What is left', md: '2, 3, 5, 7, 11, 13, 17, 19, 23, 29: ten primes, and not one division.' },
      ],
    },
    {
      t: 'idea',
      md: '**A composite n has a prime factor ≤ √n.**',
      points: ['One number: trial division, O(√n)', 'All numbers up to n: the sieve, O(n log log n)', '1 is not prime; 2 is the only even prime'],
    },
    trialCode,
    sieveCode,
    {
      t: 'examples',
      items: [
        {
          title: 'Is it prime?',
          ask: 'Is 91 prime?',
          work: ['Try 2, 3, 5: no.', '7 · 13 = 91.'],
          answer: 'no; it only looks like one',
        },
        {
          title: 'How far?',
          ask: 'Up to which number must you try, to show that 211 is prime?',
          work: ['14 · 14 = 196, and 15 · 15 = 225.', 'So the primes 2, 3, 5, 7, 11, 13.'],
          answer: 'up to 14, and 211 is prime',
        },
        {
          title: 'In the sieve',
          ask: 'Which numbers up to 50 are crossed out **first** by 5?',
          work: ['Start at 25. Then 30, 35, 40, 45, 50.', '30, 40, 50 went with 2, and 45 with 3.'],
          answer: 'only 25 and 35',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'The lock in the browser', md: 'RSA keys are built from two huge primes. Multiplying them is easy, splitting the result is not.' },
        { place: 'Hash tables', md: 'Table sizes are often prime, so that patterns in the keys spread out better.' },
        { place: 'Cicadas', md: 'Some of these insects come out every 13 or 17 years. One idea is that primes rarely meet the cycles of their enemies.' },
      ],
    },
    {
      t: 'check',
      title: 'Check yourself',
      ids: ['math-q-prime-sqrt', 'math-q-prime-one', 'math-q-sieve-start', 'math-q-sieve-cross-count', 'math-q-prime-unique', 'math-q-prime-many', 'math-q-sieve-fill', 'math-q-sieve-memory'],
    },
    fold('Primes in full: unique factorisation, Miller–Rabin and Pollard rho', oldPrimes, [trialCode]),
    fold('Sieves in full: why n log log n, odd-only, linear and segmented', sieve, [sieveCode]),
    {
      t: 'deeper',
      title: 'More questions on primes and sieves',
      blocks: [{ t: 'check', ids: ['math-q-prime-euclid', 'math-q-prime-leftover', 'math-q-prime-count', 'math-q-prime-carmichael', 'math-q-sieve-segment-start', 'math-q-sieve-match'] }],
    },
  ],
}

/* ───────────────────────── 4. Factorisation and the SPF sieve ───────────────────────── */

const spfCode = blockOf(oldCheatsheet, 'code', 'Smallest-prime-factor sieve, factorisation, φ, number of divisors')

export const divisorFunctions: Page = {
  id: 'divisor-functions',
  title: 'Factorisation and the smallest-prime-factor sieve',
  summary: 'Store each number’s smallest prime factor once; then factorise any x in O(log x) and read off its divisors and φ.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'You must factorise a million numbers, each below a million. Trial division costs up to 1,000 steps each. One extra table makes each factorisation take about 20.',
    },
    {
      t: 'why',
      problem: 'You must split a million numbers into primes, one after the other.',
      first: 'For each number, try 2, 3, 5 and so on until it is split.',
      hurts: 'Up to 1,000 tries for each number is about 100 crore steps, and you find the same small primes again and again.',
      idea: 'The sieve already knows who crossed out each number. **Write that name down.** Then splitting a number is only reading: take its smallest prime, divide, and look again.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Prime factorisation', md: 'A number written as primes multiplied: 60 = 2 · 2 · 3 · 5.' },
        { term: 'spf[x]', md: 'The smallest prime factor of x. spf[60] = 2 and spf[15] = 3.' },
        { term: 'Exponent', md: 'How often a prime occurs: 60 = 2² · 3 · 5, so 2 has exponent 2.' },
        { term: 'φ(n)', md: 'How many numbers from 1 to n share no factor with n.' },
      ],
    },
    { t: 'viz', algo: 'math-lockers', caption: 'Which lockers stay open? Try 24 and look for a pattern.' },
    {
      t: 'think',
      items: [
        { ask: 'How do I count the divisors of 60?', md: 'Try them in pairs: 1 · 60, 2 · 30, 3 · 20, … up to √60. That is fine for one number.' },
        { ask: 'And for a million numbers?', md: 'Then it is too slow. What do I need to know about each number? Only its **primes**. All else follows from them.' },
        { ask: 'Do I need all primes at once?', md: 'No. One is enough: divide by it, and a smaller number is left. For that one the same question is answered already.' },
        { ask: 'Who can tell me one prime of each number?', md: 'The sieve. When it crosses out x it knows by whom. So don’t write only "crossed out", write **who did it**.' },
        { ask: 'And the divisors?', md: 'A divisor takes some of each prime: 2 zero to two times, 3 zero to one time. Independent choices are multiplied.' },
      ],
    },
    {
      t: 'viz',
      algo: 'math-sieve-spf',
      caption: 'Build spf[] once, then factorise by jumping x → x / spf[x].',
      ask: [{ at: 'div', nth: 1, q: 'math-q-ask-spf' }],
    },
    {
      t: 'md',
      md: 'Run the sieve, but let each prime write itself into the empty cells it reaches: `spf[x]` is then the **smallest prime factor** of x. To factorise x, output `spf[x]` and jump to `x / spf[x]`. x at least halves each time, so it takes O(log x) steps. From `n = p₁^e₁ · … · pₖ^eₖ` you get the number of divisors `(e₁+1)…(eₖ+1)` and Euler’s φ.',
    },
    {
      t: 'steps',
      title: 'By hand: everything about 60',
      items: [
        { title: 'Jump', md: 'spf[60] = 2, go to 30. spf[30] = 2, go to 15. spf[15] = 3, go to 5. spf[5] = 5, go to 1.' },
        { title: 'Factorisation', md: '60 = 2² · 3¹ · 5¹, after 4 jumps.' },
        { title: 'Number of divisors', md: 'Take 2 zero, one or two times; 3 none or once; 5 none or once: 3 · 2 · 2 = 12.' },
        { title: 'Euler’s φ', md: '60 · ½ · ⅔ · ⅘ = 16 numbers up to 60 share no factor with it.' },
      ],
    },
    {
      t: 'idea',
      md: '**Build spf[] once in O(n log log n); then every factorisation is O(log x).**',
      points: ['d(n) = product of (exponent + 1)', 'φ(n) = n · product of (1 − 1/p)', 'Divisors come in pairs d and n/d, so list them up to √n'],
    },
    spfCode,
    blockOf(oldDivisor, 'complexity', 'Divisor functions at a glance'),
    {
      t: 'examples',
      items: [
        {
          title: 'How many divisors?',
          ask: 'How many divisors has 72?',
          work: ['72 = 2³ · 3².', '(3 + 1) · (2 + 1).'],
          answer: '12',
        },
        {
          title: 'Jump with the table',
          ask: 'spf[84] = 2, spf[42] = 2, spf[21] = 3, spf[7] = 7. Factorise 84.',
          work: ['84 → 42 → 21 → 7 → 1.'],
          answer: '2² · 3 · 7 in 4 jumps',
        },
        {
          title: 'Three divisors',
          ask: 'Which numbers up to 50 have exactly 3 divisors?',
          work: ['3 = 2 + 1, so there is one prime, with exponent 2.', '4, 9, 25, 49.'],
          answer: 'the squares of primes: 4, 9, 25, 49',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Arranging chairs', md: '60 chairs can stand in equal rows in 12 ways, one for each divisor.' },
        { place: 'Why an hour has 60 minutes', md: '60 has many divisors, so halves, thirds, quarters and fifths all come out whole.' },
        { place: 'Cryptography', md: 'RSA uses φ(n) to make the secret key from the public one.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['math-q-sieve-spf-array', 'math-q-phi-dcount', 'math-q-phi-totient', 'math-q-phi-sigma', 'math-q-phi-three-divisors', 'math-q-phi-maxdiv', 'math-q-sieve-linear-pair'] },
    fold('Divisor counts, sums and Euler’s φ, in full', oldDivisor, [blockOf(oldDivisor, 'complexity', 'Divisor functions at a glance')]),
    {
      t: 'deeper',
      title: 'More questions on divisor functions',
      blocks: [{ t: 'check', ids: ['math-q-phi-sum-divisors', 'math-q-phi-multiplicative', 'math-q-phi-sieve-fill'] }],
    },
  ],
}

/* ───────────────────────── 5. Modular arithmetic ───────────────────────── */

const safeCode = blockOf(oldModular, 'code', 'Safe add, subtract, multiply, normalise (m < 2³¹)')

export const modularArithmetic: Page = {
  id: 'modular-arithmetic',
  title: 'Modular arithmetic',
  summary: 'Answers “mod 10⁹ + 7”: which operations you may take mod at every step, and the overflow traps.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'The number of paths in a large grid has hundreds of digits, so problems ask for it “mod 10⁹ + 7”. You cannot compute the huge number first. You take the remainder at every step, and that is allowed.',
    },
    {
      t: 'why',
      problem: 'The number of paths through a large grid has hundreds of digits. The problem asks only for the remainder after dividing by 10⁹ + 7.',
      first: 'Compute the whole number, and take the remainder at the end.',
      hurts: 'It does not fit in 64 bits. It overflows, and the remainder of a broken number is worthless.',
      idea: 'A clock never shows hour 1,000. It turns back to the start each time, and still shows the right hour. So take the remainder **at every step**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Modulus', md: 'The number you divide by, m. For a clock it is 12 or 24.' },
        { term: 'a ≡ b (mod m)', md: 'a and b leave the same remainder: 17 ≡ 5 (mod 12).' },
        { term: '10⁹ + 7', md: 'A prime that is popular in problems. Two remainders below it multiply safely in 64 bits.' },
        { term: 'Overflow', md: 'A result too large for its box in memory. It comes out wrong, often with no warning.' },
      ],
    },
    { t: 'viz', algo: 'math-mod-week', caption: 'Whole weeks change nothing; only the remainder moves you.' },
    {
      t: 'think',
      items: [
        { ask: 'What day is it in 1,000 days?', md: 'Nobody counts 1,000 days. Whole weeks bring me back to the same day, so I throw them away.' },
        { ask: 'May I throw them away **before** I calculate?', md: 'Say a number is some weeks plus a rest. If I add or multiply, the weeks only make more whole weeks. The rest alone decides.' },
        { ask: 'What does that give me?', md: 'I never need the huge number. After each step I keep the rest, and it stays below m.' },
        { ask: 'Does this work for every operation?', md: 'Test it. Plus, minus, times: yes. Division: 8 / 2 = 4, but 8 mod 6 = 2, and 2 / 2 = 1. No. So division needs its own idea.' },
      ],
    },
    {
      t: 'viz',
      algo: 'math-mod-fermat',
      caption: 'Multiplying 1…6 by 3 mod 7 only reshuffles them. That is Fermat’s little theorem.',
      ask: [{ at: 'mul', nth: 6, q: 'math-q-ask-fermat' }],
    },
    {
      t: 'md',
      md: 'Adding, subtracting and multiplying all respect remainders: `(a·b) mod m = ((a mod m)·(b mod m)) mod m`. So reduce after every operation. Two traps: after subtracting, add m before taking mod, so the result is never negative; and multiply in 64 bits, since two numbers below 10⁹ + 7 give a product near 10¹⁸. Division is different: you need an inverse (lesson 7).',
    },
    {
      t: 'steps',
      title: 'By hand: 48 · 37 mod 7, in two ways',
      items: [
        { title: 'The long way', md: '48 · 37 = 1776. Then 1776 = 253 · 7 + 5, so the answer is 5.' },
        { title: 'Reduce first', md: '48 mod 7 = 6 and 37 mod 7 = 2.' },
        { title: 'Multiply the small ones', md: '6 · 2 = 12, and 12 mod 7 = 5. The same answer, with small numbers.' },
        { title: 'Subtracting: 2 − 6', md: 'That is −4. Add 7 and get 3, a proper remainder.' },
      ],
    },
    {
      t: 'idea',
      md: '**Add, subtract, multiply: reduce at every step. Never divide directly.**',
      points: ['(a − b + m) % m keeps it non-negative', 'Multiply in 64-bit (long long, long, BigInt)', 'Fermat: aᵖ⁻¹ ≡ 1 (mod p) when p is prime and p ∤ a'],
    },
    safeCode,
    blockOf(oldModular, 'complexity', 'Costs of modular operations'),
    {
      t: 'examples',
      items: [
        {
          title: 'The last digit',
          ask: 'What is the last digit of 1234 · 5678?',
          work: ['The last digit is mod 10.', '4 · 8 = 32.'],
          answer: '2',
        },
        {
          title: 'The clock',
          ask: 'It is 10 o’clock. What does a 12-hour clock show after 100 hours?',
          work: ['100 mod 12 = 4.', '10 + 4 = 14, and 14 mod 12 = 2.'],
          answer: '2 o’clock',
        },
        {
          title: 'Below zero',
          ask: 'What is (3 − 8) mod 7, as a number from 0 to 6?',
          work: ['−5 is not allowed as an answer.', '−5 + 7.'],
          answer: '2',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Days of the week', md: '100 days after a Thursday: 100 mod 7 = 2, so it is a Saturday.' },
        { place: 'Hash tables', md: 'A huge hash becomes a place in the table by `hash % size`.' },
        { place: 'Turn by turn', md: '`(player + 1) % 4` moves on to the next of four players, and from the last to the first.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['math-q-mod-neg', 'math-q-mod-overflow', 'math-q-mod-cancel', 'math-q-mod-last-digit', 'math-q-mod-fermat', 'math-q-mod-why-prime', 'math-q-mod-carmichael', 'math-q-mod-fill-norm'] },
    fold('Modular arithmetic in full: overflow, 10⁹ + 7, Fermat and Euler', oldModular, [safeCode, blockOf(oldModular, 'complexity', 'Costs of modular operations')]),
  ],
}

/* ───────────────────────── 6. Fast power ───────────────────────── */

const powCode = blockOf(oldFastPower, 'code', 'Modular power for any 64-bit modulus')

export const fastPower: Page = {
  id: 'fast-power',
  title: 'Fast power',
  summary: 'aᵇ mod m in O(log b) multiplications by reading b in binary; the same trick powers matrices.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'Compute 3¹⁰¹⁸ mod 10⁹ + 7. Multiplying by 3 a quintillion times would take decades. Squaring does it in about 60 steps.',
    },
    {
      t: 'why',
      problem: 'You need 3 to the power 10¹⁸, as a remainder.',
      first: 'Multiply by 3 again and again.',
      hurts: 'At a hundred crore multiplications each second, it takes more than 30 years.',
      idea: 'From 3⁸ you get 3¹⁶ with **one** multiplication: square it. Each squaring doubles the exponent, so 60 squarings reach beyond 10¹⁸.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Base and exponent', md: 'In 3¹³ the base is 3 and the exponent is 13.' },
        { term: 'Squaring', md: 'Multiplying a number by itself: (a⁴)² = a⁸.' },
        { term: 'Binary', md: 'A number as a sum of 1, 2, 4, 8, …: 13 = 8 + 4 + 1.' },
      ],
    },
    { t: 'viz', algo: 'math-doubling', caption: 'Change 13 to 31 and to 16. How many rows are needed?' },
    {
      t: 'think',
      items: [
        { ask: 'Must I really multiply by 3 again and again?', md: 'That uses each result only once. I have 3⁴ on my paper. What can I make from it with **one** step?' },
        { ask: 'What is the largest jump?', md: 'Multiply it by itself: 3⁸. The exponent has doubled. After 60 jumps it is above 10¹⁸.' },
        { ask: 'But I need 3¹³, and 13 is not on my way.', md: 'I pass 1, 2, 4, 8. And 13 = 8 + 4 + 1. So I pick up these three on the way and multiply them.' },
        { ask: 'How do I know which ones to pick?', md: 'Every number is a sum of different powers of two, in one way. That is its **binary** form: 1101.' },
        { ask: 'What is the thought behind it?', md: 'Reuse what you have. Doubling reaches far in few steps: the same is behind binary search and merge sort.' },
      ],
    },
    {
      t: 'viz',
      algo: 'math-pow-binary',
      caption: 'Read the exponent bit by bit; square the base each round.',
      ask: [{ at: 'bit', nth: 1, q: 'math-q-ask-pow' }],
    },
    {
      t: 'md',
      md: 'Write b in binary: 13 = 8 + 4 + 1, so a¹³ = a⁸ · a⁴ · a¹. Keep `base` = a, a², a⁴, a⁸, … by squaring each round. When the current bit of b is 1, multiply `base` into the result. A b of 60 bits takes 60 rounds: O(log b). The same loop works for anything you can multiply, such as matrices, which gives the n-th Fibonacci number in O(log n).',
    },
    {
      t: 'steps',
      title: 'By hand: 3¹³',
      items: [
        { title: 'Split the exponent', md: '13 = 8 + 4 + 1, so 3¹³ = 3⁸ · 3⁴ · 3¹.' },
        { title: 'Square', md: '3¹ = 3, 3² = 9, 3⁴ = 81, 3⁸ = 6561. Three squarings.' },
        { title: 'Multiply the ones you need', md: '3 · 81 = 243, and 243 · 6561 = 15,94,323.' },
        { title: 'Compare', md: '5 multiplications instead of 12. For 10¹⁸, fewer than 120.' },
      ],
    },
    {
      t: 'idea',
      md: '**aᵇ = product of a^(2^i) over the 1 bits of b.**',
      points: ['Square the base every round, shift b right', 'Multiply into the result only on a 1 bit', 'Works for any associative multiply: matrices too'],
    },
    powCode,
    blockOf(oldFastPower, 'complexity', 'Fast power at a glance'),
    {
      t: 'examples',
      items: [
        {
          title: 'Which powers?',
          ask: 'Which squares do you multiply for a²¹?',
          work: ['21 = 16 + 4 + 1.'],
          answer: 'a¹⁶ · a⁴ · a',
        },
        {
          title: 'With a remainder',
          ask: 'Work out 2¹⁰ mod 7 with few steps.',
          work: ['2² = 4, 2⁴ = 16 → 2, 2⁸ = 4.', '2¹⁰ = 2⁸ · 2² → 4 · 4 = 16.'],
          answer: '2',
        },
        {
          title: 'How many steps?',
          ask: 'About how many squarings does an exponent of one million need?',
          work: ['2²⁰ is a little more than one million.'],
          answer: '19, and not a million',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Every https page', md: 'Setting up a secure connection often raises numbers of hundreds of digits to huge powers.' },
        { place: 'Growth', md: 'Money at 1% a month for 120 months is 1.01¹²⁰, found with a handful of squarings.' },
        { place: 'Folding paper', md: 'Each fold doubles the layers: 10 folds give 1,024. That is the strength of doubling.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['math-q-pow-rounds', 'math-q-pow-trace', 'math-q-pow-matrix', 'math-q-pow-order', 'math-q-pow-euler-trap', 'math-q-pow-tower', 'math-q-pow-doubling', 'math-q-pow-match'] },
    fold('Fast power in full: recursion, matrices and fast doubling', oldFastPower, [powCode, blockOf(oldFastPower, 'complexity', 'Fast power at a glance')]),
  ],
}

/* ───────────────────────── 7. Modular inverse ───────────────────────── */

const fermatInvCode = blockOf(oldInverse, 'code', 'Inverse by Fermat (p prime, a not divisible by p)')
const extInvCode = blockOf(oldInverse, 'code', 'Inverse by extended Euclid (returns -1 / None when gcd ≠ 1)')

export const modularInverse: Page = {
  id: 'modular-inverse',
  title: 'Modular inverse',
  summary: 'Dividing under a modulus: find x with a·x ≡ 1 by Fermat or by extended Euclid, and when none exists.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'An answer is P / Q, printed “mod 10⁹ + 7”. You cannot divide remainders: (P mod m) / (Q mod m) is usually not even a whole number. Instead you multiply by Q’s inverse.',
    },
    {
      t: 'why',
      problem: 'An answer is 10 / 2, but you hold only remainders mod 7.',
      first: 'Divide the remainders: 10 mod 7 is 3, so 3 / 2.',
      hurts: 'That gives 1.5, and there is no remainder 1.5. The true answer is 5.',
      idea: 'Dividing by 2 means multiplying by a half. So find the number that **behaves like a half** mod 7. It is 4, because 2 · 4 = 8 ≡ 1. And 3 · 4 = 12 ≡ 5 is right.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Inverse', md: 'The partner that multiplies with a to give 1. Mod 7, the inverse of 2 is 4.' },
        { term: 'a⁻¹', md: 'How the inverse of a is written.' },
        { term: 'Coprime', md: 'Sharing no factor above 1. Only then is there an inverse.' },
        { term: 'P · Q⁻¹', md: 'What a problem means by "print P/Q modulo m".' },
      ],
    },
    { t: 'viz', algo: 'math-undo-lock', caption: 'Change the lock. Which key does it need?' },
    {
      t: 'think',
      items: [
        { ask: 'Why can’t I simply divide the remainders?', md: '20 / 4 = 5. After mod 11 I have 9 and 4, and 9 / 4 is no whole number. The information is not lost, but division can’t find it.' },
        { ask: 'What does dividing by 4 really do?', md: 'It **undoes** multiplying by 4. So I look for anything that undoes it.' },
        { ask: 'Can another multiplication do that?', md: 'If 4 · x leaves 1, then multiplying by 4 and by x changes nothing in the end. 4 · 3 = 12, and that leaves 1. So 9 · 3 = 27 leaves 5. Correct!' },
        { ask: 'Is there always such a number?', md: 'Mod 6, the multiples of 2 leave only 0, 2, 4. Never 1. A common factor stands in the way.' },
        { ask: 'How do I find it without trying all?', md: 'With a prime modulus Fermat says it: a · a^(m−2) leaves 1. And fast power is something I can do already.' },
      ],
    },
    {
      t: 'viz',
      algo: 'math-inv-ext-euclid',
      caption: 'Extended Euclid keeps rows r ≡ t·a; when r reaches 1, t is the inverse.',
      ask: [{ at: 'quot', nth: 1, q: 'math-q-ask-inverse' }],
    },
    {
      t: 'md',
      md: 'The **inverse** of a mod m is the x with `a·x ≡ 1 (mod m)`. It exists exactly when `gcd(a, m) = 1`. When m is prime, Fermat gives it directly: `x = a^(m−2) mod m`, one fast power. For any m, extended Euclid finds x and y with `a·x + m·y = 1`, so `a·x ≡ 1`. Then `P / Q` becomes `P · Q⁻¹ mod m`.',
    },
    {
      t: 'steps',
      title: 'By hand: the inverse of 3 mod 11',
      items: [
        { title: 'Search', md: '3 · 1 = 3, 3 · 2 = 6, 3 · 3 = 9, 3 · 4 = 12 ≡ 1. So it is 4.' },
        { title: 'With Fermat', md: '3⁹ = 19683, and 19683 = 1789 · 11 + 4. Again 4, and fast for a huge prime.' },
        { title: 'Use it: 27 / 3', md: '27 mod 11 = 5, and 5 · 4 = 20 ≡ 9. Correct, 27 / 3 = 9.' },
        { title: 'When there is none', md: '2 mod 6: its multiples leave 2, 4 or 0, never 1. They share the factor 2.' },
      ],
    },
    {
      t: 'idea',
      md: '**Divide by Q under a modulus by multiplying by Q⁻¹, which exists only when gcd(Q, m) = 1.**',
      points: ['m prime: Q⁻¹ = Q^(m−2) mod m', 'Any m: extended Euclid, a·x + m·y = 1', 'Every inverse from 1 to n in O(n) with one table'],
    },
    fermatInvCode,
    extInvCode,
    blockOf(oldInverse, 'complexity', 'Inverses at a glance'),
    {
      t: 'examples',
      items: [
        {
          title: 'Find one',
          ask: 'What is the inverse of 5 mod 7?',
          work: ['5, 10 → 3, 15 → 1.'],
          answer: '3',
        },
        {
          title: 'Use one',
          ask: '20 / 5 mod 7, only with remainders.',
          work: ['20 mod 7 = 6. The inverse of 5 is 3.', '6 · 3 = 18, and 18 mod 7 = 4.'],
          answer: '4, and 20 / 5 = 4',
        },
        {
          title: 'Is there one?',
          ask: 'Which of 1 to 9 have an inverse mod 10?',
          work: ['They may not share 2 or 5 with 10.'],
          answer: '1, 3, 7, 9',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Undoing a secret code', md: 'If the lock multiplies by 3 mod 11, the key multiplies by 4.' },
        { place: 'Counting problems', md: 'nCr divides by factorials, so each such answer mod a prime needs inverses.' },
        { place: 'QR codes', md: 'Repairing a scratched code solves equations in a small number system, with division done by inverses.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['math-q-inv-exists', 'math-q-inv-compute', 'math-q-inv-wrong-div', 'math-q-inv-fermat', 'math-q-inv-composite', 'math-q-inv-table', 'math-q-inv-fill', 'math-q-inv-match'] },
    fold('Inverses in full: three methods, batches and factorial tables', oldInverse, [fermatInvCode, extInvCode, blockOf(oldInverse, 'complexity', 'Inverses at a glance')]),
    fold('Extended Euclid and equations ax + by = c', extendedEuclid),
    {
      t: 'deeper',
      title: 'Questions on extended Euclid',
      blocks: [{ t: 'check', ids: ['math-q-ext-backsub', 'math-q-ext-solvable', 'math-q-ext-general', 'math-q-ext-count', 'math-q-ext-row', 'math-q-ext-fill', 'math-q-ext-inverse'] }],
    },
    fold('The Chinese remainder theorem', crt),
    {
      t: 'deeper',
      title: 'Questions on the Chinese remainder theorem',
      blocks: [{ t: 'check', ids: ['math-q-crt-solve', 'math-q-crt-consistent', 'math-q-crt-period', 'math-q-crt-unique', 'math-q-crt-construct', 'math-q-crt-overflow', 'math-q-crt-calendar', 'math-q-crt-text'] }],
    },
  ],
}
