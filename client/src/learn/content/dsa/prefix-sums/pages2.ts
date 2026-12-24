import type { Page } from '../../../types'

/* Prefix sums, the cheatsheet and the chapter test. */

export const differenceArrays: Page = {
  id: 'difference-arrays',
  title: 'Difference arrays',
  summary: 'Add v to a whole range with two writes, then one prefix pass rebuilds the final array.',
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `A college books halls: "rooms 3 to 40 get one more booking", ten thousand times. Adding 1 to every room each time is slow. Prefix sums run **backwards** solve it: mark where a change **starts** and where it **stops**, and sort it all out once at the end.`,
    },
    {
      t: 'why',
      problem: '50 rooms, and 10,000 orders like "add 1 booking to rooms 3 to 40". Only at the end does someone want to see the numbers.',
      first: 'For each order, walk through the rooms and add 1 to every one.',
      hurts: 'One order can touch 50 rooms, so 10,000 orders make up to **5 lakh** changes. With 1,00,000 rooms and as many orders, it is 10 billion.',
      idea: 'Nobody looks until the end, so do not do the work yet. Leave **two notes**: "from here, +1" and "from here, −1 again". One walk at the end obeys them all.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Difference array D', md: 'The notes. D[i] says by how much the value changes when you step onto cell i.' },
        { term: 'Range update', md: 'One order that changes every cell from l to r.' },
        { term: 'Offline', md: 'All the updates come first, and the results are read afterwards.' },
      ],
    },
    { t: 'viz', algo: 'pre-train', caption: 'Three groups of travellers. Each one writes only two numbers, however far it goes.' },
    {
      t: 'think',
      items: [
        { ask: 'When does anybody look at the rooms?', md: 'Only at the end. So the values in between need not be correct.' },
        { ask: 'What does one order really change?', md: 'Walking from left to right, the number goes up at the start of the range and down after its end. In between, **nothing changes** from room to room.' },
        { ask: 'So what is worth writing down?', md: 'Only the two changes: +1 at l and −1 at r + 1.' },
        { ask: 'So what is the method?', md: 'Write only the changes, then add them up in one walk at the end. The array of changes is a **difference array**, the prefix sum backwards.' },
      ],
    },
    {
      t: 'steps',
      title: 'Five rooms, two orders',
      items: [
        { title: 'Start', md: 'D = 0 0 0 0 0 0: five rooms and one spare cell.' },
        { title: 'Add 2 to rooms 1 to 3', md: 'Write **+2** at 1, and **−2** at 4, where it stops.' },
        { title: 'Add 5 to rooms 0 to 1', md: 'Write **+5** at 0, and **−5** at 2. Now D = 5 2 −5 0 −2 0.' },
        { title: 'Walk once, adding up', md: '5, 7, 2, 2, 0.' },
        { title: 'Check room 1', md: 'Both orders cover it: 2 + 5 = **7**. It is right.' },
      ],
    },
    {
      t: 'md',
      md: `Think of taps along a pipe: at l a tap opens, just after r it closes. Walking along the pipe, you always know how much is flowing.`,
    },
    {
      t: 'viz',
      algo: 'pre-diff',
      caption: 'Each update writes only two cells of D. The final running-sum pass spreads every change over its range.',
      ask: [{ at: 'build', nth: 4, q: 'pre-q-diff-a3' }],
    },
    {
      t: 'md',
      md: `To add v to a[l..r]: **D[l] += v** and **D[r + 1] −= v**. D has n + 1 cells so r + 1 always exists.

After all updates, a[i] = D[0] + D[1] + … + D[i]: the running sum turns each +v on at l and off again after r. **m updates cost O(m + n)** instead of O(m · n).`,
    },
    {
      t: 'idea',
      md: 'Record only where each change starts and stops, **so a range update costs two writes and one final prefix pass applies them all**.',
      points: ['D[l] += v, D[r + 1] −= v', 'final a = prefix sums of D', 'start from an array? add its differences first'],
    },
    {
      t: 'steps',
      title: 'One more: a trip that lasts until the last station',
      items: [
        { title: 'Five cells, one order', md: 'Add 4 to positions 2 to 4, the end of the list.' },
        { title: 'Start', md: 'Write +4 at 2.' },
        { title: 'Stop', md: 'It would stop at position 5, and there is no such cell. So keep **one spare cell** and write −4 there.' },
        { title: 'Walk', md: '0, 0, 4, 4, 4. The spare cell brings the total back to 0. It is never shown.' },
      ],
    },
    {
      t: 'code',
      title: 'Many range additions',
      code: {
        cpp: `vector<long long> D(n + 1, 0);
for (auto [l, r, v] : updates) { D[l] += v; D[r + 1] -= v; }
vector<long long> a(n);
long long run = 0;
for (int i = 0; i < n; i++) a[i] = run += D[i];`,
        java: `long[] D = new long[n + 1];
for (int[] u : updates) { D[u[0]] += u[2]; D[u[1] + 1] -= u[2]; }
long[] a = new long[n];
long run = 0;
for (int i = 0; i < n; i++) a[i] = run += D[i];`,
        python: `D = [0] * (n + 1)
for l, r, v in updates:
    D[l] += v
    D[r + 1] -= v
a, run = [], 0
for i in range(n):
    run += D[i]
    a.append(run)`,
        js: `const D = new Array(n + 1).fill(0);
for (const [l, r, v] of updates) { D[l] += v; D[r + 1] -= v; }
const a = [];
let run = 0;
for (let i = 0; i < n; i++) a.push(run += D[i]);`,
        c: `long long *D = calloc(n + 1, sizeof(long long));
for (int k = 0; k < m; k++) { D[L[k]] += V[k]; D[R[k] + 1] -= V[k]; }
long long run = 0;
for (int i = 0; i < n; i++) a[i] = run += D[i];`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'No room for r + 1',
      md: 'If D has only n cells, an update ending at r = n − 1 writes D[n] out of bounds. Give D one extra cell (and ignore it at the end).',
    },
    {
      t: 'world',
      items: [
        { place: 'Hotel booking', md: '+1 on the arrival day and −1 on the leaving day. The running total is the number of guests each night.' },
        { place: 'Subtitles and audio', md: '"Louder from second 10 to 25" is stored as a change at 10 and a change back at 25.' },
        { place: 'Trains', md: 'Passengers get in and out only at stations. Adding those changes gives the crowd on each section.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Painting a fence',
          ask: 'Boards 0 to 5. Paint 1 to 3, then 2 to 5. How many coats does each board have?',
          work: ['D gets +1 at 1, −1 at 4, +1 at 2, −1 at 6.', 'D = 0 1 1 0 −1 0, and −1 in the spare cell.', 'Add up: 0 1 2 2 1 1.'],
          answer: '0 1 2 2 1 1',
        },
        {
          title: 'The busiest moment',
          ask: 'Visitors stay 1–3, 2–5, 3–4 (hours, both included). How many are there at most?',
          work: ['+1 at 1, 2, 3 and −1 at 4, 6, 5.', 'Hours 1 to 5: 1, 2, 3, 2, 1.'],
          answer: '3 visitors, in hour 3',
        },
      ],
    },
    { t: 'check', ids: ['pre-q-diff-writes', 'pre-q-diff-size', 'pre-q-diff-cost', 'pre-q-diff-predict', 'pre-q-diff-sweep', 'pre-q-diff-when'] },
    {
      t: 'deeper',
      title: 'Sweep lines, and starting from a real array',
      blocks: [
        {
          t: 'md',
          md: `**Starting values.** If the array already holds values b, set D[0] = b[0] and D[i] = b[i] − b[i − 1]. Then updates and the final prefix pass give b plus all the changes.

**Busiest moment (sweep line).** Meetings [s, e): +1 at s, −1 at e. The prefix sums give how many meetings run at each time, and the largest is the number of rooms needed. When times reach 10⁹, sort the 2m events instead of using an array; that is the sweep line of the Intervals chapter.

**Queries between updates.** A difference array answers only after all updates. Mixed updates and queries need a Fenwick tree with range updates (Range queries chapter).`,
        },
      ],
    },
  ],
}

export const prefix2d: Page = {
  id: 'prefix-2d',
  title: '2D prefix sums',
  summary: 'Store the sum of the box above-left of every cell; then any rectangle sum is four lookups.',
  minutes: 19,
  blocks: [
    {
      t: 'md',
      md: `A map of India is cut into a grid, each cell holding its population. "How many people live in this rectangle?" Adding every cell is slow when there are millions of questions. Extend prefix sums to two dimensions and each answer takes **four lookups**.`,
    },
    {
      t: 'why',
      problem: 'A map is a grid of 1,000 × 1,000 cells, each with its population. Users draw rectangles and ask how many people live inside.',
      first: 'Add every cell of the rectangle.',
      hurts: 'A large rectangle holds up to **10 lakh** cells. Ten thousand users would wait for 10 billion additions.',
      idea: 'Kilometre stones again, but for areas. Store at each corner the total of the **whole box up to the top-left**. A rectangle is a big box with the unwanted parts cut off.',
    },
    {
      t: 'terms',
      items: [
        { term: 'M[r][c]', md: 'The cell in row r and column c.' },
        { term: 'P[r][c]', md: 'The total of the box made of the first r rows and the first c columns.' },
        { term: 'Overlap', md: 'Cells that belong to two boxes. If both boxes are removed, these cells are removed twice.' },
      ],
    },
    { t: 'viz', algo: 'pre-field', caption: 'A map where each number says how often that field is counted. The goal is 1 inside and 0 outside.' },
    {
      t: 'think',
      items: [
        { ask: 'What worked for a list?', md: 'Prepared totals that all start at the same end.' },
        { ask: 'What is "the same end" in a grid?', md: 'A corner. So prepare the total of each box from the **top-left corner**.' },
        { ask: 'How do I cut my rectangle out of such boxes?', md: 'Take the big box and remove the strip above and the strip on the left.' },
        { ask: 'So what is the method?', md: 'Test it on the corner: added once, removed twice, so it stands at −1. Add it back. Big − top − left + corner is the **2D prefix sum**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Cut out the bottom-right 2 × 2 of the grid 1 2 3 / 4 5 6 / 7 8 9',
      items: [
        { title: 'The whole box', md: '1 + 2 + … + 9 = **45**.' },
        { title: 'Cut off the top row', md: '1 + 2 + 3 = 6. That leaves 39.' },
        { title: 'Cut off the left column', md: '1 + 4 + 7 = 12. That leaves 27.' },
        { title: 'What went wrong?', md: 'The corner **1** is in the top row and in the left column. It was cut off twice.' },
        { title: 'Give it back once', md: '27 + 1 = **28**. Check: 5 + 6 + 8 + 9 = 28.' },
      ],
    },
    {
      t: 'viz',
      algo: 'pre-2d-build',
      caption: 'Each P cell = its M cell + the box above + the box to the left − the overlap, which was counted twice. Predict P[2][2].',
      ask: [{ at: 'cell', nth: 6, q: 'pre-q-2d-p22' }],
    },
    {
      t: 'md',
      md: `**P[r][c] = the sum of M's rows 0..r − 1 and columns 0..c − 1**, the box above and to the left. A zero row and column on top and left keep the formulas free of special cases.

For a rectangle, take the big box, cut off the strip above and the strip to the left, and add back the corner both cuts removed:

**P[r2+1][c2+1] − P[r1][c2+1] − P[r2+1][c1] + P[r1][c1]**`,
    },
    {
      t: 'idea',
      md: 'Inclusion–exclusion: add the big box, subtract the two strips, **add back the corner that was subtracted twice**.',
      points: ['build O(R · C)', 'rectangle query O(1)', 'the same four-corner rule builds P and answers queries'],
    },
    {
      t: 'steps',
      title: 'One more: build the table of totals for 1 2 / 3 4',
      items: [
        { title: 'Top left', md: 'S = **1**.' },
        { title: 'Next to it', md: '2 plus everything before it in the row: **3**.' },
        { title: 'Below', md: '3 plus everything above it: **4**.' },
        { title: 'The last one', md: 'Above it is 3 and left of it is 4. Both contain the 1. So 4 + 3 + 4 − **1** = **10**, and 1 + 2 + 3 + 4 is 10.' },
      ],
    },
    {
      t: 'viz',
      algo: 'pre-2d-query',
      caption: 'Four corners of P answer any rectangle of M, whatever its size.',
    },
    {
      t: 'md',
      md: `## Backwards, in two dimensions

The last lesson left notes at the two **ends** of a range. A rectangle has four **corners**, so it needs four notes. Then one pass over the grid turns all the notes into the final numbers.`,
    },
    {
      t: 'viz',
      algo: 'pre-2d-diff',
      caption: 'Updates work in 2D too: four corner writes per rectangle, then one 2D prefix pass.',
    },
    {
      t: 'code',
      title: 'Build and query',
      code: {
        cpp: `vector<vector<long long>> P(R + 1, vector<long long>(C + 1, 0));
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++)
        P[r + 1][c + 1] = M[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
auto rect = [&](int r1, int c1, int r2, int c2) {
    return P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1];
};`,
        java: `long[][] P = new long[R + 1][C + 1];
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++)
        P[r + 1][c + 1] = M[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
// rect(r1, c1, r2, c2):
long sum = P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1];`,
        python: `P = [[0] * (C + 1) for _ in range(R + 1)]
for r in range(R):
    for c in range(C):
        P[r + 1][c + 1] = M[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]

def rect(r1, c1, r2, c2):
    return P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1]`,
        js: `const P = Array.from({ length: R + 1 }, () => new Array(C + 1).fill(0));
for (let r = 0; r < R; r++)
  for (let c = 0; c < C; c++)
    P[r + 1][c + 1] = M[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
const rect = (r1, c1, r2, c2) =>
  P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1];`,
        c: `static long long P[MAXR + 1][MAXC + 1];
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++)
        P[r + 1][c + 1] = M[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
long long rect(int r1, int c1, int r2, int c2) {
    return P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1];
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The forgotten corner',
      md: 'Subtracting both strips removes the top-left corner box twice. Leave out `+ P[r1][c1]` and every answer that does not touch row 0 or column 0 comes out too small.',
    },
    {
      t: 'world',
      items: [
        { place: 'Face detection in cameras', md: 'The Viola–Jones method compares the brightness of boxes, and reads each box from four stored totals.' },
        { place: 'Rainfall maps', md: 'Total rain over any rectangular district, from one table.' },
        { place: 'Games', md: '"How many enemies are in this area?" on a map that does not change.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A seating plan',
          ask: 'The big box up to a corner holds 50 people. The strip above holds 18, the strip on the left 20, and their common corner 7. How many sit in the part you want?',
          work: ['50 − 18 − 20 = 12.', 'The common corner was removed twice, so add 7.'],
          answer: '19 people',
        },
        {
          title: 'Which four lookups?',
          ask: 'The table S has an extra row and column of zeros. For rows 1 to 2 and columns 1 to 3, which cells of S do you read?',
          work: ['The big box ends after row 2 and column 3: S[3][4].', 'The strip above ends before row 1: S[1][4].', 'The strip on the left ends before column 1: S[3][1].', 'The corner is S[1][1].'],
          answer: 'S[3][4] − S[1][4] − S[3][1] + S[1][1]',
        },
      ],
    },
    { t: 'check', ids: ['pre-q-2d-meaning', 'pre-q-2d-corner', 'pre-q-2d-rect', 'pre-q-2d-build-cost', 'pre-q-2d-diff', 'pre-q-2d-order'] },
    {
      t: 'deeper',
      title: 'Higher dimensions and a classic use',
      blocks: [
        {
          t: 'md',
          md: `**3D and beyond.** A 3D box query uses inclusion–exclusion over its 8 corners; in d dimensions there are 2ᵈ terms, with signs alternating by how many coordinates were shifted.

**Max-sum submatrix.** Fix a top row and a bottom row (O(R²) pairs); the column sums between them form a 1D array, solved with Kadane in O(C). Total O(R² · C), much better than O(R² · C²) rectangles.

**Image processing** calls P a *summed-area table*: blurs and face detectors (Viola–Jones) read box sums of any size in O(1).`,
        },
      ],
    },
  ],
}

export const beyondSums: Page = {
  id: 'beyond-sums',
  title: 'Beyond sums: XOR, counts and products',
  summary: 'Any operation you can undo works like addition: prefix XOR, prefix counts, and products from both sides.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `Prefix sums work because subtraction **undoes** addition. Any operation with an undo works the same way. XOR undoes itself; a count is just a sum of 0s and 1s. With no undo, as for products that may hit zero, a **second pass from the right** saves the day.`,
    },
    {
      t: 'why',
      problem: 'Many questions about a range do not ask for a sum. How many vowels are in letters 40 to 90? What is the product of all the numbers except this one?',
      first: 'Loop over the range for every question, as before.',
      hurts: 'It is slow for the same reason: the same cells are visited again and again.',
      idea: 'Ask what made the trick work. We removed the front part, because **subtracting undoes adding**. So any operation that can be undone will do, and for the others we come **from both sides**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'XOR (⊕)', md: 'Compares two numbers bit by bit: equal bits give 0, different bits give 1. So 5 ⊕ 3 = 101 ⊕ 011 = 110 = 6.' },
        { term: 'Undo', md: 'The step that takes you back. For adding it is subtracting. For XOR it is XOR itself: 6 ⊕ 3 = 5.' },
        { term: 'Suffix', md: 'The last part of a list, read from some position to the end.' },
      ],
    },
    { t: 'viz', algo: 'pre-undo', caption: 'Sum, xor and maximum of one week. Only two of them can forget the first days again.' },
    {
      t: 'think',
      items: [
        { ask: 'Why did subtracting work?', md: 'Because it **undoes** adding. The front part disappears without a trace.' },
        { ask: 'Which other operations can be undone?', md: 'Xor undoes itself. Counting is adding 0s and 1s, so it works too.' },
        { ask: 'What about max, or a product with zeros?', md: '9 hides everything smaller, and 0 wipes out everything. What was lost cannot be brought back.' },
        { ask: 'So what is the method?', md: 'If it can be undone, use a prefix array. If not, remove nothing: build one result from the left and one from the right, and join them. These are **prefix and suffix arrays**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Product of all the others, for 3, 1, 4, 2',
      items: [
        { title: 'Why not divide?', md: 'The total is 24, and 24 ÷ 4 = 6 is right. But if one value is 0, you would divide by zero.' },
        { title: 'For the 4, look left', md: '3 × 1 = **3**.' },
        { title: 'For the 4, look right', md: 'only 2, so **2**.' },
        { title: 'Multiply', md: '3 × 2 = **6**. The 4 itself was never used, so nothing has to be undone.' },
      ],
    },
    {
      t: 'viz',
      algo: 'pre-xor',
      caption: 'X[i + 1] = X[i] ⊕ a[i]. The XOR of a range is X[r + 1] ⊕ X[l]: the shared front part cancels because y ⊕ y = 0.',
      ask: [{ at: 'answer', nth: 1, q: 'pre-q-xor-13' }],
    },
    {
      t: 'md',
      md: `**XOR:** x ⊕ x = 0, so XOR is its own undo. **Counts:** add 1 when an element qualifies (a vowel, an even number, a value above t) and 0 otherwise; ranges work exactly as with sums.

**Products** have an undo (division) only while no value is 0 and no modulus gets in the way. The safe method multiplies a **prefix** product from the left by a **suffix** product from the right.`,
    },
    {
      t: 'idea',
      md: 'Prefix arrays work for any operation that can be undone, **and prefix plus suffix arrays cover the ones that cannot**.',
      points: ['XOR: X[r + 1] ⊕ X[l]', 'count: C[r + 1] − C[l]', 'everything except i: prefix[i] combined with suffix[i + 1]'],
    },
    {
      t: 'steps',
      title: 'One more: how many vowels in letters 3 to 7 of "education"?',
      items: [
        { title: 'Turn letters into 0 and 1', md: 'e d u c a t i o n becomes 1 0 1 0 1 0 1 1 0. Now "how many" is a **sum**.' },
        { title: 'Running counts', md: '0 1 1 2 2 3 3 4 5 5.' },
        { title: 'Subtract', md: 'Letters 3 to 7, counting from 0, are c a t i o: P[8] − P[3] = 5 − 2 = **3**.' },
        { title: 'Check', md: 'a, i, o. Three vowels. Any yes-or-no property can be counted like this.' },
      ],
    },
    {
      t: 'md',
      md: `## Counting is adding ones

"How many vowels in this range?" Write 1 for a vowel and 0 for any other letter. The **sum** of the ones is the **count** of the vowels. So nothing new is needed: it is the range sum again.`,
    },
    {
      t: 'viz',
      algo: 'pre-count',
      caption: 'Count instead of add: C[i + 1] = C[i] + 1 for a vowel. Any range count is two lookups.',
    },
    {
      t: 'viz',
      algo: 'pre-product',
      caption: 'Product of all except self: left products in the first pass, right products folded in during the second. No division.',
    },
    {
      t: 'code',
      title: 'Prefix XOR and product except self',
      code: {
        cpp: `vector<int> X(n + 1, 0);
for (int i = 0; i < n; i++) X[i + 1] = X[i] ^ a[i];
int rangeXor = X[r + 1] ^ X[l];

vector<long long> ans(n, 1);
long long left = 1, right = 1;
for (int i = 0; i < n; i++) { ans[i] = left; left *= a[i]; }
for (int i = n - 1; i >= 0; i--) { ans[i] *= right; right *= a[i]; }`,
        java: `int[] X = new int[n + 1];
for (int i = 0; i < n; i++) X[i + 1] = X[i] ^ a[i];
int rangeXor = X[r + 1] ^ X[l];

long[] ans = new long[n];
long left = 1, right = 1;
for (int i = 0; i < n; i++) { ans[i] = left; left *= a[i]; }
for (int i = n - 1; i >= 0; i--) { ans[i] *= right; right *= a[i]; }`,
        python: `X = [0]
for x in a: X.append(X[-1] ^ x)
range_xor = X[r + 1] ^ X[l]

ans, left, right = [1] * n, 1, 1
for i in range(n):
    ans[i] = left; left *= a[i]
for i in range(n - 1, -1, -1):
    ans[i] *= right; right *= a[i]`,
        js: `const X = [0];
for (const x of a) X.push(X[X.length - 1] ^ x);
const rangeXor = X[r + 1] ^ X[l];

const ans = new Array(n).fill(1);
let left = 1, right = 1;
for (let i = 0; i < n; i++) { ans[i] = left; left *= a[i]; }
for (let i = n - 1; i >= 0; i--) { ans[i] *= right; right *= a[i]; }`,
        c: `X[0] = 0;
for (int i = 0; i < n; i++) X[i + 1] = X[i] ^ a[i];
int range_xor = X[r + 1] ^ X[l];

long long left = 1, right = 1;
for (int i = 0; i < n; i++) { ans[i] = left; left *= a[i]; }
for (int i = n - 1; i >= 0; i--) { ans[i] *= right; right *= a[i]; }`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Dividing by the total',
      md: 'total ÷ a[i] breaks when a[i] = 0, and under a modulus it needs a modular inverse that may not exist. The prefix–suffix method never divides.',
    },
    {
      t: 'world',
      items: [
        { place: 'Backups on several disks', md: 'RAID 5 stores the XOR of the data blocks. If one disk fails, XOR of the rest gives it back.' },
        { place: 'Search in text', md: 'Counts of each letter up to every position help tools find a word in a very long text quickly.' },
        { place: 'Sensors', md: 'The highest reading before and after each moment comes from one pass from each side.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'XOR of a range',
          ask: 'a = 5 1 7 2. What is the xor of positions 1 to 2, from prefix xors?',
          work: ['X = 0, 5, 4, 3, 1.', 'X[3] ^ X[1] = 3 ^ 5 = 6.', 'Check: 1 ^ 7 = 6.'],
          answer: '6',
        },
        {
          title: 'All the others',
          ask: 'Without dividing, give the product of all the others for 2 0 3.',
          work: ['For 2: nothing on the left (1) × 0 × 3 = 0.', 'For 0: 2 × 3 = 6.', 'For 3: 2 × 0 = 0.'],
          answer: '0 6 0',
        },
        {
          title: 'Highest so far, from both sides',
          ask: 'Bars 3 1 2. How high is the tallest bar to the left and to the right of the middle one, itself included?',
          work: ['From the left: 3, 3, 3.', 'From the right: 3, 2, 2.', 'At the middle: 3 and 2.'],
          answer: '3 and 2',
        },
      ],
    },
    { t: 'check', ids: ['pre-q-xor-why', 'pre-q-xor-zero', 'pre-q-count-range', 'pre-q-max-no', 'pre-q-product-zero', 'pre-q-product-30'] },
    {
      t: 'deeper',
      title: 'Which operations work, and why',
      blocks: [
        {
          t: 'md',
          md: `Range queries from prefix arrays need an operation that is **associative** with an **inverse**: a *group*, in algebra. Sums (inverse: subtract), XOR (inverse: itself) and products of non-zero numbers modulo a prime (inverse: modular inverse) qualify.

**Max, min and gcd** have no inverse: you cannot remove a[0..l − 1] from a maximum. For a *fixed* split (everything left of i, everything right of i) prefix and suffix arrays still work, as in "product except self" or "maximum except self". For arbitrary ranges use a sparse table (O(1) query for max/min/gcd) or a segment tree.

**XOR zero-sum trick.** A subarray has XOR 0 exactly when two prefix XORs are equal, the balance idea from the lesson on balances with ⊕ in place of +.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: prefix sums',
  summary: 'Every prefix-sum pattern on one page: the formulas, when to use each, and the costs.',
  minutes: 5,
  blocks: [
    {
      t: 'md',
      md: `| The problem says | Reach for |
|---|---|
| many range sums, array fixed | **P[r + 1] − P[l]** |
| subarray with sum k, negatives allowed | prefix + map of **P − k** |
| longest such subarray | map of the **first** index |
| equal 0s and 1s, equal counts | recode to ±1, find **equal prefixes** |
| sum divisible by k | equal **remainders** |
| many range additions, read at the end | **difference array** |
| rectangle sums | **2D prefix**, four corners |
| XOR of a range | **X[r + 1] ⊕ X[l]** |`,
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'build prefix array', time: 'O(n)', space: 'O(n)' },
        { op: 'range sum / XOR / count', time: 'O(1)', note: 'array must not change' },
        { op: 'count or longest subarray with sum k', time: 'O(n) expected', space: 'O(n) map' },
        { op: 'm range additions', time: 'O(m + n)', note: 'difference array' },
        { op: '2D build / rectangle query', time: 'O(R · C) / O(1)' },
      ],
    },
    {
      t: 'code',
      title: 'The three templates',
      code: {
        cpp: `// range sum
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];       // sum(l..r) = P[r+1] - P[l]
// prefix + map
unordered_map<long long, long long> seen{{0, 1}};
for (int x : a) { S += x; ans += seen[S - k]; seen[S]++; }
// difference array
D[l] += v; D[r + 1] -= v;  /* then */ a[i] = running sum of D[0..i]`,
        java: `for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];       // sum(l..r) = P[r+1] - P[l]
Map<Long, Long> seen = new HashMap<>(Map.of(0L, 1L));
for (int x : a) { S += x; ans += seen.getOrDefault(S - k, 0L); seen.merge(S, 1L, Long::sum); }
D[l] += v; D[r + 1] -= v;  /* then */ // a[i] = running sum of D[0..i]`,
        python: `for i in range(n): P[i + 1] = P[i] + a[i]   # sum(l..r) = P[r+1] - P[l]
seen = {0: 1}
for x in a: S += x; ans += seen.get(S - k, 0); seen[S] = seen.get(S, 0) + 1
D[l] += v; D[r + 1] -= v   # then a = running sums of D`,
        js: `for (let i = 0; i < n; i++) P[i + 1] = P[i] + a[i];       // sum(l..r) = P[r+1] - P[l]
const seen = new Map([[0, 1]]);
for (const x of a) { S += x; ans += seen.get(S - k) ?? 0; seen.set(S, (seen.get(S) ?? 0) + 1); }
D[l] += v; D[r + 1] -= v;  // then a = running sums of D`,
        c: `for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];       /* sum(l..r) = P[r+1] - P[l] */
/* prefix + map: offset array when sums are small, else sort or hash */
D[l] += v; D[r + 1] -= v;  /* then a[i] = running sum of D[0..i] */`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The five bugs',
      md: '1. `int` prefix sums that overflow. 2. `P[r] − P[l]` (off by one). 3. Forgetting the empty prefix {0: 1}. 4. Negative `%`. 5. Overwriting the first index when you need the longest.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: prefix sums',
  summary: 'Twenty questions across the whole chapter. Answer without looking back, then read every explanation.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions from every lesson of the chapter, mixed. Aim for 16 or more before moving on to two pointers.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'pre-t-build',
        'pre-t-p-last',
        'pre-t-range',
        'pre-t-range-fill',
        'pre-t-queries',
        'pre-t-balance',
        'pre-t-count-k',
        'pre-t-longest',
        'pre-t-window-fail',
        'pre-t-zero-one',
        'pre-t-mod',
        'pre-t-mod-neg',
        'pre-t-diff-final',
        'pre-t-diff-rooms',
        'pre-t-2d',
        'pre-t-2d-terms',
        'pre-t-xor',
        'pre-t-which',
        'pre-t-match',
        'pre-t-order',
      ],
    },
  ],
}
