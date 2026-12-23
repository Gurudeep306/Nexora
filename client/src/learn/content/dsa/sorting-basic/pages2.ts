import type { Page } from '../../../types'

/* Elementary sorts, lessons 5–6 (stability, comparators), the cheatsheet and the chapter test. */

export const stability: Page = {
  id: 'stability',
  title: 'Stability and sorting by two keys',
  summary: 'A stable sort keeps equal items in the order they came in. That lets you sort by several keys: the least important first, the most important last.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `An exam portal lists students by roll number. Now sort them by marks. Should two students with 80 marks stay in roll-number order? A **stable** sort keeps equal items in their original order. Below, cards are sorted by number; the letter remembers which came first.`,
    },
    {
      t: 'viz',
      algo: 'sb-unstable',
      caption: 'Selection sort’s long swap carries a card past its twin. Watch the letters on the equal numbers.',
    },
    {
      t: 'viz',
      algo: 'sb-stable',
      caption: 'Insertion sort moves a card left only past strictly bigger numbers, so it can never pass a twin. Pause when the key meets an equal card.',
      ask: [{ at: 'cmp', nth: 1, q: 'sb-q-stable-stop' }],
    },
    {
      t: 'md',
      md: `Stability comes from **how** a sort moves items:

- **Bubble** and **insertion** move items only past neighbours that are strictly out of order: stable.
- **Selection** swaps across a distance and can jump over an equal item: not stable.

Writing \`>=\` instead of \`>\` in insertion or bubble sort breaks stability, because equal items then pass each other.`,
    },
    {
      t: 'idea',
      md: 'To sort by key A, ties broken by key B: **sort by B first, then stable-sort by A**. Or sort once with a comparator on the pair (A, B).',
      points: ['stable: equal items keep their order', 'bubble, insertion, merge: stable', 'selection, heap, quick: not stable'],
    },
    {
      t: 'viz',
      algo: 'sb-two-keys',
      caption: 'Rank by marks, ties alphabetical: a name sort, then a stable marks sort.',
    },
    {
      t: 'code',
      title: 'Stable sorting in each language',
      code: {
        cpp: `// std::sort is NOT stable; std::stable_sort is.
stable_sort(v.begin(), v.end(), [](const Student& x, const Student& y) {
    return x.marks > y.marks;          // equal marks keep their order
});`,
        java: `// Collections.sort, List.sort and Arrays.sort on objects are stable (Timsort).
list.sort((x, y) -> Integer.compare(y.marks, x.marks));`,
        python: `# sorted() and list.sort() are always stable (Timsort).
students.sort(key=lambda s: -s.marks)`,
        js: `// Array.prototype.sort has been stable since ES2019.
students.sort((x, y) => y.marks - x.marks);`,
        c: `/* qsort is NOT stable. Break ties by the original index to make it so. */
int cmp(const void *p, const void *q) {
    const struct student *x = p, *y = q;
    if (x->marks != y->marks) return y->marks - x->marks;
    return x->index - y->index;         /* original position decides ties */
}`,
      },
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'When stability is asked about',
      md: 'Sorting records already ordered by time, by name, or by id, and asking for "ties in the original order". Name the stable call in your language, or add the original index as the last key.',
    },
    { t: 'check', ids: ['sb-q-stable-def', 'sb-q-stable-which', 'sb-q-stable-why', 'sb-q-two-keys-order', 'sb-q-stable-result', 'sb-q-stable-lang'] },
  ],
}

export const comparators: Page = {
  id: 'comparators',
  title: 'Custom comparators',
  summary: 'A sort only asks “should x come before y?”. A comparator answers it, so one sort can order by length, by several fields, or by a rule like the largest-number join.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A dictionary app wants short words first, and words of equal length in dictionary order. You do not need a new sort for that. Every sort asks one question again and again: should x come before y? A **comparator** is a function that answers it.`,
    },
    {
      t: 'viz',
      algo: 'sb-comparator',
      caption: 'Insertion sort with a comparator: length first, letters on a tie. The sort itself is unchanged.',
    },
    {
      t: 'md',
      md: `Each language phrases the question its own way:

- **C++**: \`less(x, y)\` returns true if x goes first.
- **Java, JavaScript, C**: \`compare(x, y)\` returns a negative number if x goes first, positive if y does, 0 for a tie.
- **Python**: a **key** function; values are sorted by their keys. Tuples compare field by field, so \`key=lambda w: (len(w), w)\` is length, then letters.`,
    },
    {
      t: 'idea',
      md: 'A comparator must be **consistent**: if x is before y and y is before z, then x is before z, and it must never say both x before y and y before x.',
      points: ['C++: return true if x goes first', 'Java/JS/C: negative, zero, positive', 'Python: a key, tuples for several fields'],
    },
    {
      t: 'code',
      title: 'By length, then alphabetically',
      code: {
        cpp: `sort(w.begin(), w.end(), [](const string& x, const string& y) {
    if (x.size() != y.size()) return x.size() < y.size();
    return x < y;
});`,
        java: `w.sort(Comparator.comparingInt(String::length)
              .thenComparing(Comparator.naturalOrder()));`,
        python: `w.sort(key=lambda x: (len(x), x))`,
        js: `w.sort((x, y) => x.length - y.length || (x < y ? -1 : x > y ? 1 : 0));`,
        c: `int cmp(const void *p, const void *q) {
    const char *x = *(const char *const *)p, *y = *(const char *const *)q;
    size_t a = strlen(x), b = strlen(y);
    if (a != b) return a < b ? -1 : 1;
    return strcmp(x, y);
}
qsort(w, n, sizeof(char *), cmp);`,
      },
    },
    {
      t: 'viz',
      algo: 'sb-largest',
      caption: 'Arrange numbers into the largest number: x goes first when x then y beats y then x. Pause and judge the first pair yourself.',
      ask: [{ at: 'shift', nth: 1, q: 'sb-q-cmp-largest' }],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'return x − y can overflow',
      md: 'In Java and C, `return x - y` breaks when the values are large: 2,000,000,000 − (−2,000,000,000) overflows to a negative number. Use `Integer.compare(x, y)` in Java and `(x > y) - (x < y)` in C.',
    },
    { t: 'check', ids: ['sb-q-cmp-sign', 'sb-q-cmp-len', 'sb-q-cmp-overflow', 'sb-q-cmp-desc', 'sb-q-cmp-largest2', 'sb-q-cmp-zero', 'sb-q-cmp-consistent'] },
    {
      t: 'deeper',
      title: 'Why the largest-number rule is a valid order',
      blocks: [
        {
          t: 'md',
          md: `Write x · y for the join of x then y. Treat a number with d digits as a value v and its size 10^d. Then x · y > y · x is the same as v_x / (10^{d_x} − 1) > v_y / (10^{d_y} − 1): each number gets a fixed score, and the rule just compares scores. Comparing fixed scores is always consistent, so any correct sort produces the best order, and swapping any neighbouring pair in it could only make the number smaller.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: elementary sorts',
  summary: 'The three sorts side by side: how they work, what they cost, when to use them, and the comparator syntax in five languages.',
  minutes: 5,
  blocks: [
    {
      t: 'md',
      md: `| | Bubble | Selection | Insertion |
|---|---|---|---|
| one step | swap neighbours out of order | swap the minimum to the front | shift bigger values, drop the key |
| invariant | last k cells final | first k cells final | first k cells sorted |
| best | O(n), early exit | O(n²) | O(n) |
| worst | O(n²) | O(n²) | O(n²) |
| swaps / writes | = inversions | ≤ n − 1 | = inversions |
| stable | yes | no | yes |
| adaptive | yes | no | yes |`,
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'bubble sort', time: 'O(n²), O(n) if sorted', space: 'O(1)' },
        { op: 'selection sort', time: 'O(n²) always', space: 'O(1)', note: 'fewest writes' },
        { op: 'insertion sort', time: 'O(n + inversions)', space: 'O(1)', note: 'best for small or nearly sorted' },
        { op: 'k smallest by selection', time: 'O(n · k)', space: 'O(1)' },
        { op: 'library sort', time: 'O(n log n)', space: 'O(log n) to O(n)', note: 'next chapter' },
      ],
    },
    {
      t: 'code',
      title: 'Sort descending, then by name',
      code: {
        cpp: `sort(v.begin(), v.end(), [](auto& x, auto& y) {
    if (x.marks != y.marks) return x.marks > y.marks;
    return x.name < y.name;
});`,
        java: `v.sort(Comparator.comparingInt((Student s) -> -s.marks)
              .thenComparing(s -> s.name));`,
        python: `v.sort(key=lambda s: (-s.marks, s.name))`,
        js: `v.sort((x, y) => y.marks - x.marks || x.name.localeCompare(y.name));`,
        c: `int cmp(const void *p, const void *q) {
    const struct student *x = p, *y = q;
    if (x->marks != y->marks) return x->marks < y->marks ? 1 : -1;
    return strcmp(x->name, y->name);
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The five bugs',
      md: '1. JavaScript `sort()` without a comparator on numbers. 2. `>=` in insertion or bubble sort, which breaks stability. 3. `return x - y` overflowing. 4. Reading a[j] before checking j ≥ 0. 5. Expecting `std::sort` or `qsort` to keep ties in order.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: elementary sorts',
  summary: 'Twenty questions across the whole chapter. Answer without looking back, then read every explanation.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions from every lesson of the chapter, mixed. Aim for 16 or more before moving on to merge sort and quick sort.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'sb-t-why',
        'sb-t-gap',
        'sb-t-bubble-pass',
        'sb-t-bubble-passes',
        'sb-t-bubble-swaps',
        'sb-t-sel-trace',
        'sb-t-sel-count',
        'sb-t-sel-swaps',
        'sb-t-ins-trace',
        'sb-t-ins-shifts',
        'sb-t-ins-best',
        'sb-t-adaptive',
        'sb-t-stable',
        'sb-t-stable-break',
        'sb-t-two-keys',
        'sb-t-cmp-python',
        'sb-t-cmp-sign',
        'sb-t-largest',
        'sb-t-which',
        'sb-t-match',
      ],
    },
  ],
}
