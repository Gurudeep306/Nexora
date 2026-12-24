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
      t: 'idea',
      md: '**gcd(a, b) = gcd(b, a mod b): the pair shrinks fast and the answer never changes.**',
      points: ['Stop when b = 0; the answer is a', 'lcm = a / gcd × b, dividing first', 'gcd of many numbers: fold it, gcd(gcd(a, b), c)'],
    },
    euclidCode,
    lcmCode,
    blockOf(oldGcd, 'complexity', 'GCD and LCM'),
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
      t: 'idea',
      md: '**A composite n has a prime factor ≤ √n.**',
      points: ['One number: trial division, O(√n)', 'All numbers up to n: the sieve, O(n log log n)', '1 is not prime; 2 is the only even prime'],
    },
    trialCode,
    sieveCode,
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
      t: 'idea',
      md: '**Build spf[] once in O(n log log n); then every factorisation is O(log x).**',
      points: ['d(n) = product of (exponent + 1)', 'φ(n) = n · product of (1 − 1/p)', 'Divisors come in pairs d and n/d, so list them up to √n'],
    },
    spfCode,
    blockOf(oldDivisor, 'complexity', 'Divisor functions at a glance'),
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
      t: 'idea',
      md: '**Add, subtract, multiply: reduce at every step. Never divide directly.**',
      points: ['(a − b + m) % m keeps it non-negative', 'Multiply in 64-bit (long long, long, BigInt)', 'Fermat: aᵖ⁻¹ ≡ 1 (mod p) when p is prime and p ∤ a'],
    },
    safeCode,
    blockOf(oldModular, 'complexity', 'Costs of modular operations'),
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
      md: 'Compute 3¹⁰¹⁸ mod 10⁹ + 7. Multiplying by 3 a quintillion times would take centuries. Squaring does it in about 60 steps.',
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
      t: 'idea',
      md: '**aᵇ = product of a^(2^i) over the 1 bits of b.**',
      points: ['Square the base every round, shift b right', 'Multiply into the result only on a 1 bit', 'Works for any associative multiply: matrices too'],
    },
    powCode,
    blockOf(oldFastPower, 'complexity', 'Fast power at a glance'),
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
      t: 'idea',
      md: '**Divide by Q under a modulus by multiplying by Q⁻¹, which exists only when gcd(Q, m) = 1.**',
      points: ['m prime: Q⁻¹ = Q^(m−2) mod m', 'Any m: extended Euclid, a·x + m·y = 1', 'Every inverse from 1 to n in O(n) with one table'],
    },
    fermatInvCode,
    extInvCode,
    blockOf(oldInverse, 'complexity', 'Inverses at a glance'),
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
