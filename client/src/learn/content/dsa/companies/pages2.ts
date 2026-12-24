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
      t: 'why',
      problem: 'You have just solved "two numbers with a given sum" with a map. The interviewer nods, and says: "Now the array is sorted, and you may not use extra memory."',
      first: 'Repair the old answer until it fits.',
      hurts: 'The map **is** the extra memory. There is nothing in it to repair, and minutes go by while you try.',
      idea: 'Ask what the changed word gives you. In a sorted array, a sum that is too large says exactly which end to move. **Each new condition is a hint.**',
    },
    {
      t: 'terms',
      items: [
        { term: 'Follow-up', md: 'The same problem with one condition changed.' },
        { term: 'Two pointers', md: 'Two places in the array that move towards each other.' },
        { term: 'Stream', md: 'Values that arrive one at a time. You cannot go back to old ones.' },
        { term: 'Min-heap', md: 'A box that always gives you its smallest value first.' },
      ],
    },
    { t: 'viz', algo: 'co-top3', caption: 'A newcomer is compared with one number only. Which one, and why is that enough?' },
    {
      t: 'think',
      items: [
        { ask: 'They have changed one word. Do I start again?', md: 'No. First ask what the new word **gives**, and what it takes away.' },
        { ask: '"Now the list is sorted." What does that give?', md: 'If the sum of both ends is too large, the right one has to go. In an unsorted list, I could not know that.' },
        { ask: '"Now without extra memory." What does that take away?', md: 'The map. So something else has to do its work, and that must be the order.' },
        { ask: '"Now the values come one by one, without end."', md: 'I cannot keep them all. What do I need at the least? For the best 3: only 3 of them, and the weakest one quickly.' },
        { ask: 'So what is the habit?', md: 'Say the changed word aloud, say what it allows, and **then** choose the tool.' },
      ],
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
      t: 'steps',
      title: 'By hand: the 3 largest of 5, 1, 8, 3, 9, 4',
      items: [
        { title: 'Fill the heap', md: '5, 1 and 8 go in. The smallest of them, 1, is on top.' },
        { title: '3 comes', md: '3 is larger than 1, so 1 leaves and 3 enters. The heap holds 3, 5, 8.' },
        { title: '9 comes', md: '9 is larger than 3, so 3 leaves. The heap holds 5, 8, 9.' },
        { title: '4 comes', md: '4 is smaller than 5. It cannot be among the three best, so it is ignored.' },
        { title: 'Answer', md: '5, 8 and 9. Only three values were ever kept, however long the stream is.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Changing requirements', md: 'At work the task also changes after the first version. Asking "what does this change allow?" is the same skill.' },
        { place: 'Trending lists', md: 'The top ten of a long stream of events can be kept in a heap of ten.' },
        { place: 'Data too big for memory', md: 'Sort it in chunks on the disk, and then merge the chunks.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: '"Now it does not fit into memory"',
          ask: 'You have sorted a list. Now the file is 100 GB, and the computer has 8 GB. What do you say?',
          work: [
            'Sort pieces that fit, and write each one to the disk.',
            'Then open all sorted pieces, and always take the smallest first value.',
            'A min-heap finds it.',
          ],
          answer: 'sort in pieces, then merge them with a heap',
        },
        {
          title: '"Now there are many questions"',
          ask: 'You have found the sum from l to r with one loop. Now there are a million such questions on the same list.',
          work: [
            'Each question adds up nearly the same numbers again.',
            'Work out the running totals once.',
            'Then each answer is one subtraction.',
          ],
          answer: 'prefix sums: one walk, and then one step for each question',
        },
      ],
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
      t: 'why',
      problem: 'You have 30 days and about twenty patterns to know. On the last day, all of them must be ready.',
      first: 'Learn one topic after the other, and look at everything again at the end.',
      hurts: 'By day 20, most of day 1 is gone. Learning it again takes nearly as long as the first time, and there are no days left.',
      idea: 'Come back to each pattern **shortly before you would lose it**: after 1 day, then 3, then 7. Each return is short, and it makes the next gap longer.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Spaced repetition', md: 'Reviewing something at growing gaps, not all at once.' },
        { term: 'Active recall', md: 'Bringing it back from memory, not reading it again.' },
        { term: 'Gap', md: 'The number of days until the next review.' },
        { term: 'Mistake log', md: 'A list with one line for each thing that went wrong.' },
      ],
    },
    { t: 'viz', algo: 'co-flashcards', caption: 'One card is hard. Count how often it comes, and how often the others do.' },
    {
      t: 'think',
      items: [
        { ask: 'Why do I forget what I understood well?', md: 'Because I understood it once. What is not used fades, however clear it was.' },
        { ask: 'Should I repeat everything every day, then?', md: 'Then there is no time for anything new. And most of it I still know.' },
        { ask: 'When is repeating worth the most?', md: 'Shortly **before** I would forget. Then I have to think for a moment, and exactly that makes it last.' },
        { ask: 'How do I know when that is?', md: 'The gap gets longer each time I succeed: 1 day, 3 days, 7 days. If I fail, begin with a short gap again.' },
        { ask: 'So what is the plan?', md: 'Each day one new pattern, and a fresh problem from the patterns of 1, 3 and 7 days ago. **Solve**, do not reread.' },
      ],
    },
    {
      t: 'steps',
      title: 'By hand: what happens to "arrays" from day 1',
      items: [
        { title: 'Day 1', md: 'Read the lesson and solve three or four problems.' },
        { title: 'Day 2', md: 'One new array problem, without notes. It takes about 25 minutes.' },
        { title: 'Day 4', md: 'One more. If you fail, write the reason in the log.' },
        { title: 'Day 8', md: 'The last planned review. On this day you also learn binary search, and review sorting and windows.' },
        { title: 'From day 21 on', md: 'Arrays come up again inside the timed mocks, mixed with everything else.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Language apps', md: 'Flashcard programs such as Anki bring back a word at growing gaps.' },
        { place: 'Medical students', md: 'Many learn thousands of facts with spaced cards, for the same reason.' },
        { place: 'When a day is lost', md: 'Move the plan by one day. Do not skip the reviews to catch up.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'What is due today?',
          ask: 'It is day 10. Each day had one new pattern, and each is repeated after 1, 3 and 7 days. Which patterns do you repeat today?',
          work: [
            '10 − 1 = 9.',
            '10 − 3 = 7.',
            '10 − 7 = 3.',
          ],
          answer: 'the patterns of day 9, day 7 and day 3',
        },
        {
          title: 'Only two weeks',
          ask: 'You have 14 days and 20 patterns. What do you do with the plan?',
          work: [
            'At one a day, 6 patterns would never come.',
            'Two new ones a day are done after 10 days.',
            'The last 4 days are for repeating and for mocks.',
          ],
          answer: 'two a day for ten days, then only repeating and mocks',
        },
      ],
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
      t: 'why',
      problem: 'The real test has three problems and 90 minutes, once. You will not get a second try next week.',
      first: 'Use mocks to see your score.',
      hurts: 'A score of 1 out of 3 tells you that something is wrong, not what. The next mock then ends the same way.',
      idea: 'Treat a mock as a **search for causes**. Sit it under real rules, and then spend as long on the misses as on the test. Each cause has its own cure.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Mock set', md: 'Three problems, to be solved in one sitting.' },
        { term: 'Hard stop', md: 'A time at which you leave a problem, whatever state it is in.' },
        { term: 'Fixed window', md: 'A stretch whose length never changes. It slides one step at a time.' },
        { term: 'Template', md: 'A small file with the parts that you type every time.' },
      ],
    },
    { t: 'viz', algo: 'co-triage', caption: 'The same person, the same problems. Only the order is different.' },
    {
      t: 'think',
      items: [
        { ask: 'What does a score of 60 tell me?', md: 'That I missed 40. Not why, and so not what I should do tomorrow.' },
        { ask: 'What can be the reason for a miss?', md: 'I did not see the method. Or I saw it and wrote it wrong. Or the time was over. Or it was a small edge case.' },
        { ask: 'Why does that matter?', md: 'Each reason has another cure. More problems do not help somebody who loses the time on the first one.' },
        { ask: 'What can I win without learning anything new?', md: 'The **order**. Read all the problems first, begin with the quickest, and leave one when its time is over.' },
        { ask: 'So what is the method?', md: 'A mock under real rules. Afterwards, one reason for each miss. The reason that comes most often is the plan for next week.' },
      ],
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
      t: 'steps',
      title: 'By hand: one mock, minute by minute',
      items: [
        { title: '0 to 5', md: 'Read all three. You are sure about B, fairly sure about A, and C is new.' },
        { title: '5 to 30', md: 'Solve B, test two edges, and submit.' },
        { title: '30 to 60', md: 'Solve A. It fails one hidden test: the sum was too large for 32 bits. Mend it.' },
        { title: '60 to 80', md: 'C. After 15 minutes there is no idea, so write the brute force and submit it for part of the marks.' },
        { title: '80 to 90', md: 'Check the edges of all three. Then write two lines in the log: "forgot 64-bit" and "did not see the window in C".' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Sports teams', md: 'They watch the recording after a match, because the result alone teaches little.' },
        { place: 'Software teams', md: 'After an outage they write down the cause and the cure, without blaming anyone.' },
        { place: 'Too many mocks', md: 'A mock every day without looking at the misses only repeats them.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Which box is it?',
          ask: 'You knew it was a sliding window. Your program gave a wrong answer for a list of one element, and you found out only later. Which reason, and which cure?',
          work: [
            'The method was seen.',
            'It was written almost correctly, and there was time enough.',
            'The edge was not tested.',
          ],
          answer: 'an edge case; test one element, all equal and the largest size every time',
        },
        {
          title: 'When do you stop?',
          ask: 'Three problems in 90 minutes. After 40 minutes, the first one still fails some tests. What now?',
          work: [
            '50 minutes are left for two problems.',
            '25 for each is about what they need.',
            'The tests that pass may already give some marks.',
          ],
          answer: 'hand in what you have, go on, and come back at the end',
        },
      ],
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
