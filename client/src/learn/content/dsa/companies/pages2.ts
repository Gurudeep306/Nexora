import type { Page } from '../../../types'

/* Company rounds, lessons 4–6: onsite-style rounds, a 30-day plan, full mocks; then the cheatsheet and the test. */

export const onsiteRounds: Page = {
  id: 'onsite-rounds',
  title: 'Onsite-style rounds and follow-ups',
  summary: 'One problem, then a changed constraint. Each follow-up is a hint towards a different pattern.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Interviews after the online round run about 45 to 60 minutes. You solve one or two problems aloud, then the interviewer **changes one constraint**: "now it is sorted", "now use O(1) space". The follow-up is where rounds are won.`,
    },
    {
      t: 'viz',
      algo: 'co-two-pointer-sorted',
      caption: 'Two sum again, with the follow-up "the array is sorted; use O(1) extra memory". The map gives way to two pointers.',
      ask: [{ at: 'check', nth: 2, q: 'co-q-which-pointer' }],
    },
    {
      t: 'idea',
      md: '**A follow-up names a new pattern.** Listen for the word that changed, and map it to the tool it unlocks.',
      points: ['"Sorted" → two pointers or binary search', '"A stream" or "k largest" → a heap', '"O(1) space" → reuse the input, or pointers', '"Too big for memory" → process in chunks, or count'],
    },
    {
      t: 'md',
      md: `**The k largest values of a stream** is the most common follow-up of all. Sorting needs every value at once. A min-heap of size k keeps only the k best so far; its top is the smallest of them, so a new value enters only if it beats the top.`,
    },
    {
      t: 'code',
      title: 'The k largest of a stream, with a min-heap of size k',
      code: {
        cpp: `vector<int> topK(const vector<int>& stream, int k) {
    priority_queue<int, vector<int>, greater<int>> h;   // min-heap
    for (int x : stream) {
        h.push(x);
        if ((int)h.size() > k) h.pop();                 // drop the smallest of the k + 1
    }
    vector<int> out;
    while (!h.empty()) { out.push_back(h.top()); h.pop(); }
    return out;                                          // smallest first
}`,
        java: `static List<Integer> topK(int[] stream, int k) {
    PriorityQueue<Integer> h = new PriorityQueue<>();   // min-heap
    for (int x : stream) {
        h.add(x);
        if (h.size() > k) h.poll();                     // drop the smallest of the k + 1
    }
    List<Integer> out = new ArrayList<>();
    while (!h.isEmpty()) out.add(h.poll());
    return out;                                          // smallest first
}`,
        python: `import heapq

def top_k(stream, k):
    h = []                               # min-heap
    for x in stream:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)             # drop the smallest of the k + 1
    return sorted(h)                     # smallest first`,
        js: `function topK(stream, k) {
  // A sorted array stands in for the heap here: fine for small k.
  const h = [];
  for (const x of stream) {
    let i = h.length;
    h.push(x);
    while (i > 0 && h[i - 1] > x) { h[i] = h[i - 1]; i--; }
    h[i] = x;
    if (h.length > k) h.shift();         // drop the smallest of the k + 1
  }
  return h;                              // smallest first
}`,
        c: `static void sift_up(int *h, int i) {
    while (i > 0 && h[(i - 1) / 2] > h[i]) { int p = (i - 1) / 2, t = h[p]; h[p] = h[i]; h[i] = t; i = p; }
}
static void sift_down(int *h, int size, int i) {
    for (;;) {
        int l = 2 * i + 1, r = l + 1, b = i;
        if (l < size && h[l] < h[b]) b = l;
        if (r < size && h[r] < h[b]) b = r;
        if (b == i) return;
        int t = h[b]; h[b] = h[i]; h[i] = t; i = b;
    }
}
/* Keeps the k largest values in h[0..k-1] as a min-heap; returns how many. */
int top_k(const int *stream, int n, int k, int *h) {
    int size = 0;
    for (int t = 0; t < n; t++) {
        if (size < k) { h[size] = stream[t]; sift_up(h, size++); }
        else if (stream[t] > h[0]) { h[0] = stream[t]; sift_down(h, size, 0); }   /* beats the smallest */
    }
    return size;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Ask before you change the code',
      md: 'When the follow-up arrives, say what breaks in your current solution ("the map uses O(n) memory") before proposing the fix. It shows you understand why the new pattern helps.',
    },
    { t: 'check', ids: ['co-q-follow-sorted', 'co-q-follow-stream', 'co-q-follow-space', 'co-q-onsite-start'] },
    {
      t: 'deeper',
      title: 'Why the two pointers never skip the answer',
      blocks: [
        {
          t: 'md',
          md: `Suppose the answer pair is $(p, q)$ with $p < q$. While $i \\le p$ and $j \\ge q$, look at a step that would move past one of them. If $i = p$ and $j > q$, then $a[i] + a[j] \\ge a[p] + a[q] = T$; if it is more than $T$, $j$ moves, not $i$. If $j = q$ and $i < p$, then $a[i] + a[j] \\le T$, so $i$ moves, not $j$. Neither pointer can pass its half of the answer before the pair is checked.`,
        },
      ],
    },
  ],
}

export const revisionPlan: Page = {
  id: 'revision-plan',
  title: 'A 30-day revision plan',
  summary: 'One pattern a day for twenty days, each revisited after 1, 3 and 7 days, then ten days of timed mocks.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A month before the tests, plan by **pattern**, not by problem. Memories of a method fade in days; seeing it again just as it fades makes it last. So each day learns one pattern and revisits the patterns from 1, 3 and 7 days earlier.`,
    },
    {
      t: 'viz',
      algo: 'co-revision-plan',
      caption: 'Twenty days of new patterns with spaced reviews, then ten days of timed mocks. Change the gaps and watch the load move.',
      ask: [{ at: 'learn', nth: 7, q: 'co-q-day8-review' }],
    },
    {
      t: 'idea',
      md: '**Review is solving, not rereading.** On a review day, solve one fresh problem of that pattern without notes, in under 25 minutes.',
      points: ['New pattern: the lesson, then 3 to 4 problems', 'Review: 1 new problem per due pattern', 'Mock days: a timed set, then fix every miss'],
    },
    {
      t: 'md',
      md: `**Keep a mistake log.** For every wrong or slow answer, write one line: the problem, what you missed ("forgot 64-bit", "did not see the window"), and the fix. Read the log before each mock. Most marks are lost to the same few mistakes, repeated.`,
    },
    {
      t: 'callout',
      kind: 'note',
      title: 'Fit the plan to the test',
      md: 'For a service-company test, spend more of the twenty days on patterns, digits, arrays and strings, and add aptitude practice. For product-company rounds, give more days to graphs, DP and the heap and stack patterns.',
    },
    { t: 'check', ids: ['co-q-plan-why-gaps', 'co-q-plan-review', 'co-q-plan-log'] },
    {
      t: 'deeper',
      title: 'Where the idea of spaced reviews comes from',
      blocks: [
        {
          t: 'md',
          md: `Memory research since Ebbinghaus in the 1880s finds that what we learn fades quickly at first and then more slowly, and that a review just as it starts to fade makes the next fade slower. Flash-card systems such as the Leitner box use this by spacing reviews further apart each time. The 1, 3, 7 day gaps here are a simple version of the same rule; the exact numbers matter less than coming back several times.`,
        },
      ],
    },
  ],
}

export const fullMocks: Page = {
  id: 'full-mocks',
  title: 'Full mock tests',
  summary: 'How to run a mock like the real thing, split the time, and learn the most from what went wrong.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A mock is a rehearsal: same time limit, no notes, no searching, one sitting. Its worth comes afterwards, when you **find why** each lost mark was lost. The judged problems on this page are grouped into mock sets of three; take one set in 90 minutes.`,
    },
    {
      t: 'viz',
      algo: 'co-anagram-window',
      caption: 'A typical mock problem: every anagram of p in s. A window of fixed length slides; two counts change per step.',
      ask: [{ at: 'add', nth: 9, q: 'co-q-anagram-bac' }],
    },
    {
      t: 'idea',
      md: '**Split the clock before you start.** Five minutes to read all problems, the easiest first, and a hard stop on any one problem.',
      points: ['Read all, rank by how sure you are', 'Stuck for 15 minutes: write the brute force, submit, move on', 'Last 10 minutes: check edge cases on what you have'],
    },
    {
      t: 'md',
      md: `**After the mock, sort every miss into one bin:** did not see the pattern, saw it but coded it wrong, ran out of time, or an edge case. Each bin has its own fix: more pattern practice, a template, faster first steps, or a test checklist. Put the line in your mistake log.`,
    },
    {
      t: 'code',
      title: 'A starting file for every mock',
      code: {
        cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; if (!(cin >> n)) return 0;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    long long ans = 0;            // 64-bit by default
    // solve here
    cout << ans << "\\n";
}`,
        java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken(); int n = (int) in.nval;
        long[] a = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        long ans = 0;              // 64-bit by default
        // solve here
        System.out.println(ans);
    }
}`,
        python: `import sys

def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    ans = 0
    # solve here
    print(ans)

main()`,
        js: `const data = require('fs').readFileSync(0, 'utf8').split(/\\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
let ans = 0;   // exact up to 2^53; use BigInt beyond
// solve here
console.log(String(ans));`,
        c: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), ans = 0;   /* 64-bit by default */
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    /* solve here */
    printf("%lld\\n", ans);
    free(a);
    return 0;
}`,
      },
    },
    { t: 'check', ids: ['co-q-mock-first', 'co-q-mock-stuck', 'co-q-mock-bins', 'co-q-window-fixed'] },
    {
      t: 'deeper',
      title: 'How to read your mock results',
      blocks: [
        {
          t: 'md',
          md: `Track three numbers per mock: problems fully solved, minutes to the first accepted answer, and misses per bin. The first should rise, the second fall. If "did not see the pattern" dominates, go back to the pattern lesson in the Interview playbook chapter; if "edge case" dominates, run the test checklist before every submit. Two mocks a week with a full review beat five without one.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet',
  summary: 'The test formats, the families of questions, the follow-up map and the 30-day plan on one page.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `| Round | Usually | Win it with |
|---|---|---|
| Service-company test | aptitude + 1 to 3 short coding questions | patterns, digits, counting tables; partial marks |
| Product-company assessment | 2 to 4 problems, large hidden tests | constraints first, O(n) or O(n log n), 64-bit |
| Onsite-style round | 1 to 2 problems + follow-ups | talk, then map the changed word to a pattern |

Formats change every year: check the company's own hiring page.`,
    },
    {
      t: 'md',
      md: `| Follow-up says | Reach for |
|---|---|
| sorted | two pointers, binary search |
| stream, k largest | heap of size k |
| O(1) space | pointers, reuse the input |
| sum divisible by k | prefix remainders + counts |
| anagram, permutation | fixed window + letter counts |

**30 days:** a pattern a day for 20 days, reviews after 1, 3 and 7 days, then 10 days of mocks. Keep a mistake log.`,
    },
    { t: 'check', ids: ['co-q-cheat-follow', 'co-q-cheat-digits'] },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test',
  summary: 'Questions from the whole chapter, mixed: test formats, patterns and digits, assessments, follow-ups, planning and mocks.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: `Twenty questions from every lesson of this chapter, mixed. Answer without looking back; then reread the lessons behind the ones you missed.`,
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'co-q-t-hollow', 'co-q-t-digit-zero', 'co-q-t-palindrome', 'co-q-t-count-vowels', 'co-q-t-duplicates',
        'co-q-t-rotate', 'co-q-t-limits', 'co-q-t-mod-negative', 'co-q-t-zero-one', 'co-q-t-overflow',
        'co-q-t-sorted', 'co-q-t-heap-top', 'co-q-t-memory', 'co-q-t-spaced', 'co-q-t-log',
        'co-q-t-mock-order', 'co-q-t-window-len', 'co-q-t-partial', 'co-q-t-match', 'co-q-t-pattern-pick',
      ],
    },
  ],
}
