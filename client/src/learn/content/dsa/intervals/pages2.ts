import type { Page } from '../../../types'

/* Intervals: meeting rooms, the sweep line with difference arrays, and coordinate compression. */

export const rooms: Page = {
  id: 'rooms',
  title: 'Meeting rooms and maximum overlap',
  summary: 'The fewest rooms for a set of meetings equals the most meetings running at one moment. A min-heap of end times or a sweep over start and end events finds it in O(n log n).',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `A college has seven lectures today, with times. How many classrooms does it need? Booking a new room for every lecture wastes rooms. Reuse a room as soon as it is **free**, and open a new one only when every room is busy.`,
    },
    {
      t: 'why',
      problem: 'Seven lectures have fixed times, and some overlap. None may be cancelled. How many rooms are needed?',
      first: 'Give each lecture a room, and look through all rooms for a free one every time.',
      hurts: 'With thousands of lectures and hundreds of rooms, that is a long search for every lecture, and most rooms are busy.',
      idea: 'You need not know every room. Ask only the one that becomes free **first**. If even that one is still busy, then all are.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Min-heap', md: 'A structure that always hands you its smallest item quickly. The Heaps chapter builds one.' },
        { term: 'Event', md: 'A moment when something changes: a start (+1) or an end (−1).' },
        { term: 'Maximum overlap', md: 'The largest number of intervals running at the same time.' },
      ],
    },
    { t: 'viz', algo: 'iv-docks', caption: 'Six trucks and a warehouse. A dock is built only when all others are busy.' },
    {
      t: 'think',
      items: [
        { ask: 'How many rooms are surely needed?', md: 'As many as lectures run at the same moment.' },
        { ask: 'Can that also be enough?', md: 'Yes, if I open a new room only when **all** are busy.' },
        { ask: 'How do I see that all are busy?', md: 'Look at the one that becomes free first. If it is busy, the others are too.' },
        { ask: 'What gives me the smallest end time quickly?', md: 'A heap. It always has the smallest on top.' },
        { ask: 'So what is the method?', md: 'Sort by start, keep the end times in a **min-heap**. Its largest size is the answer.' },
      ],
    },
    {
      t: 'steps',
      title: 'Rooms for 1–4, 2–6, 4–7, 5–8 (a room is free again at the end time)',
      items: [
        { title: '1–4', md: 'No room yet. Open **room 1**, free at 4.' },
        { title: '2–6', md: 'Room 1 is busy until 4. Open **room 2**, free at 6.' },
        { title: '4–7', md: 'Room 1 is free at 4. Use it again, now until 7.' },
        { title: '5–8', md: 'The first to become free is room 2, at 6. Too late. Open **room 3**.' },
        { title: 'Check', md: 'At time 5 three lectures run: 2–6, 4–7 and 5–8. So fewer than **3** rooms is impossible.' },
      ],
    },
    {
      t: 'md',
      md: `Sort lectures by start. For each room, remember **when it becomes free**. A new lecture checks the room that frees **earliest**: if that room is already free, take it; if not, no room is free, so open one. A **min-heap** of end times gives the earliest in O(log n).`,
    },
    {
      t: 'viz',
      algo: 'iv-rooms',
      caption: 'Each cell shows the room its lecture got. Pause and predict which room the next lecture takes.',
      ask: [{ at: 'reuse', nth: 1, q: 'iv-q-rooms-which' }],
    },
    {
      t: 'code',
      title: 'Minimum rooms with a min-heap',
      code: {
        cpp: `int minRooms(vector<array<int,2>> v) {          // half-open [s, e)
    sort(v.begin(), v.end());
    priority_queue<int, vector<int>, greater<int>> ends;
    for (auto& [s, e] : v) {
        if (!ends.empty() && ends.top() <= s) ends.pop();   // reuse that room
        ends.push(e);
    }
    return ends.size();
}`,
        java: `static int minRooms(int[][] v) {
    Arrays.sort(v, (x, y) -> Integer.compare(x[0], y[0]));
    PriorityQueue<Integer> ends = new PriorityQueue<>();
    for (int[] m : v) {
        if (!ends.isEmpty() && ends.peek() <= m[0]) ends.poll();
        ends.add(m[1]);
    }
    return ends.size();
}`,
        python: `import heapq
def min_rooms(v):
    v.sort()
    ends = []
    for s, e in v:
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)   # reuse: pop, then push
        else:
            heapq.heappush(ends, e)      # open a room
    return len(ends)`,
        js: `// JavaScript has no heap; the sweep below is shorter. Or sort starts and ends:
function minRooms(v) {
  const S = v.map((m) => m[0]).sort((a, b) => a - b);
  const E = v.map((m) => m[1]).sort((a, b) => a - b);
  let rooms = 0, j = 0;
  for (let i = 0; i < S.length; i++) {
    if (E[j] <= S[i]) j++;     // a room was freed in time
    else rooms++;              // every room is busy
  }
  return rooms;
}`,
        c: `int cmp_int(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    return (x > y) - (x < y);
}
/* starts and ends sorted separately: the two-pointer form of the heap */
int min_rooms(int *S, int *E, int n) {
    qsort(S, n, sizeof(int), cmp_int);
    qsort(E, n, sizeof(int), cmp_int);
    int rooms = 0, j = 0;
    for (int i = 0; i < n; i++) {
        if (E[j] <= S[i]) j++;
        else rooms++;
    }
    return rooms;
}`,
      },
    },
    {
      t: 'md',
      md: `Another view of the same answer: split each meeting into two **events**, +1 at its start and −1 at its end. Sort them by time and walk, keeping a running **count**. The largest count is the most meetings at one moment, which is exactly the number of rooms.`,
    },
    {
      t: 'viz',
      algo: 'iv-sweep',
      caption: 'A vertical line sweeps left to right and stops only at events. Pause and predict the count.',
      ask: [{ at: 'event', nth: 4, q: 'iv-q-sweep-count' }],
    },
    {
      t: 'idea',
      md: '**Rooms needed = maximum overlap.** At the busiest moment k meetings run, so k rooms are necessary; the heap never opens a room unless every room is busy, so k are also enough.',
      points: ['Heap of end times: O(n log n)', 'Events +1 / −1, sorted: O(n log n)', 'At equal times, process ends first for half-open meetings'],
    },
    {
      t: 'steps',
      title: 'One more: count without a heap, for 1–4, 2–6, 4–7, 5–8',
      items: [
        { title: 'Two sorted lists', md: 'Starts: 1 2 4 5. Ends: 4 6 7 8. It does not matter which end belongs to which start.' },
        { title: '1, then 2', md: 'Both are before the first end, 4. Rooms in use: 1, then **2**.' },
        { title: '4', md: 'One ends at 4, so 1 is left. The new one makes **2**.' },
        { title: '5', md: 'The next end is 6. Nobody has left. **3**. That is the largest number, so 3 rooms.' },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The tie at equal times',
      md: 'With half-open meetings, [1, 3) and [3, 5) share no moment. Sort an end at time 3 **before** a start at time 3, or the count briefly reads 2. For closed intervals that touch, it is the other way round: starts first.',
    },
    {
      t: 'world',
      items: [
        { place: 'Railway platforms', md: 'Trains need as many platforms as there are trains standing at the busiest moment.' },
        { place: 'Phone lines', md: 'A call centre needs one line for each call at the peak.' },
        { place: 'Cloud servers', md: 'The number of machines follows the number of jobs that run at the same time.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Three meetings',
          ask: '0–30, 5–10, 15–20. How many rooms?',
          work: ['0–30 opens room 1. 5–10 needs room 2.', 'At 15, room 2 is free again since 10.'],
          answer: '2',
        },
        {
          title: 'One after another',
          ask: '9–10, 10–11, 11–12. How many rooms?',
          work: ['At 10 the first one is over, so its room can be used again.', 'The same at 11.'],
          answer: '1',
        },
        {
          title: 'Big school',
          ask: '100 lectures in a week, and never more than 4 at the same time. How many rooms?',
          work: ['At least 4, for the busiest moment.', 'A fifth room would be opened only if 4 were busy when another lecture starts. That never happens.'],
          answer: '4',
        },
      ],
    },
    { t: 'check', ids: ['iv-q-rooms-count', 'iv-q-rooms-why', 'iv-q-can-attend', 'iv-q-sweep-tie', 'iv-q-sweep-max', 'iv-q-rooms-match', 'iv-q-heap-top'] },
  ],
}

export const sweep: Page = {
  id: 'sweep',
  title: 'Events, difference arrays and the sweep line',
  summary: 'When times are small whole numbers, a difference array marks each interval in O(1) and one prefix sum gives the load at every point. For queries, sorted starts and ends answer "how many contain x?" in O(log n).',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `A bus with 5 seats runs from stop 0 to stop 10. Booking 1 carries 2 people from stop 1 to 5, booking 2 carries 3 people from 3 to 7. Does the bus ever overflow? Adding each booking to every stop is slow for long trips.`,
    },
    {
      t: 'why',
      problem: 'A railway sells tickets between any two stations. For each section it must know whether the train is **too full**.',
      first: 'For each ticket, add the passengers to every section of the trip.',
      hurts: 'A long trip touches every section. 1,00,000 tickets on a line with 1,000 stations cost up to 10 crore additions.',
      idea: 'The crowd changes only where people **get in or get out**. Note those changes, then walk along the line once and keep count.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Sweep line', md: 'An imaginary line that moves along the time axis from left to right.' },
        { term: 'Load', md: 'How many are inside at a moment.' },
        { term: 'Capacity', md: 'The largest load that is allowed.' },
      ],
    },
    { t: 'viz', algo: 'iv-door', caption: 'A museum door. Only the moments of coming and going count.' },
    {
      t: 'think',
      items: [
        { ask: 'When does the number of passengers change?', md: 'Only where somebody gets in or out. In between it stays the same.' },
        { ask: 'How many such moments are there?', md: 'Two for each trip, however long the trip is.' },
        { ask: 'What do I write down?', md: '+1 at the start and −1 at the end. The trips themselves are not needed any more.' },
        { ask: 'How do I get the crowd back?', md: 'Go from left to right and add up the changes.' },
        { ask: 'So what is the method?', md: 'Sort the changes and walk over them with a counter. This is the **sweep line**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Trips: 2 people 0 → 3, 4 people 1 → 2, 1 person 2 → 4',
      items: [
        { title: 'Note the changes', md: 'At 0: +2. At 1: +4. At 2: −4 and +1. At 3: −2. At 4: −1.' },
        { title: 'Add them up', md: 'Stop 0: **2**. Stop 1: **6**. Stop 2: **3**. Stop 3: **1**. Stop 4: **0**.' },
        { title: 'Read the answer', md: 'The fullest section is between 1 and 2, with 6 people. A bus with 5 seats is not enough.' },
        { title: 'Check at the end', md: 'The load is back to 0, because everybody who got in also got out.' },
      ],
    },
    {
      t: 'md',
      md: `Mark only the **changes**: d[s] += p where people board and d[e] −= p where they leave. The running sum of d at stop x is exactly the load at x. Each booking costs two writes, whatever its length. This is the prefix-sum chapter's **difference array**, now on a timeline.`,
    },
    {
      t: 'viz',
      algo: 'iv-diff',
      caption: 'Two writes per booking, then one sweep. Pause and predict the load at the next stop.',
      ask: [{ at: 'sum', nth: 4, q: 'iv-q-diff-load' }],
    },
    {
      t: 'code',
      title: 'Load at every stop with a difference array',
      code: {
        cpp: `bool fits(const vector<array<int,3>>& trips, int cap, int stops) {
    vector<long long> d(stops + 2, 0);
    for (auto& [p, s, e] : trips) { d[s] += p; d[e] -= p; }
    long long load = 0;
    for (int x = 0; x <= stops; x++) {
        load += d[x];
        if (load > cap) return false;
    }
    return true;
}`,
        java: `static boolean fits(int[][] trips, int cap, int stops) {
    long[] d = new long[stops + 2];
    for (int[] t : trips) { d[t[1]] += t[0]; d[t[2]] -= t[0]; }
    long load = 0;
    for (int x = 0; x <= stops; x++) {
        load += d[x];
        if (load > cap) return false;
    }
    return true;
}`,
        python: `def fits(trips, cap, stops):
    d = [0] * (stops + 2)
    for p, s, e in trips:
        d[s] += p
        d[e] -= p
    load = 0
    for x in range(stops + 1):
        load += d[x]
        if load > cap:
            return False
    return True`,
        js: `function fits(trips, cap, stops) {
  const d = new Array(stops + 2).fill(0);
  for (const [p, s, e] of trips) { d[s] += p; d[e] -= p; }
  let load = 0;
  for (let x = 0; x <= stops; x++) {
    load += d[x];
    if (load > cap) return false;
  }
  return true;
}`,
        c: `int fits(int (*trips)[3], int n, int cap, int stops, long long *d) {
    for (int x = 0; x <= stops + 1; x++) d[x] = 0;
    for (int i = 0; i < n; i++) { d[trips[i][1]] += trips[i][0]; d[trips[i][2]] -= trips[i][0]; }
    long long load = 0;
    for (int x = 0; x <= stops; x++) {
        load += d[x];
        if (load > cap) return 0;
    }
    return 1;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'note',
      title: 'Closed intervals in a difference array',
      md: 'For [s, e] with both ends included, subtract at **e + 1**, not e. Size the array one larger so e + 1 always fits.',
    },
    {
      t: 'md',
      md: `Now the times are huge, and many questions ask "how many intervals contain x?". Sort all **starts** in one array and all **ends** in another. The intervals containing x are those that have started (s ≤ x) minus those already over (e < x). Two binary searches per question.`,
    },
    {
      t: 'viz',
      algo: 'iv-stab',
      caption: 'Starts and ends are sorted apart; pairs no longer matter. Pause and predict how many ends come before x.',
      ask: [{ at: 'starts', nth: 2, q: 'iv-q-stab-ends' }],
    },
    {
      t: 'idea',
      md: '**Sweep line**: only the moments where something starts or ends matter. Small coordinates: a difference array. Huge coordinates: sort the events, or sort starts and ends and binary search.',
      points: ['Difference array: O(n + T)', 'Events sorted: O(n log n)', 'Point queries: O(log n) each after sorting'],
    },
    {
      t: 'steps',
      title: 'One more: how many of 1–4, 3–8, 5–6, 7–9 contain the point 5?',
      items: [
        { title: 'Who has started?', md: 'Starts 1 3 5 7. At most 5: **3** of them.' },
        { title: 'Who is already over?', md: 'Ends 4 6 8 9. Before 5: **1** of them.' },
        { title: 'Subtract', md: '3 − 1 = **2**. These are 3–8 and 5–6.' },
        { title: 'Why is that useful?', md: 'Both numbers come from sorted lists by halving. So each further question costs only about log n steps.' },
      ],
    },
    {
      t: 'complexity',
      rows: [
        { op: 'mark n intervals, then prefix sum', time: 'O(n + T)', space: 'O(T)', note: 'T = largest time' },
        { op: 'sweep over 2n sorted events', time: 'O(n log n)', space: 'O(n)' },
        { op: 'q point queries with sorted starts and ends', time: 'O((n + q) log n)', space: 'O(n)' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Hotels', md: 'Guests per night come from arrivals and departures alone.' },
        { place: 'Electricity grids', md: 'The load curve of a day is built from devices switching on and off.' },
        { place: 'Drawing on screens', md: 'Graphics programs sweep a line over shapes, stopping only where an edge begins or ends.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Flight seats',
          ask: 'Days 1 to 5. 10 seats on days 1–2, 20 on days 2–3, 25 on days 2–5. How many each day?',
          work: ['Changes: day 1 +10, day 2 +45, day 3 −10, day 4 −20.', 'Add up: 10, 55, 45, 25, 25.'],
          answer: '10 55 45 25 25',
        },
        {
          title: 'Is the car large enough?',
          ask: '4 seats. 2 people ride from 1 to 5, and 3 people from 3 to 7.',
          work: ['At 1: 2 people.', 'At 3: 2 + 3 = 5 people.'],
          answer: 'No, one seat is missing between 3 and 5',
        },
        {
          title: 'Array or events?',
          ask: '1,000 bookings with times up to one billion. What do you use?',
          work: ['A difference array would need a billion cells.', 'There are only 2,000 changes. Sort them.'],
          answer: 'Sorted events',
        },
      ],
    },
    { t: 'check', ids: ['iv-q-diff-why', 'iv-q-diff-closed', 'iv-q-diff-result', 'iv-q-stab-formula', 'iv-q-stab-value', 'iv-q-diff-fill', 'iv-q-sweep-choose'] },
  ],
}

export const compress: Page = {
  id: 'compress',
  title: 'Coordinate compression',
  summary: 'When values are huge but few, replace each by its rank among the distinct values. Arrays, difference arrays and later Fenwick trees then work on indices 0 to n − 1.',
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `Intervals span times up to 10⁹, but there are only 10⁵ of them. A difference array of size 10⁹ will not fit in memory. Yet only **2 × 10⁵ endpoints** exist, and between two neighbouring endpoints nothing changes.`,
    },
    {
      t: 'why',
      problem: '10 sensors report events at times such as 7, 300 and 1,000,000,000. You want to count along the time axis with an array.',
      first: 'Make an array with one cell for each possible time.',
      hurts: 'That is a **billion cells** for a handful of events. It needs gigabytes, and almost every cell would be 0.',
      idea: 'Between two events nothing happens, so those cells are not needed. Number only the times that **really occur**: first, second, third.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Coordinate', md: 'A position on the axis, such as a time or a place.' },
        { term: 'Distinct values', md: 'The values that occur, each counted once.' },
        { term: 'Rank', md: 'The index of a value in the sorted list of distinct values.' },
      ],
    },
    { t: 'viz', algo: 'iv-road', caption: 'A long road, but only six places where something changes.' },
    {
      t: 'think',
      items: [
        { ask: 'Why is the array so large?', md: 'Because its cells are numbered by time, and the times are huge.' },
        { ask: 'How many different times occur?', md: 'At most two for each event. That is very few.' },
        { ask: 'What does my algorithm do with the times?', md: 'It only asks which is earlier. The real size does not matter for that.' },
        { ask: 'Can small numbers answer the same question?', md: 'Yes: first, second, third. The order is the same.' },
        { ask: 'So what is the method?', md: 'Sort, drop repeats, use the position as the new number. This is **coordinate compression**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Compress 500, 20, 90000, 20',
      items: [
        { title: 'Sort', md: '20, 20, 500, 90000.' },
        { title: 'Drop repeats', md: '20, 500, 90000. Three different values.' },
        { title: 'Number them', md: '20 → **0**, 500 → **1**, 90000 → **2**.' },
        { title: 'Write the list again', md: '1, 0, 2, 0. Smaller stays smaller, and equal stays equal.' },
        { title: 'What is lost?', md: 'The distances. Between ranks 1 and 2 lie 89,500 units, so keep the sorted list to look them up.' },
      ],
    },
    {
      t: 'md',
      md: `**Compress**: sort the values, drop repeats, and replace each value by its index in that list. 1,000,000 → 3, 7 → 0, 300 → 2. Order and equality survive, which is all most algorithms use. Finding each index is one binary search.`,
    },
    {
      t: 'viz',
      algo: 'iv-compress',
      caption: 'Huge values become small indices with the same order. Pause and predict the next compressed value.',
      ask: [{ at: 'unique', nth: 1, q: 'iv-q-compress-rank' }],
    },
    {
      t: 'code',
      title: 'Compress values to 0 … m − 1',
      code: {
        cpp: `vector<int> compress(const vector<long long>& a) {
    vector<long long> u(a);
    sort(u.begin(), u.end());
    u.erase(unique(u.begin(), u.end()), u.end());
    vector<int> c(a.size());
    for (size_t i = 0; i < a.size(); i++)
        c[i] = lower_bound(u.begin(), u.end(), a[i]) - u.begin();
    return c;
}`,
        java: `static int[] compress(long[] a) {
    long[] u = Arrays.stream(a).sorted().distinct().toArray();
    int[] c = new int[a.length];
    for (int i = 0; i < a.length; i++) c[i] = Arrays.binarySearch(u, a[i]);
    return c;
}`,
        python: `from bisect import bisect_left
def compress(a):
    u = sorted(set(a))
    return [bisect_left(u, x) for x in a]
# or: rank = {x: i for i, x in enumerate(u)}; [rank[x] for x in a]`,
        js: `function compress(a) {
  const u = [...new Set(a)].sort((x, y) => x - y);
  const rank = new Map(u.map((x, i) => [x, i]));
  return a.map((x) => rank.get(x));
}`,
        c: `int cmp_ll(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}
/* u: scratch of size n; c: output ranks. Returns the number of distinct values. */
int compress(const long long *a, int n, long long *u, int *c) {
    for (int i = 0; i < n; i++) u[i] = a[i];
    qsort(u, n, sizeof u[0], cmp_ll);
    int m = 0;
    for (int i = 0; i < n; i++) if (i == 0 || u[i] != u[i - 1]) u[m++] = u[i];
    for (int i = 0; i < n; i++) {
        int lo = 0, hi = m;
        while (lo < hi) { int md = (lo + hi) / 2; if (u[md] < a[i]) lo = md + 1; else hi = md; }
        c[i] = lo;
    }
    return m;
}`,
      },
    },
    {
      t: 'md',
      md: `Put it together: the total length covered by intervals with huge ends. Compress all endpoints. Mark +1 and −1 at the compressed start and end, take the prefix sum, and for each gap between neighbouring endpoints add its **real length** when the count is above zero.`,
    },
    {
      t: 'viz',
      algo: 'iv-union',
      caption: 'Indices do the counting; the real values only measure the gaps. Pause and predict the total.',
      ask: [{ at: 'gap', nth: 3, q: 'iv-q-union-total' }],
    },
    {
      t: 'idea',
      md: '**Only order matters → compress.** Sort, remove repeats, map each value to its index. Keep the sorted list: it turns an index back into the real value when you need lengths or answers.',
      points: ['O(n log n) to build', 'Equal values share an index', 'Gaps keep their real lengths: x[k+1] − x[k]'],
    },
    {
      t: 'steps',
      title: 'One more: how many of 500, 20, 90000, 20 are at most 600?',
      items: [
        { title: 'Ranks and counts', md: '20 → 0 (twice), 500 → 1 (once), 90000 → 2 (once).' },
        { title: '600 has no rank', md: 'It is not in the list. So ask for the last value that is at most 600: 500, with rank **1**.' },
        { title: 'Add the counts up to rank 1', md: '2 + 1 = **3**.' },
        { title: 'What did we need?', md: 'Three cells instead of 90,000. The sorted list turns any question back into ranks.' },
      ],
    },
    {
      t: 'callout',
      kind: 'warn',
      title: 'Compress the queries too',
      md: 'If later questions ask about values that were not in the input, either add them to the list before compressing, or use lower_bound and treat "not found" with care. A missing value silently maps to its neighbour.',
    },
    {
      t: 'world',
      items: [
        { place: 'Rank lists', md: 'Marks turned into ranks keep who is ahead, and forget by how much.' },
        { place: 'Databases', md: 'Column stores give each different text a small number and keep the texts in a dictionary.' },
        { place: 'Maps', md: 'Drawing programs keep only the coordinates where a shape begins or ends.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Ranks',
          ask: 'Compress 40 10 20 10.',
          work: ['Sorted, without repeats: 10 20 40.', '10 → 0, 20 → 1, 40 → 2.'],
          answer: '2 0 1 0',
        },
        {
          title: 'Real distance',
          ask: 'The sorted list is 10, 500, 900. How far is it from rank 0 to rank 2?',
          work: ['Do not subtract ranks: 2 − 0 is not a distance.', 'Look up the values: 900 − 10.'],
          answer: '890',
        },
        {
          title: 'Is it needed?',
          ask: 'One lakh values, all between 1 and 100. Compress them?',
          work: ['An array with 101 cells is small already.', 'Sorting would only cost time.'],
          answer: 'No',
        },
      ],
    },
    { t: 'check', ids: ['iv-q-compress-why', 'iv-q-compress-result', 'iv-q-compress-equal', 'iv-q-compress-size', 'iv-q-union-value', 'iv-q-compress-fill', 'iv-q-compress-query'] },
  ],
}
