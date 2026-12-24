import type { Page } from '../../../types'

/* Intervals: merging, inserting and intersecting, and the greedy choices that sort by end. */

export const whatIsAnInterval: Page = {
  id: 'what-is-an-interval',
  title: 'What an interval is, and when two of them clash',
  summary: 'A booking, a shift, a road closed from one place to another: each is just a start and an end. Two short questions tell whether any two of them meet.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `A meeting room has one booking from 4 to 8. Somebody asks for 7 to 9. You see the clash at once. Now write down the exact rule you used, so that a computer can use it for a million bookings. That is harder than it looks.`,
    },
    {
      t: 'why',
      problem: 'A booking site must refuse a request when it shares even one hour with an existing booking.',
      first: 'Mark every hour of both bookings and see whether one hour is marked twice.',
      hurts: 'For bookings in **minutes over a year** that is more than 5 lakh marks per booking, to answer a single yes or no.',
      idea: 'Forget the inside. A booking is fully described by **two numbers**, its start and its end. And it is easier to say when two do **not** clash: one is over before the other begins.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Interval [s, e]', md: 'Everything from the start s to the end e. Square brackets mean that both ends belong to it.' },
        { term: 'Half-open [s, e)', md: 'The start belongs to it, the end does not. So [9, 10) and [10, 11) do not share a moment.' },
        { term: 'Overlap', md: 'Two intervals share at least one point.' },
        { term: 'Timeline', md: 'The line on which the starts and ends are placed: hours, days, kilometres or memory addresses.' },
      ],
    },
    {
      t: 'think',
      items: [
        { ask: 'What do I need to know about a booking?', md: 'Not its hours, only where it **starts** and where it **ends**.' },
        { ask: 'In how many ways can two bookings clash?', md: 'Many: left, right, inside, around, equal. That is a lot to check.' },
        { ask: 'And in how many ways can they **not** clash?', md: 'Only two. The first is over before the second begins, or the other way round.' },
        { ask: 'Then what do I test?', md: 'The easy opposite. If neither of the two is true, they clash.' },
        { ask: 'So what is the idea?', md: 'Two numbers for each **interval**, and two comparisons for each pair.' },
      ],
    },
    {
      t: 'steps',
      title: 'Does [5, 9] clash with [7, 12], [1, 3] and [9, 10]?',
      items: [
        { title: '[7, 12]', md: 'Is one over before the other begins? 9 < 7, no. 12 < 5, no. So they **clash**.' },
        { title: 'Where exactly?', md: 'From the later start, 7, to the earlier end, 9: they share **[7, 9]**.' },
        { title: '[1, 3]', md: '3 < 5, yes. It is over before the other begins. **No clash.**' },
        { title: '[9, 10]', md: '9 < 9 is false, so they clash in the single point 9. If your ends are half-open, they do not.' },
      ],
    },
    {
      t: 'viz',
      algo: 'iv-relations',
      caption: 'B passes through the day while A stays. Before each frame, decide for yourself: clash or not?',
      ask: [{ at: 'clash', nth: 2, q: 'iv-q-rel-share' }],
    },
    {
      t: 'md',
      md: `## Why ask the question backwards

Two intervals can overlap in many ways: B sticks out on the left, or on the right, or lies inside A, or covers A. It is easy to forget one.

They can be **apart** in only two ways: B before A, or B after A. Test these two, and everything else is a clash.`,
    },
    {
      t: 'idea',
      md: '**Two intervals clash unless one ends before the other starts.** Two comparisons, however long they are.',
      points: ['Shared part: larger start to smaller end', 'Inside does not matter, only the four ends', 'Decide first whether touching counts'],
    },
    {
      t: 'md',
      md: `## From two to many

A list of 1,00,000 bookings has about 5 billion pairs, so even a quick test is too slow for all of them. The rest of the chapter is about **putting intervals in order** first:

1. Sort by **start**: merge, insert, intersect.
2. Sort by **end**: choose as many as possible.
3. Split them into **events** and sweep over time: rooms, crowds, busiest moment.`,
    },
    {
      t: 'world',
      items: [
        { place: 'Calendars', md: '"This clashes with another event" is the two-comparison test.' },
        { place: 'Hotel booking', md: 'The leaving day of one guest can be the arrival day of the next, so stays are half-open.' },
        { place: 'Games', md: 'Two rectangles collide when their intervals overlap across and also downwards.' },
        { place: 'Memory', md: 'A program\'s blocks are address intervals. Two that overlap mean a serious bug.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Do they touch?',
          ask: 'Do 2–6 and 6–9 clash?',
          work: ['If both ends belong to them, they share the point 6.', 'For meetings, the first is over at 6 and the second may begin.'],
          answer: 'Closed ends: yes. Half-open: no. Decide this first',
        },
        {
          title: 'What do they share?',
          ask: 'What is the common part of 3–10 and 5–7?',
          work: ['Larger start: 5. Smaller end: 7.', '5–7 lies completely inside the other.'],
          answer: '5–7',
        },
        {
          title: 'Three at once',
          ask: 'What is the common part of 1–8, 4–9 and 2–6?',
          work: ['Largest start: 4.', 'Smallest end: 6.'],
          answer: '4–6',
        },
      ],
    },
    { t: 'check', ids: ['iv-q-rel-rule', 'iv-q-rel-common', 'iv-q-rel-half', 'iv-q-rel-apart'] },
  ],
}

export const merging: Page = {
  id: 'merging',
  title: 'Sort by start, then merge',
  summary: 'Overlapping intervals only ever overlap their neighbours once the list is sorted by start. One pass then merges them all.',
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `A calendar shows busy times 1–3, 2–6, 8–10 and 9–12. When are you really busy? Merge what overlaps: **1–6 and 8–12**. Interviews ask this in many costumes, and one idea solves them all.`,
    },
    {
      t: 'why',
      problem: 'Ten colleagues share their calendars. You want one line that shows when **anybody** is busy.',
      first: 'Compare each busy time with all the others, and join those that overlap.',
      hurts: 'Joining makes a longer block, which may now touch another one you had already passed. So you must go round **again and again**.',
      idea: 'Put them in order of their **start**. Then whatever can touch the present block comes next in the list. One walk is enough.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Block', md: 'The merged interval that is growing now.' },
        { term: 'Extend', md: 'Move the end of the block further to the right.' },
        { term: 'Close', md: 'The block is finished, because the next start lies after its end.' },
      ],
    },
    { t: 'viz', algo: 'iv-calendars', caption: 'Five appointments, sorted by start. The bottom row is the answer.' },
    {
      t: 'think',
      items: [
        { ask: 'Why must I go round again and again?', md: 'Because a block that has grown can touch something I passed earlier.' },
        { ask: 'When could that never happen?', md: 'If everything I passed were surely finished.' },
        { ask: 'Which order guarantees that?', md: 'By **start**. All later ones start later, so none can reach back before the present start.' },
        { ask: 'What do I have to remember while walking?', md: 'Only the present block, and really only its end.' },
        { ask: 'So what is the method?', md: 'Sort by start, then stretch the block or open a new one. This is **merging intervals**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Merge 6–9, 1–4, 3–5, 8–11',
      items: [
        { title: 'Sort by start', md: '1–4, 3–5, 6–9, 8–11.' },
        { title: 'Begin with 1–4', md: 'This is the first block.' },
        { title: '3–5', md: '3 is at most 4, so it touches. The block grows to **1–5**.' },
        { title: '6–9', md: '6 is after 5. Close 1–5 and begin a new block.' },
        { title: '8–11', md: '8 is at most 9. The block grows to **6–11**. Result: 1–5 and 6–11.' },
      ],
    },
    {
      t: 'md',
      md: `An interval [s, e] covers every point from s to e. Two intervals [a, b] and [c, d] **overlap** when each starts before the other ends: **a ≤ d and c ≤ b**. In this lesson both ends count, so [1, 3] and [3, 5] touch and merge into [1, 5].`,
    },
    {
      t: 'viz',
      algo: 'iv-merge',
      caption: 'After sorting, an interval can only overlap the block just before it. Pause and predict where the block ends.',
      ask: [{ at: 'extend', nth: 2, q: 'iv-q-merge-end' }],
    },
    {
      t: 'idea',
      md: '**Sort by start.** Keep one growing block. If the next start is ≤ the block\'s end, stretch the end to the larger of the two ends; otherwise close the block and start a new one.',
      points: ['Sorting: O(n log n); the walk: O(n)', 'Take max of the ends: [1, 10] swallows [2, 3]', 'Merged blocks come out sorted and apart'],
    },
    {
      t: 'steps',
      title: 'One more: one inside another, 1–10, 2–3, 10–12',
      items: [
        { title: 'Begin with 1–10', md: 'The first block ends at 10.' },
        { title: '2–3', md: '2 is before 10, so they overlap. But the new end is the **larger** of 10 and 3. The block still ends at **10**.' },
        { title: '10–12', md: '10 is not after 10. They touch, so the block grows to **1–12**.' },
        { title: 'The typical mistake', md: 'Writing "end = 3" at the second step. Then 10–12 would open a wrong new block.' },
      ],
    },
    {
      t: 'code',
      title: 'Merge intervals',
      code: {
        cpp: `vector<array<int,2>> merge(vector<array<int,2>> v) {
    sort(v.begin(), v.end());                 // by start, then end
    vector<array<int,2>> out;
    for (auto& iv : v) {
        if (!out.empty() && iv[0] <= out.back()[1])
            out.back()[1] = max(out.back()[1], iv[1]);
        else
            out.push_back(iv);
    }
    return out;
}`,
        java: `static List<int[]> merge(int[][] v) {
    Arrays.sort(v, (x, y) -> Integer.compare(x[0], y[0]));
    List<int[]> out = new ArrayList<>();
    for (int[] iv : v) {
        if (!out.isEmpty() && iv[0] <= out.get(out.size() - 1)[1]) {
            int[] last = out.get(out.size() - 1);
            last[1] = Math.max(last[1], iv[1]);
        } else {
            out.add(new int[]{iv[0], iv[1]});
        }
    }
    return out;
}`,
        python: `def merge(v):
    v.sort()
    out = []
    for s, e in v:
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out`,
        js: `function merge(v) {
  v.sort((x, y) => x[0] - y[0]);
  const out = [];
  for (const [s, e] of v) {
    const last = out[out.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
}`,
        c: `int by_start(const void *p, const void *q) {
    const int *x = p, *y = q;
    return (x[0] > y[0]) - (x[0] < y[0]);
}
/* v has n rows of {start, end}; out gets the merged rows; returns how many */
int merge(int (*v)[2], int n, int (*out)[2]) {
    qsort(v, n, sizeof v[0], by_start);
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (k > 0 && v[i][0] <= out[k - 1][1]) {
            if (v[i][1] > out[k - 1][1]) out[k - 1][1] = v[i][1];
        } else {
            out[k][0] = v[i][0]; out[k][1] = v[i][1]; k++;
        }
    }
    return k;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Taking the new end instead of the larger end',
      md: 'Writing **block.end = e** breaks on [1, 10], [2, 3]: the block would shrink to [1, 3]. Always take **max(block.end, e)**.',
    },
    {
      t: 'md',
      md: `Sorting also answers **"is any interval inside another?"** Sort by start, and on equal starts put the **longer one first**. Then an interval is covered exactly when its end is at most the farthest end seen so far.`,
    },
    {
      t: 'viz',
      algo: 'iv-covered',
      caption: 'The farthest end so far decides everything. Pause and predict whether the next interval is covered.',
      ask: [{ at: 'keep', nth: 2, q: 'iv-q-covered-next' }],
    },
    {
      t: 'deeper',
      title: 'Why sorting is enough',
      blocks: [
        {
          t: 'md',
          md: `Suppose intervals X and Z overlap and Y sits between them in start order. Then Y starts no later than Z, and Z starts no later than X ends. So Y also starts before X ends: Y overlaps X too. Overlaps never skip over an interval, so comparing each one with the current block is enough.`,
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Free time', md: 'The gaps between the merged busy blocks are the times when everybody is free.' },
        { place: 'Reading files', md: 'Nearby byte ranges are merged, so that the disk is asked once and not many times.' },
        { place: 'Highlighting text', md: 'Two marks that overlap are drawn as one.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Do it yourself',
          ask: 'Merge 5–6, 1–3, 2–4, 6–8.',
          work: ['Sorted: 1–3, 2–4, 5–6, 6–8.', '1–3 grows to 1–4. 5 is after 4, so a new block.', '5–6 grows to 5–8.'],
          answer: '1–4 and 5–8',
        },
        {
          title: 'Free time',
          ask: 'Working day 9–17. Busy: 10–12, 9–11, 14–15. When is there free time?',
          work: ['Merged: 9–12 and 14–15.', 'Take the gaps, and the rest at the end.'],
          answer: '12–14 and 15–17',
        },
        {
          title: 'Total length',
          ask: 'How long do 1–5 and 3–7 last together, if shared time counts once?',
          work: ['4 + 4 = 8 would count 3–5 twice.', 'Merged: 1–7.'],
          answer: '6',
        },
      ],
    },
    { t: 'check', ids: ['iv-q-overlap-rule', 'iv-q-merge-result', 'iv-q-merge-count', 'iv-q-merge-max', 'iv-q-touch', 'iv-q-merge-fill', 'iv-q-covered-count'] },
  ],
}

export const insert: Page = {
  id: 'insert',
  title: 'Insert, remove and intersect',
  summary: 'When a list is already sorted and has no overlaps, one pass with pointers inserts a new interval, cuts one out, or finds the common time of two lists. No sorting needed.',
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `Your calendar is already clean: sorted, no overlaps. A new meeting arrives. Sorting again would cost O(n log n), but the list is in order already, so a **single pass** can place it.`,
    },
    {
      t: 'why',
      problem: 'A calendar with 1,000 meetings is kept sorted and without overlaps. New meetings arrive all day.',
      first: 'Add the new one at the end, sort again and merge again.',
      hurts: 'All 1,000 were in order already. Sorting them again for one new meeting costs about 10,000 comparisons.',
      idea: 'Most meetings have nothing to do with the new one. They lie completely **before** it or completely **after** it. Only the few in between must be joined.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Clean list', md: 'Sorted by start, and no two intervals overlap.' },
        { term: 'Swallow', md: 'Join an overlapping interval into the new one, which grows to cover both.' },
        { term: 'Intersection', md: 'The time that two intervals have in common.' },
      ],
    },
    { t: 'viz', algo: 'iv-slot', caption: 'Two lists of free times. The one that ends first is always the one to leave.' },
    {
      t: 'think',
      items: [
        { ask: 'What is already done?', md: 'The list is sorted and has no overlaps. I do not want to pay for that again.' },
        { ask: 'Which meetings change?', md: 'Only those that touch the new one. They stand side by side in the list.' },
        { ask: 'How do I recognise the others?', md: 'They end before the new one starts, or start after it ends.' },
        { ask: 'And two whole lists?', md: 'The same thought with one finger on each. The one that ends first has met everything it can meet.' },
        { ask: 'So what is the method?', md: 'Before, touching, after: one pass. For two lists, **two pointers**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Insert 5–9 into 1–2, 4–6, 8–10, 12–14',
      items: [
        { title: '1–2', md: 'Ends before 5. Copy it unchanged.' },
        { title: '4–6', md: 'Overlaps. The new one grows to **4–9**.' },
        { title: '8–10', md: 'Overlaps the grown one. It becomes **4–10**.' },
        { title: '12–14', md: 'Starts after 10. So write 4–10 now, and copy 12–14.' },
        { title: 'Result', md: '1–2, **4–10**, 12–14.' },
      ],
    },
    {
      t: 'md',
      md: `Walk the list in three parts. Intervals that **end before** the new one starts stay as they are. Intervals that **overlap** it get swallowed: the new interval stretches to cover them. The rest come after, unchanged.`,
    },
    {
      t: 'viz',
      algo: 'iv-insert',
      caption: 'Three loops, one pass. Pause and predict the new interval after the next swallow.',
      ask: [{ at: 'absorb', nth: 2, q: 'iv-q-insert-end' }],
    },
    {
      t: 'code',
      title: 'Insert into a sorted, clean list',
      code: {
        cpp: `vector<array<int,2>> insert(const vector<array<int,2>>& v, int s, int e) {
    vector<array<int,2>> out;
    size_t i = 0;
    while (i < v.size() && v[i][1] < s) out.push_back(v[i++]);
    while (i < v.size() && v[i][0] <= e) {
        s = min(s, v[i][0]); e = max(e, v[i][1]); i++;
    }
    out.push_back({s, e});
    while (i < v.size()) out.push_back(v[i++]);
    return out;
}`,
        java: `static List<int[]> insert(int[][] v, int s, int e) {
    List<int[]> out = new ArrayList<>();
    int i = 0;
    while (i < v.length && v[i][1] < s) out.add(v[i++]);
    while (i < v.length && v[i][0] <= e) {
        s = Math.min(s, v[i][0]); e = Math.max(e, v[i][1]); i++;
    }
    out.add(new int[]{s, e});
    while (i < v.length) out.add(v[i++]);
    return out;
}`,
        python: `def insert(v, s, e):
    out, i = [], 0
    while i < len(v) and v[i][1] < s:
        out.append(v[i]); i += 1
    while i < len(v) and v[i][0] <= e:
        s, e = min(s, v[i][0]), max(e, v[i][1]); i += 1
    out.append([s, e])
    return out + v[i:]`,
        js: `function insert(v, s, e) {
  const out = [];
  let i = 0;
  while (i < v.length && v[i][1] < s) out.push(v[i++]);
  while (i < v.length && v[i][0] <= e) {
    s = Math.min(s, v[i][0]); e = Math.max(e, v[i][1]); i++;
  }
  out.push([s, e]);
  while (i < v.length) out.push(v[i++]);
  return out;
}`,
        c: `int insert(int (*v)[2], int n, int s, int e, int (*out)[2]) {
    int i = 0, k = 0;
    while (i < n && v[i][1] < s) { out[k][0] = v[i][0]; out[k][1] = v[i][1]; k++; i++; }
    while (i < n && v[i][0] <= e) {
        if (v[i][0] < s) s = v[i][0];
        if (v[i][1] > e) e = v[i][1];
        i++;
    }
    out[k][0] = s; out[k][1] = e; k++;
    while (i < n) { out[k][0] = v[i][0]; out[k][1] = v[i][1]; k++; i++; }
    return k;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Removing a range works the same way',
      md: 'To cut [a, b] out of a clean list, walk once. An interval that misses [a, b] stays. One that overlaps leaves at most two pieces: the part before a and the part after b.',
    },
    {
      t: 'md',
      md: `## When can two people meet?

Asha is free 2–5 and 7–10. Ravi is free 4–8. Together they are free 4–5 and 7–8.

Reading both lists at the same time gives this, with one finger in each list, just as when two sorted lists are merged.`,
    },
    {
      t: 'md',
      md: `Two people send their free times, each list sorted and clean. When can they meet? Look at the **front** of both lists. Their common time is **[max of the starts, min of the ends]** if that is not empty. Then drop the interval that **ends first**: nothing later can meet it.`,
    },
    {
      t: 'viz',
      algo: 'iv-intersect',
      caption: 'Two pointers, like merging two sorted lists. Pause and predict which list moves on.',
      ask: [{ at: 'common', nth: 3, q: 'iv-q-intersect-move' }],
    },
    {
      t: 'idea',
      md: 'On a sorted, clean list, think **two pointers**, not sorting. The overlap of [a, b] and [c, d] is **[max(a, c), min(b, d)]**, and it is empty when max(a, c) > min(b, d).',
      points: ['Insert: O(n), one pass', 'Intersect two lists: O(m + n)', 'Move the pointer whose interval ends first'],
    },
    {
      t: 'steps',
      title: 'One more: take 3–9 away from 1–4, 5–7, 8–12',
      items: [
        { title: '1–4', md: 'The part before 3 stays: **1–3**.' },
        { title: '5–7', md: 'Lies completely inside 3–9. It disappears.' },
        { title: '8–12', md: 'The part after 9 stays: **9–12**.' },
        { title: 'Result', md: '1–3 and 9–12. One interval can lose its end, its beginning, everything, or its **middle**. Then two pieces are left.' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Calendar apps', md: 'Adding or cancelling one event touches only its neighbours.' },
        { place: 'Firewalls', md: 'Allowed address ranges are kept as a clean list, and new ranges are merged in.' },
        { place: 'Finding a slot', md: '"Find a time" intersects everybody\'s free lists.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'No overlap at all',
          ask: 'Insert 3–4 into 1–2, 6–8.',
          work: ['1–2 ends before 3: copy it.', '6–8 starts after 4: write 3–4 first.'],
          answer: '1–2, 3–4, 6–8',
        },
        {
          title: 'Two lists',
          ask: 'What do 0–4, 7–10 and the list with only 3–8 share?',
          work: ['0–4 and 3–8 share 3–4. 0–4 ends first, so move on.', '7–10 and 3–8 share 7–8.'],
          answer: '3–4 and 7–8',
        },
        {
          title: 'How far to search?',
          ask: '1,000 meetings in order. How many looks to find where a new one belongs?',
          work: ['The starts are sorted, so halving works.', '2¹⁰ = 1,024.'],
          answer: 'About 10',
        },
      ],
    },
    { t: 'check', ids: ['iv-q-insert-result', 'iv-q-insert-before', 'iv-q-remove', 'iv-q-intersect-formula', 'iv-q-intersect-result', 'iv-q-insert-fill', 'iv-q-intersect-why'] },
  ],
}

export const greedy: Page = {
  id: 'greedy',
  title: 'Keep the most, hit them all',
  summary: 'Two classic greedy problems, both solved by sorting by end: keep the most non-overlapping intervals, and find the fewest points that touch every interval.',
  minutes: 19,
  blocks: [
    {
      t: 'md',
      md: `One hall, many talk requests. Which talks should you accept to hold the **most** talks? Picking the shortest talk fails, and so does picking the earliest start. The rule that always works: pick the talk that **ends first**.`,
    },
    {
      t: 'why',
      problem: 'One hall, eleven requests, and many of them clash. The college wants to host as many talks as possible.',
      first: 'Try all selections and keep the largest one without a clash.',
      hurts: 'Eleven talks have 2,048 selections. Forty talks have about **a trillion**.',
      idea: 'Think about what the first talk leaves behind. Only its **end** matters for the others: the earlier it is over, the more of the day is left. So take the one that ends first, and repeat.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Greedy', md: 'Take the choice that looks best now, and never undo it.' },
        { term: 'Compatible', md: 'Two talks that do not clash.' },
        { term: 'Exchange argument', md: 'A proof: any best plan can be changed to begin with our choice, without losing a talk.' },
      ],
    },
    { t: 'viz', algo: 'iv-three-rules', caption: 'The same four requests under three rules. Only one of them accepts two.' },
    {
      t: 'think',
      items: [
        { ask: 'What can go wrong with a choice?', md: 'It blocks others. So a good choice blocks as little as possible.' },
        { ask: 'What does a chosen talk leave free?', md: 'Everything after its **end**. Its start plays no part any more.' },
        { ask: 'Which first talk leaves the most?', md: 'The one that ends first. Any other first talk could be exchanged for it, and no later one would suffer.' },
        { ask: 'And after that?', md: 'The same question again for the talks that still fit.' },
        { ask: 'So what is the method?', md: 'Sort by end, take whatever fits. This is a **greedy** choice, and the exchange proves it.' },
      ],
    },
    {
      t: 'steps',
      title: 'Talks 1–8, 2–4, 3–5, 5–7, 6–9 (one may start when another ends)',
      items: [
        { title: 'Why not the earliest start?', md: '1–8 starts first and blocks nearly the whole day. Only **one** talk.' },
        { title: 'Sort by end', md: '2–4, 3–5, 5–7, 1–8, 6–9.' },
        { title: 'Take 2–4', md: 'It ends first. The hall is free from 4.' },
        { title: '3–5', md: 'Starts at 3, before 4. Skip it.' },
        { title: '5–7', md: 'Starts at 5. **Take it.** 1–8 and 6–9 start before 7, so skip both. Two talks, and no plan has three.' },
      ],
    },
    {
      t: 'md',
      md: `From here on, meetings are **half-open**: [s, e) includes s but not e. A talk ending at 10 and one starting at 10 do not clash. Each cell on the timeline is one slot, so [3, 5) fills cells 3 and 4.`,
    },
    {
      t: 'viz',
      algo: 'iv-erase',
      caption: 'Sorted by end, each kept talk leaves the most room for the rest. Pause and predict the next talk kept.',
      ask: [{ at: 'keep', nth: 2, q: 'iv-q-erase-next' }],
    },
    {
      t: 'idea',
      md: '**Sort by end.** Keep a talk when it starts at or after the end of the last kept one. The number dropped is the fewest you must remove so that nothing overlaps.',
      points: ['Earliest end leaves the most room', 'Remove count = n − kept', 'O(n log n) for the sort'],
    },
    {
      t: 'steps',
      title: 'One more: as few arrows as possible for the balloons 1–6, 2–8, 7–12, 10–16',
      items: [
        { title: 'Sort by end', md: '1–6, 2–8, 7–12, 10–16.' },
        { title: 'The first one must be hit', md: 'Shoot as far right as possible: at its end, **6**. That hits 2–8 as well.' },
        { title: 'Next one still whole', md: '7–12. Shoot at **12**. That hits 10–16 as well.' },
        { title: 'Answer', md: '**2** arrows. The same thought as before: the earliest end decides.' },
      ],
    },
    {
      t: 'code',
      title: 'Most non-overlapping meetings',
      code: {
        cpp: `int maxKept(vector<array<int,2>> v) {          // half-open [s, e)
    sort(v.begin(), v.end(), [](auto& x, auto& y) { return x[1] < y[1]; });
    int kept = 0;
    long long last = LLONG_MIN;
    for (auto& [s, e] : v)
        if (s >= last) { kept++; last = e; }
    return kept;
}`,
        java: `static int maxKept(int[][] v) {
    Arrays.sort(v, (x, y) -> Integer.compare(x[1], y[1]));
    int kept = 0;
    long last = Long.MIN_VALUE;
    for (int[] m : v)
        if (m[0] >= last) { kept++; last = m[1]; }
    return kept;
}`,
        python: `def max_kept(v):
    v.sort(key=lambda m: m[1])
    kept, last = 0, float('-inf')
    for s, e in v:
        if s >= last:
            kept += 1
            last = e
    return kept`,
        js: `function maxKept(v) {
  v.sort((x, y) => x[1] - y[1]);
  let kept = 0, last = -Infinity;
  for (const [s, e] of v) if (s >= last) { kept++; last = e; }
  return kept;
}`,
        c: `int by_end(const void *p, const void *q) {
    const int *x = p, *y = q;
    return (x[1] > y[1]) - (x[1] < y[1]);
}
int max_kept(int (*v)[2], int n) {
    qsort(v, n, sizeof v[0], by_end);
    int kept = 0;
    long long last = LLONG_MIN;
    for (int i = 0; i < n; i++)
        if (v[i][0] >= last) { kept++; last = v[i][1]; }
    return kept;
}`,
      },
    },
    {
      t: 'derive',
      title: 'Why the earliest end is safe',
      lines: [
        { tex: '\\text{let } g \\text{ end first; take any best answer } O', why: 'compare the greedy pick with a best plan' },
        { tex: 'f = \\text{the talk in } O \\text{ that ends first},\\ \\ e_g \\le e_f', why: 'g ends no later than any talk' },
        { tex: 'O\' = O - \\{f\\} + \\{g\\}', why: 'swap f for g' },
        { tex: '\\text{every other talk in } O \\text{ starts} \\ge e_f \\ge e_g', why: 'so O′ still has no clash' },
      ],
      result: '|O\'| = |O|: some best answer starts with g, and the same argument repeats on the rest.',
    },
    {
      t: 'md',
      md: `A twin problem: balloons span [s, e] on a line (both ends count), and an arrow at x pops every balloon with s ≤ x ≤ e. Fewest arrows? Sort by end and shoot at the **end of the first balloon** not popped yet.`,
    },
    {
      t: 'md',
      md: `## Hitting them all instead of choosing

Now nothing is thrown away. Inspectors visit a shop, and every employee works one shift. How few visits meet **everybody**?

Someone's shift ends first. You must come before that end. The latest possible moment, **exactly at that end**, also meets the most other people.`,
    },
    {
      t: 'viz',
      algo: 'iv-arrows',
      caption: 'Each point sits as far right as it can while still hitting its interval. Pause and predict the next point.',
      ask: [{ at: 'shoot', nth: 2, q: 'iv-q-arrows-next' }],
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Same sort, different question',
      md: '"Fewest intervals to remove", "most meetings in one room", "fewest arrows" and "most non-overlapping pairs" are all this lesson. Check whether touching counts as a clash, and use ≥ or > to match.',
    },
    {
      t: 'world',
      items: [
        { place: 'Television', md: 'As many complete programmes as possible on one recorder.' },
        { place: 'Satellites', md: 'One dish, many passes: choose passes that do not overlap.' },
        { place: 'Watering plants', md: 'Each plant allows a span of days. Few days of work can serve them all.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Fewest to cancel',
          ask: '1–3, 2–4, 3–5, 4–6. One may start when another ends. How many must be cancelled?',
          work: ['Take 1–3. 2–4 starts too early. Take 3–5. 4–6 starts too early.', 'Two stay, 4 − 2 = 2.'],
          answer: '2',
        },
        {
          title: 'Shortest first fails',
          ask: 'Show it with 1–5, 4–6, 5–9.',
          work: ['The shortest is 4–6. It clashes with both others. Only 1 talk.', 'Earliest end: 1–5, then 5–9. 2 talks.'],
          answer: '1 against 2',
        },
        {
          title: 'One arrow?',
          ask: 'How many arrows for the balloons 1–4, 3–7, 4–5?',
          work: ['The earliest end is 4. Shoot there.', '3–7 contains 4, and 4–5 begins at 4.'],
          answer: '1',
        },
      ],
    },
    { t: 'check', ids: ['iv-q-greedy-rule', 'iv-q-greedy-short', 'iv-q-erase-count', 'iv-q-arrows-count', 'iv-q-half-open', 'iv-q-greedy-fill', 'iv-q-arrows-touch'] },
  ],
}
