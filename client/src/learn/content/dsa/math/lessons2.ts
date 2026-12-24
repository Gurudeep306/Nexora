import type { Page } from '../../../types'
import { blockOf, fold } from './lessons1'
import { counting as oldCounting, pascalBinomial as oldPascal } from './pages3'
import { cheatsheet as oldCheatsheet, inclusionExclusion as oldPie, probability as oldProbability } from './pages4'

/* Math, lesson format 2, lessons 8–12, the cheatsheet and the chapter test. */

/* ───────────────────────── 8. Counting and nCr ───────────────────────── */

const exactCode = blockOf(oldCounting, 'code', 'Exact C(n, k) without overflow (answer must fit in 64 bits)')

export const counting: Page = {
  id: 'counting',
  title: 'Counting and nCr',
  summary: 'The product rule, choosing k of n, and stars and bars: count without listing.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'In how many ways can 4 identical sweets go to 3 children? Listing works for 4 sweets but not for 400. Turn every way into a row of stars and bars, and the count is one binomial.',
    },
    {
      t: 'why',
      problem: 'You have 4 identical sweets for 3 children. In how many ways can you share them?',
      first: 'Write down every way: 4‑0‑0, 3‑1‑0, 3‑0‑1 and so on.',
      hurts: 'It works for 4 sweets. For 400 sweets there are 80,601 ways, and for more children it soon becomes hopeless.',
      idea: 'Put the sweets in a row and set **2 bars** between the children. Each way of sharing is one picture, so you only choose where the bars go.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Factorial n!', md: 'n · (n − 1) · … · 1, the number of orders of n things. 4! = 24.' },
        { term: 'Permutation', md: 'A choice in which the order matters, such as gold, silver and bronze.' },
        { term: 'Combination', md: 'A choice in which only the group matters, such as a team.' },
        { term: 'C(n, k)', md: 'The number of groups of k out of n. It is read "n choose k".' },
        { term: 'Binomial', md: 'Another name for the numbers C(n, k).' },
      ],
    },
    { t: 'viz', algo: 'math-podium', caption: 'The same table answers two questions.' },
    {
      t: 'think',
      items: [
        { ask: 'How do I count something I can’t list?', md: 'List a tiny case, and look **how** you do it. You decide one thing after the other.' },
        { ask: 'How many ways are there for each decision?', md: 'Gold: 4. Silver: 3 are left. If each gold allows 3 silvers, there are 4 · 3. Decisions one after the other are multiplied.' },
        { ask: 'And if the order plays no part?', md: 'Then I have counted each team several times. How often? As often as its members can be put in order. **Divide** by that.' },
        { ask: 'What about sweets that all look alike?', md: 'No simple decisions here. So draw one way as a picture: ★★|★|★. Now it is a question of where the bars stand.' },
        { ask: 'What do I ask in every problem?', md: 'Does the order matter? May something come twice? Did I count anything more than once?' },
      ],
    },
    {
      t: 'viz',
      algo: 'math-count-stars',
      caption: 'Each way to place the 2 bars among 6 slots is one way to share the sweets.',
      ask: [{ at: 'place', nth: 2, q: 'math-q-ask-stars' }],
    },
    {
      t: 'md',
      md: '**Product rule:** k independent choices with n₁, n₂, … options give n₁ · n₂ · … outcomes. Ordered picks of k from n: n!/(n−k)!. Unordered: `C(n, k) = n! / (k!(n−k)!)`. **Stars and bars:** non-negative x₁ + … + xₖ = n has `C(n + k − 1, k − 1)` solutions, since you choose where the k − 1 bars go among n + k − 1 slots.',
    },
    {
      t: 'steps',
      title: 'By hand: 4 sweets, 3 children',
      items: [
        { title: 'Draw one way', md: '`★★|★|★` means 2, 1 and 1. And `★★★★||` means 4, 0 and 0.' },
        { title: 'Count the places', md: '4 stars + 2 bars = 6 places.' },
        { title: 'Choose the bars', md: 'The first bar has 6 places, the second 5: 30.' },
        { title: 'The bars look alike', md: 'Each pair was counted twice, so 30 / 2 = 15 = C(6, 2) ways.' },
      ],
    },
    {
      t: 'idea',
      md: '**Count by matching each object to something easy to count.**',
      points: ['Order matters: n!/(n−k)!; it does not: C(n, k)', 'Stars and bars: C(n + k − 1, k − 1)', 'Modulo a prime: factorials and inverse factorials, O(1) per C(n, k)'],
    },
    exactCode,
    blockOf(oldCounting, 'complexity', 'Choosing a binomial method'),
    {
      t: 'examples',
      items: [
        {
          title: 'A PIN',
          ask: 'How many 4-digit PINs are there, and how many with four different digits?',
          work: ['Each place has 10 choices: 10⁴.', 'Different: 10 · 9 · 8 · 7.'],
          answer: '10,000 and 5,040',
        },
        {
          title: 'Handshakes',
          ask: '10 people all shake hands once with each other. How many handshakes?',
          work: ['Pairs without order: 10 · 9 / 2.'],
          answer: '45',
        },
        {
          title: 'Letters that repeat',
          ask: 'In how many orders can you write the letters of LEVEL?',
          work: ['5 letters: 5! = 120.', 'Two L and two E look alike: divide by 2 · 2.'],
          answer: '30',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Passwords', md: 'A PIN of 4 digits has 10 · 10 · 10 · 10 = 10,000 forms. That is the product rule.' },
        { place: 'Cricket', md: 'Choosing 11 out of 15 players: C(15, 11) = 1,365 teams.' },
        { place: 'Before you write a program', md: 'Count the possibilities first. The number tells you whether trying them all can work.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['math-q-count-pin', 'math-q-count-banana', 'math-q-count-stars', 'math-q-count-positive', 'math-q-count-gaps', 'math-q-count-noconsec', 'math-q-count-lucas', 'math-q-count-which'] },
    fold('Counting in full: bijections, binomials in code and Lucas', oldCounting, [exactCode, blockOf(oldCounting, 'complexity', 'Choosing a binomial method')]),
  ],
}

/* ───────────────────────── 9. Pascal's triangle ───────────────────────── */

const tableCode = blockOf(oldPascal, 'code', 'Binomials modulo any m: full table, and one rolling row')

export const pascalBinomial: Page = {
  id: 'pascal-binomial',
  title: 'Pascal’s triangle',
  summary: 'C(n, k) = C(n−1, k−1) + C(n−1, k): a table that works for any modulus, grid paths and Catalan numbers.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `You choose 2 friends out of 5 for a trip. Ravi is one of the five. Either Ravi comes, or Ravi doesn't. **That one question is enough** to build every C(n, k) there is, without a single division.`,
    },
    {
      t: 'why',
      problem: 'You want C(n, k) mod 12, or mod any number that is not prime.',
      first: 'Use the formula with factorials and divide by inverses.',
      hurts: 'Mod 12 many numbers, such as 2 and 3, have no inverse. The division cannot be done.',
      idea: 'Use only **adding**. Every group either has the last item or does not. Both kinds are smaller problems that you have already solved.',
    },
    {
      t: 'terms',
      items: [
        { term: 'C(n, k)', md: 'The number of ways to pick k out of n things.' },
        { term: 'Row n', md: 'The numbers C(n, 0) to C(n, n), next to each other.' },
        { term: 'Recurrence', md: 'A rule that makes each value from earlier ones.' },
        { term: 'Rolling row', md: 'Keep only one row and write the next one over it.' },
      ],
    },
    { t: 'viz', algo: 'math-with-or-without', caption: 'Take 5 friends and send 3.' },
    {
      t: 'think',
      items: [
        { ask: 'Is there a way without a formula?', md: 'Pick **one** friend and look only at that one. Either this friend comes or not.' },
        { ask: 'What is left in each case?', md: 'If the friend comes, I need one less from the others. If not, I need all from the others. Both are the same question, only smaller.' },
        { ask: 'May I add the two?', md: 'Yes. No group is in both cases, and each is in one of them. **Split into cases that don’t overlap**, then add.' },
        { ask: 'What are the smallest cases?', md: 'Choose nobody: 1 way. Choose everybody: 1 way.' },
        { ask: 'Why a table then?', md: 'The same small questions come again and again. Write each answer down once, from the top row on. This is dynamic programming already.' },
      ],
    },
    {
      t: 'viz',
      algo: 'math-pascal-table',
      caption: 'Each entry is the sum of the two entries above it.',
      ask: [{ at: 'add', nth: 1, q: 'math-q-ask-pascal' }],
    },
    {
      t: 'md',
      md: 'Pick k of n items and look at the last item. Either you take it, and choose k − 1 more from n − 1, or you leave it, and choose k from n − 1. So `C(n, k) = C(n−1, k−1) + C(n−1, k)`, with 1s on both edges. Only additions, so it works modulo any m. The table costs O(n²); one rolling row needs O(n) memory.',
    },
    {
      t: 'steps',
      title: 'By hand: C(5, 2)',
      items: [
        { title: 'Rows 0 to 3', md: '1, then 1 1, then 1 2 1, then 1 3 3 1.' },
        { title: 'Row 4', md: '1, 1+3 = 4, 3+3 = 6, 3+1 = 4, 1.' },
        { title: 'Row 5, place 2', md: 'The two above it are 4 and 6, so C(5, 2) = 10.' },
        { title: 'What they mean', md: '4 pairs with Ravi (choose 1 more out of 4) and 6 without (choose 2 out of 4).' },
      ],
    },
    {
      t: 'idea',
      md: '**Take the last item or leave it: C(n, k) = C(n−1, k−1) + C(n−1, k).**',
      points: ['Any modulus, no inverses needed', 'Paths in an a × b grid: C(a + b, a)', 'Row n adds up to 2ⁿ'],
    },
    tableCode,
    blockOf(oldPascal, 'complexity', 'Costs on this page'),
    {
      t: 'examples',
      items: [
        {
          title: 'The next row',
          ask: 'Row 5 is 1 5 10 10 5 1. What is row 6?',
          work: ['1, 1 + 5, 5 + 10, 10 + 10, 10 + 5, 5 + 1, 1.'],
          answer: '1 6 15 20 15 6 1',
        },
        {
          title: 'Ways through a city',
          ask: 'You walk 3 streets east and 2 north. How many shortest ways?',
          work: ['5 steps. Choose which 2 go north.', 'C(5, 2).'],
          answer: '10',
        },
        {
          title: 'The sum of a row',
          ask: 'Why do the numbers of row 4 add up to 16?',
          work: ['1 + 4 + 6 + 4 + 1: groups of every size out of 4.', 'Each of the 4 is in or out: 2 · 2 · 2 · 2.'],
          answer: 'all groups together are 2⁴',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'City streets', md: '3 blocks east and 2 north: C(5, 2) = 10 shortest ways.' },
        { place: 'Tossing coins', md: 'With 4 coins, two heads come in 6 of 16 ways: row 4 is 1 4 6 4 1.' },
        { place: 'Algebra', md: '(a + b)³ = a³ + 3a²b + 3ab² + b³ has row 3 as its coefficients.' },
        { place: 'An old idea', md: 'Pingala’s work on Sanskrit metre and its commentators had this triangle many centuries before Pascal.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['math-q-pascal-row', 'math-q-pascal-identities', 'math-q-pascal-hockey', 'math-q-pascal-hockey-name', 'math-q-pascal-rolling', 'math-q-pascal-bst', 'math-q-pascal-reflect', 'math-q-pascal-through'] },
    fold('Pascal’s triangle in full: the binomial theorem, grid paths and Catalan', oldPascal, [tableCode, blockOf(oldPascal, 'complexity', 'Costs on this page')]),
  ],
}

/* ───────────────────────── 10. Inclusion–exclusion ───────────────────────── */

const coprimeCode = blockOf(oldPie, 'code', 'Count x in [1, n] coprime to m')

export const inclusionExclusion: Page = {
  id: 'inclusion-exclusion',
  title: 'Inclusion–exclusion',
  summary: 'Count a union by adding singles, subtracting pairs, adding triples: every element ends up counted once.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'How many numbers from 1 to 30 are divisible by 2, 3 or 5? Adding 15 + 10 + 6 counts 6 twice and 30 three times. Correct the overlaps in layers.',
    },
    {
      t: 'why',
      problem: 'In a class 15 play cricket, 10 play chess and 6 play both. How many play something?',
      first: 'Add them: 15 + 10 = 25.',
      hurts: 'The 6 who play both were counted twice. With three or four games, some are counted three or four times.',
      idea: '**Correct it in layers.** Add the single groups, take away the overlaps of two, and give back the overlap of three, since it was taken away too often.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Set', md: 'A group of things, each at most once.' },
        { term: 'A ∪ B', md: 'The union: in A or in B, or in both.' },
        { term: 'A ∩ B', md: 'The intersection: in A and also in B.' },
        { term: '|A|', md: 'How many things are in A.' },
      ],
    },
    { t: 'viz', algo: 'math-clubs', caption: 'Set "both" to 0 and then to 5.' },
    {
      t: 'think',
      items: [
        { ask: 'Why is adding the lists wrong?', md: 'A student on both lists was counted twice. The sum answers another question: how many **entries** are there?' },
        { ask: 'What do I want for each student?', md: 'To be counted exactly once. So follow one student through the sum, and see what the count is.' },
        { ask: 'Two lists: how do I repair it?', md: 'Those on both have a 2. Take the common part away once.' },
        { ask: 'And with three lists?', md: 'Someone on all three: counted 3 times, then taken away for 3 pairs. That makes 0. So the triple must be added again.' },
        { ask: 'Is there an easier side?', md: 'Often it is easier to count those who **don’t** fit, and take them from all. Try that whenever you read "at least one".' },
      ],
    },
    {
      t: 'viz',
      algo: 'math-pie-count-once',
      caption: 'Watch each number’s net count settle at exactly 1.',
      ask: [{ at: 'term', nth: 1, q: 'math-q-ask-pie' }],
    },
    {
      t: 'md',
      md: '`|A ∪ B ∪ C| = |A| + |B| + |C| − |A∩B| − |A∩C| − |B∩C| + |A∩B∩C|`. In general, add every odd-sized intersection and subtract every even-sized one. Numbers divisible by all of a set of divisors are the multiples of their **lcm**, so each term is `⌊n / lcm⌋`. With k divisors, loop over all 2ᵏ subsets as bitmasks.',
    },
    {
      t: 'steps',
      title: 'By hand: 1 to 30, divisible by 2, 3 or 5',
      items: [
        { title: 'Add the single ones', md: '15 + 10 + 6 = 31. That is more than 30, so something was counted twice.' },
        { title: 'Take away the pairs', md: 'Multiples of 6, 10 and 15: 5 + 3 + 2 = 10. Now 21.' },
        { title: 'Give back the triple', md: '30 was added 3 times and removed 3 times. Add it once: 22.' },
        { title: 'Check', md: 'The other 8 numbers are 1, 7, 11, 13, 17, 19, 23, 29.' },
      ],
    },
    {
      t: 'idea',
      md: '**Odd-sized intersections add, even-sized ones subtract.**',
      points: ['Divisible by all of a set: multiples of its lcm, not its product', 'k conditions: 2ᵏ terms, one per bitmask', 'Count the bad cases, subtract from the total: derangements, surjections'],
    },
    coprimeCode,
    blockOf(oldPie, 'complexity', 'Inclusion–exclusion patterns'),
    {
      t: 'examples',
      items: [
        {
          title: 'Two divisors',
          ask: 'How many numbers from 1 to 100 are divisible by 4 or 6?',
          work: ['25 + 16 = 41.', 'Both: the lcm is 12, so 8.'],
          answer: '33',
        },
        {
          title: 'Neither',
          ask: 'How many numbers from 1 to 100 are divisible neither by 2 nor by 5?',
          work: ['By one of them: 50 + 20 − 10 = 60.', '100 − 60.'],
          answer: '40',
        },
        {
          title: 'At least one six',
          ask: 'You throw 2 dice. In how many of the 36 results is there at least one 6?',
          work: ['Without a 6: 5 · 5 = 25.', '36 − 25.'],
          answer: '11',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Surveys', md: '"60% read news, 50% watch it" does not add up to 110% of the people.' },
        { place: 'Searching with OR', md: 'The number of results for two words is not the sum of both, because pages can hold both.' },
        { place: 'Gifts at a party', md: 'In how many ways does nobody get their own gift back? Count and correct the bad cases.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['math-q-pie-74', 'math-q-pie-lcm-not-product', 'math-q-pie-range', 'math-q-pie-coprime-12', 'math-q-pie-derange-5', 'math-q-pie-surj', 'math-q-pie-signs', 'math-q-pie-mobius', 'math-q-pie-rec-fill', 'math-q-pie-exact-k'] },
    fold('Inclusion–exclusion in full: bitmasks, derangements, surjections and Möbius', oldPie, [coprimeCode, blockOf(oldPie, 'complexity', 'Inclusion–exclusion patterns')]),
  ],
}

/* ───────────────────────── 11. Pigeonhole ───────────────────────── */

export const pigeonhole: Page = {
  id: 'pigeonhole',
  title: 'The pigeonhole principle',
  summary: 'n + 1 items in n boxes: two must share. A one-line argument that proves answers exist and often finds them.',
  minutes: 7,
  blocks: [
    {
      t: 'md',
      md: 'Pick any 5 whole numbers. Some of them, standing next to each other, add up to a multiple of 5. Always. **How can anyone promise that without seeing your numbers?**',
    },
    {
      t: 'why',
      problem: 'You want to be sure that something exists: two people with the same birthday, two equal remainders, a repeat.',
      first: 'Try all cases, and look whether it ever fails.',
      hurts: 'There are endlessly many choices of 5 numbers. Testing a crore of them proves nothing about the next one.',
      idea: '**Count things and boxes.** If there are more things than boxes, two things share a box, whatever anybody picked.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Pigeons', md: 'The things you put somewhere. Here, the prefix sums.' },
        { term: 'Holes', md: 'The boxes. Here, the possible remainders.' },
        { term: 'Prefix sum', md: 'The sum of the first few numbers. With nothing added yet it is 0.' },
        { term: '⌈x⌉', md: 'Round up: ⌈2.1⌉ = 3.' },
      ],
    },
    { t: 'viz', algo: 'math-socks', caption: 'Try several drawers. Does it ever take more than colours + 1?' },
    {
      t: 'think',
      items: [
        { ask: 'I can’t see the socks. What can I still be sure of?', md: 'Think of the most unlucky person. If even that one has a pair, everybody has.' },
        { ask: 'When does bad luck end?', md: 'When all boxes hold one. The next sock has to go into a box that is in use.' },
        { ask: 'How do I use this in a problem?', md: 'Find out what the **items** are and what the **boxes** are. If there are more items than boxes, two share one.' },
        { ask: 'For runs with a sum divisible by n: which boxes?', md: 'n possible remainders. So I look for n + 1 items. The sums from the start are n + 1, if the empty one counts too.' },
        { ask: 'And what do two in one box tell me?', md: 'They have the same remainder, so their difference has none. The difference of two such sums is a run.' },
      ],
    },
    {
      t: 'viz',
      algo: 'math-pigeon',
      caption: 'Prefix sums go into boxes by their remainder. The first clash marks the run.',
      ask: [{ at: 'box', nth: 2, q: 'math-q-ask-pigeon' }],
    },
    {
      t: 'md',
      md: '**Pigeonhole:** n + 1 items in n boxes put two in one box. More generally, m items in n boxes put at least ⌈m/n⌉ in some box. For the runs: the n + 1 prefix sums s₀ … sₙ have only n remainders mod n, so two match, say sₗ₋₁ and sᵣ. Their difference aₗ + … + aᵣ is then divisible by n.',
    },
    {
      t: 'idea',
      md: '**More items than boxes: two items share a box.**',
      points: ['m items, n boxes: some box holds ⌈m/n⌉', 'Choose the boxes: remainders, values, positions', 'To find the pair, remember where each box was first filled'],
    },
    {
      t: 'steps',
      title: 'By hand: 3, 1, 4, 2, 6 with n = 5',
      items: [
        { title: 'Sums from the start', md: '0, 3, 4, 8, 10, 16. That is 6 sums.' },
        { title: 'Remainders mod 5', md: '0, 3, 4, 3, … and the 3 has come twice.' },
        { title: 'What lies between', md: 'The sums 3 and 8 differ by 1 + 4 = 5, a multiple of 5.' },
        { title: 'Why it never fails', md: '6 sums and only 5 possible remainders: two have to share.' },
      ],
    },
    {
      t: 'code',
      title: 'A run whose sum is divisible by n, in O(n)',
      code: {
        cpp: `// returns 1-based {l, r}; one always exists
pair<int, int> runDivisibleByN(const vector<long long>& a) {
    int n = a.size();
    vector<int> seen(n, -1);   // seen[r] = prefix index with remainder r
    seen[0] = 0;               // the empty prefix
    long long s = 0;
    for (int i = 1; i <= n; i++) {
        s = (s + a[i - 1]) % n;
        if (seen[s] != -1) return {seen[s] + 1, i};
        seen[s] = i;
    }
    return {-1, -1};           // unreachable for n >= 1
}`,
        java: `// returns 1-based {l, r}; one always exists
static int[] runDivisibleByN(long[] a) {
    int n = a.length;
    int[] seen = new int[n];
    Arrays.fill(seen, -1);
    seen[0] = 0;                       // the empty prefix
    long s = 0;
    for (int i = 1; i <= n; i++) {
        s = (s + a[i - 1]) % n;
        if (seen[(int) s] != -1) return new int[] {seen[(int) s] + 1, i};
        seen[(int) s] = i;
    }
    return new int[] {-1, -1};         // unreachable for n >= 1
}`,
        python: `def run_divisible_by_n(a):
    """1-based (l, r) with a[l..r] summing to a multiple of len(a)."""
    n = len(a)
    seen = [-1] * n
    seen[0] = 0                        # the empty prefix
    s = 0
    for i in range(1, n + 1):
        s = (s + a[i - 1]) % n
        if seen[s] != -1:
            return seen[s] + 1, i
        seen[s] = i
    return None                        # unreachable for n >= 1`,
        js: `// returns 1-based [l, r]; one always exists
function runDivisibleByN(a) {
  const n = a.length;
  const seen = new Array(n).fill(-1);
  seen[0] = 0;                         // the empty prefix
  let s = 0;
  for (let i = 1; i <= n; i++) {
    s = (s + a[i - 1]) % n;
    if (seen[s] !== -1) return [seen[s] + 1, i];
    seen[s] = i;
  }
  return null;                         // unreachable for n >= 1
}`,
        c: `/* writes 1-based l and r; seen must hold n ints */
void run_divisible_by_n(const long long *a, int n, int *seen, int *l, int *r) {
    for (int k = 0; k < n; k++) seen[k] = -1;
    seen[0] = 0;                       /* the empty prefix */
    long long s = 0;
    *l = *r = -1;
    for (int i = 1; i <= n; i++) {
        s = (s + a[i - 1]) % n;
        if (seen[s] != -1) { *l = seen[s] + 1; *r = i; return; }
        seen[s] = i;
    }
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Pigeonhole patterns',
      rows: [
        { op: 'Run with sum divisible by n', time: 'O(n)', space: 'O(n)' },
        { op: 'Items needed to force k in one of n boxes', time: 'O(1)', note: 'n(k − 1) + 1' },
        { op: 'Repeat in a sequence over n states', time: 'O(n)', note: 'within n + 1 steps' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Birthdays',
          ask: 'How many people must be in a room, so that two surely have their birthday in the same month?',
          work: ['12 boxes.'],
          answer: '13',
        },
        {
          title: 'Three alike',
          ask: 'Socks in 4 colours. How many until you surely have 3 of one colour?',
          work: ['Bad luck: 2 of each, so 8.', 'The next one makes 3.'],
          answer: '9',
        },
        {
          title: 'Subset with a sum',
          ask: 'You have 10 different numbers from 1 to 100. Must two different groups of them have the same sum?',
          work: ['Groups: 2¹⁰ − 1 = 1,023.', 'The largest possible sum is below 1,000.'],
          answer: 'yes: more groups than sums',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Birthdays', md: 'Among 367 people two share a birthday, for certain. There are only 366 possible days.' },
        { place: 'Hash tables', md: 'More keys than slots means a collision. No hash function can prevent it.' },
        { place: 'Compression', md: 'No program makes every file smaller: there are fewer short files than long ones.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['math-q-pig-socks', 'math-q-pig-general', 'math-q-pig-birthday', 'math-q-pig-cycle', 'math-q-pig-diff'] },
    {
      t: 'deeper',
      title: 'Where else the pigeonhole hides',
      blocks: [
        {
          t: 'md',
          md: '**Repeats in sequences.** `x → (a·x + b) mod m` has only m values, so within m + 1 steps a value repeats and the sequence cycles from then on. Fast power with a cycle, Fibonacci mod m (the Pisano period) and Floyd’s cycle finding all rest on this.',
        },
        {
          t: 'md',
          md: '**Two of n + 1 numbers in 1…2n.** Put x and x + 1 in one box, for n boxes {1, 2}, {3, 4}, …: two numbers share a box, so they are consecutive and coprime. Put each number with its odd part instead, and one divides the other.',
        },
        {
          t: 'md',
          md: '**It proves, then you search.** Pigeonhole tells you an answer exists, which can turn a “print −1 if impossible” branch into dead code. The proof also says where to look: the boxes. Store the first item of each box, and the second arrival is your pair.',
        },
      ],
    },
  ],
}

/* ───────────────────────── 12. Expected value ───────────────────────── */

const couponCode = blockOf(oldProbability, 'code', 'Coupon collector n·Hₙ as P·Q⁻¹ mod 998244353')

export const probability: Page = {
  id: 'probability',
  title: 'Expected value',
  summary: 'Linearity of expectation: split a random count into 0/1 pieces and add their probabilities.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Shuffle a deck of n cards. On average, how many stay in their place? Listing n! orders is hopeless, yet the answer is one line, and it does not depend on n.',
    },
    {
      t: 'why',
      problem: 'A teacher hands back 30 answer books in random order. How many students get their own, on average?',
      first: 'List every order and take the average.',
      hurts: '30 books have about 2.65 · 10³² orders. No computer can list them.',
      idea: 'Ask each student alone: "What is **your** chance?" It is 1/30. Add up 30 such chances and you have the average: 1.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Probability', md: 'A number from 0 (never) to 1 (always).' },
        { term: 'Expected value E[X]', md: 'The average over very many repeats. It need not be a possible result.' },
        { term: 'Indicator', md: 'A counter that is 1 if something happens and 0 if not.' },
        { term: 'Independent', md: 'One result tells you nothing about the other.' },
        { term: 'Linearity', md: 'The average of a sum is the sum of the averages.' },
      ],
    },
    { t: 'viz', algo: 'math-prob-deals', caption: 'One round tells you little. Many rounds settle near 1.' },
    {
      t: 'think',
      items: [
        { ask: 'What does "on average" mean here?', md: 'Shuffle very often, note the number each time, and take the mean. I want to know it without shuffling.' },
        { ask: 'Can I list all orders?', md: 'For 3 books yes, for 52 cards never. So look at something smaller than a whole order.' },
        { ask: 'What is the smallest piece?', md: '**One** card. It stays in its place or not: 1 or 0. The chance for that is easy: 1/n.' },
        { ask: 'How do I get back to the whole?', md: 'The number of fixed cards is the sum of these 1s and 0s. And the mean of a sum is the sum of the means.' },
        { ask: 'But the cards depend on each other!', md: 'That does not matter for the mean. It only matters for other questions. This is why this step is so strong.' },
      ],
    },
    {
      t: 'viz',
      algo: 'math-prob-fixed-points',
      caption: 'Every order of 4, with its fixed points. Watch the column totals.',
      ask: [{ at: 'perm', nth: 2, q: 'math-q-ask-expect' }],
    },
    {
      t: 'md',
      md: 'The **expected value** E[X] is the average of X weighted by probability. **Linearity:** `E[X + Y] = E[X] + E[Y]`, always, even when X and Y depend on each other. So write a count as a sum of 0/1 indicators. Card i stays put with probability 1/n, so the expected number of fixed cards is n · 1/n = 1.',
    },
    {
      t: 'steps',
      title: 'By hand: three books, all orders',
      items: [
        { title: 'ABC', md: 'All 3 are in their place.' },
        { title: 'ACB, CBA, BAC', md: '1 in its place, in each of the three.' },
        { title: 'BCA, CAB', md: 'None.' },
        { title: 'The average', md: '(3 + 1 + 1 + 1 + 0 + 0) / 6 = 1.' },
        { title: 'The short way', md: '3 students · chance 1/3 = 1. The same, and it works for any n.' },
      ],
    },
    {
      t: 'idea',
      md: '**Split the count into 0/1 pieces; E[count] = sum of their probabilities.**',
      points: ['Linearity needs no independence', 'Waiting for a success of chance p: 1/p tries on average', 'Fractions mod p: print P · Q⁻¹'],
    },
    couponCode,
    blockOf(oldProbability, 'complexity', 'Probability toolkit'),
    {
      t: 'examples',
      items: [
        {
          title: 'Dice',
          ask: 'What is the mean of one die, and of the sum of 10 dice?',
          work: ['(1 + 2 + 3 + 4 + 5 + 6) / 6 = 3.5.', '10 · 3.5.'],
          answer: '3.5 and 35',
        },
        {
          title: 'Waiting for a six',
          ask: 'How many throws does it take on average until the first 6?',
          work: ['The chance is 1/6 each time.', '1 / (1/6).'],
          answer: '6',
        },
        {
          title: 'A full album',
          ask: '4 different cards, one at random in each packet. How many packets on average for all four?',
          work: ['4/4 + 4/3 + 4/2 + 4/1.', '1 + 1.33 + 2 + 4.'],
          answer: 'about 8.3',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Sticker albums', md: 'Collecting all 6 different stickers takes 14.7 packets on average. The last one is the slow one.' },
        { place: 'Quicksort and hash tables', md: 'Their usual speed is an expected value, not a promise.' },
        { place: 'Insurance', md: 'The price is built on the expected cost: the chance times the damage, added over all customers.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['math-q-prob-linearity', 'math-q-prob-inversions', 'math-q-prob-geometric', 'math-q-prob-coupon', 'math-q-prob-modp', 'math-q-prob-cond', 'math-q-prob-bayes', 'math-q-prob-reservoir', 'math-q-prob-naive-shuffle', 'math-q-prob-match'] },
    fold('Probability in full: indicators, fractions mod p, reservoir sampling and shuffles', oldProbability, [couponCode, blockOf(oldProbability, 'complexity', 'Probability toolkit')]),
  ],
}

/* ───────────────────────── Cheatsheet ───────────────────────── */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet',
  summary: 'Every tool of the chapter on one page: the templates, their costs and the bugs to avoid.',
  minutes: 6,
  blocks: [
    blockOf(oldCheatsheet, 'complexity', 'Every pattern at a glance'),
    {
      t: 'steps',
      title: 'Which tool?',
      items: [
        { title: '“Print it mod 10⁹ + 7”', md: 'Reduce after every add, subtract and multiply; divide by multiplying with an inverse.' },
        { title: 'A huge exponent', md: 'Fast power, O(log b). A linear recurrence: matrix power.' },
        { title: 'Many numbers to factorise', md: 'A smallest-prime-factor sieve once, then O(log x) each.' },
        { title: 'Choose k of n', md: 'Prime modulus: factorial tables. Any modulus or small n: Pascal’s triangle.' },
        { title: '“At least one of …”', md: 'Inclusion–exclusion over subsets, with lcm, not product.' },
        { title: '“Prove one exists”', md: 'Pigeonhole: more items than boxes. The boxes also find it.' },
        { title: '“Expected number of …”', md: 'Indicators and linearity of expectation.' },
      ],
    },
    blockOf(oldCheatsheet, 'code', 'gcd · lcm · extended Euclid · modular inverse · CRT'),
    blockOf(oldCheatsheet, 'code', 'Fast power, safe mulmod, matrix power (Fibonacci mod m)'),
    blockOf(oldCheatsheet, 'code', 'Factorial tables, nCr mod p, Lucas'),
    blockOf(oldCheatsheet, 'callout', 'The ten bugs that fail hidden tests'),
    blockOf(oldCheatsheet, 'callout', 'Thirty seconds before you code'),
    { t: 'check', title: 'Mixed review', ids: ['math-q-cheat-recognize', 'math-q-cheat-constraints', 'math-q-cheat-needs-inverse', 'math-q-cheat-order-ie', 'math-q-cheat-fib-mod', 'math-q-cheat-lucas'] },
  ],
}

/* ───────────────────────── Chapter test ───────────────────────── */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test',
  summary: 'Twenty questions over the whole chapter.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions over every lesson. Try each one before you look at the hint.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'math-q-t-count', 'math-q-t-mod-neg', 'math-q-t-digit-sum', 'math-q-t-gcd', 'math-q-t-lcm',
        'math-q-t-prime', 'math-q-t-sieve-start', 'math-q-t-divisors', 'math-q-t-phi', 'math-q-t-mod-mul',
        'math-q-t-pow', 'math-q-t-inverse', 'math-q-t-no-inverse', 'math-q-t-ncr', 'math-q-t-stars',
        'math-q-t-pascal', 'math-q-t-pie', 'math-q-t-pigeon', 'math-q-t-expect', 'math-q-t-match',
      ],
    },
  ],
}
