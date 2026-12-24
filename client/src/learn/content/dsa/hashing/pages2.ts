import type { Page } from '../../../types'

/* Hashing: the patterns, the pitfalls, the cheatsheet and the test. */

export const frequency: Page = {
  id: 'frequency',
  title: 'Frequency counting',
  summary: 'Count how often each value appears in one pass, then answer questions from the counts: anagrams, first unique, most frequent.',
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `"Which letter appears only once?" "Are these two words made of the same letters?" "Which roll number was entered most often?" All three are answered the same way: **count first, then read the counts.**`,
    },
    {
      t: 'why',
      problem: '60 students vote for a class representative on paper slips. Who won, and did anyone get exactly one vote?',
      first: 'Take each slip and compare it with all the others to see how often that name appears.',
      hurts: '60 slips × 59 others is 3,540 comparisons, and most of them repeat work already done. For 1,00,000 slips it is hopeless.',
      idea: 'Do what every classroom does: write the names on the board and add **one tally mark per slip**. After one pass the board can answer every question.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Frequency', md: 'How many times a value appears.' },
        { term: 'Count map', md: 'The board: a map from each value to its number of marks.' },
        { term: 'Pass', md: 'One walk over the data from start to end.' },
        { term: 'Anagram', md: 'A word made from exactly the letters of another, such as "listen" and "silent".' },
      ],
    },
    { t: 'viz', algo: 'hash-votes', caption: 'Eleven votes. The slips are read once, and then only the small board is used.' },
    {
      t: 'think',
      items: [
        { ask: 'What does the slow way repeat?', md: 'It counts Asha\'s slips again every time it meets one of them.' },
        { ask: 'What if I counted each name only once?', md: 'Then I need a place to keep the count **per name** while I read.' },
        { ask: 'Name in, number out: what is that?', md: 'A map. Each slip adds one to its entry.' },
        { ask: 'Can I answer while I count?', md: 'Not always. "Appears only once" is known only at the end. So: one pass to count, one pass to ask. That is a **frequency map**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Which letter of "swiss" appears only once, first?',
      items: [
        { title: 'Pass 1, count', md: 's, w, i, s, s gives **s = 3, w = 1, i = 1**.' },
        { title: 'Pass 2, position 0', md: 's has count 3. Not the answer.' },
        { title: 'Pass 2, position 1', md: 'w has count 1. **The answer is w**, and we stop.' },
        { title: 'Why two passes?', md: 'On first meeting s you cannot know that it will come again. Only the finished counts can tell.' },
      ],
    },
    {
      t: 'viz',
      algo: 'hash-freq',
      caption: 'Pass 1 fills the counts. Pass 2 walks the word in order and stops at the first count of 1.',
      ask: [{ at: 'check', nth: 2, q: 'hash-q-first-unique' }],
    },
    {
      t: 'idea',
      md: '**Build a count map in one pass, then answer from it.** Two O(n) passes beat one O(n²) nested loop.',
      points: ['Letters only? An array of 26 counts is the fastest map', 'Compare two counts to test anagrams', 'Keep the original order in a second pass'],
    },
    {
      t: 'steps',
      title: 'One more: are "listen" and "silent" made of the same letters?',
      items: [
        { title: 'Count up', md: 'l, i, s, t, e, n get **+1** each.' },
        { title: 'Count down', md: 'Walk through "silent" and subtract: s, i, l, e, n, t each go back to **0**.' },
        { title: 'Read the board', md: 'Every count is 0, so the letters are the same.' },
        { title: 'If one were wrong', md: 'For "listen" and "silence", n would end at 0, but c at −1, e at −1 and t at +1. Any count that is not 0 says no.' },
      ],
    },
    {
      t: 'md',
      md: `## Comparing two piles

Is "listen" made of the same letters as "silent"? Order does not matter, only **how many of each**.

Use one board for both words. Add a mark for each letter of the first word, and rub one out for each letter of the second. If everything ends at **zero**, the words use exactly the same letters.`,
    },
    {
      t: 'viz',
      algo: 'hash-anagram',
      caption: 'One count map, +1 for s and −1 for t. Anagrams cancel out to all zeros.',
    },
    {
      t: 'code',
      title: 'Count, then read',
      code: {
        cpp: `unordered_map<long long, int> freq;
for (long long x : a) freq[x]++;
long long best = a[0];
for (auto& [x, c] : freq)
    if (c > freq[best] || (c == freq[best] && x < best)) best = x;   // most frequent, smallest on ties`,
        java: `Map<Long, Integer> freq = new HashMap<>();
for (long x : a) freq.merge(x, 1, Integer::sum);
long best = a[0];
for (Map.Entry<Long, Integer> e : freq.entrySet()) {
    int c = e.getValue(), cb = freq.get(best);
    if (c > cb || (c == cb && e.getKey() < best)) best = e.getKey();
}`,
        python: `from collections import Counter
freq = Counter(a)
best = min(freq, key=lambda x: (-freq[x], x))   # most frequent, smallest on ties`,
        js: `const freq = new Map();
for (const x of a) freq.set(x, (freq.get(x) ?? 0) + 1);
let best = a[0];
for (const [x, c] of freq) {
  const cb = freq.get(best);
  if (c > cb || (c === cb && x < best)) best = x;
}`,
        c: `/* values 0..MAXV: counts in an array */
static int freq[MAXV + 1];
for (int i = 0; i < n; i++) freq[a[i]]++;
int best = a[0];
for (int x = 0; x <= MAXV; x++)
    if (freq[x] > freq[best]) best = x;     /* x rises, so ties keep the smallest */`,
      },
    },
    {
      t: 'callout',
      kind: 'interview',
      md: 'Asked "top k frequent"? Count first, then either sort the (value, count) pairs, use a heap of size k, or bucket the values by count (counts are at most n): O(n).',
    },
    {
      t: 'world',
      items: [
        { place: 'Trending topics', md: 'Count each hashtag in the last hour, then show the largest counts.' },
        { place: 'Stock in a shop', md: '+1 when an item arrives and −1 when it is sold. A count below zero means a mistake.' },
        { place: 'Compressing files', md: 'Huffman coding first counts each letter, then gives the common ones shorter codes.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Pairs of socks',
          ask: 'Colours in the drawer: r b r g b r r. How many pairs can you make?',
          work: ['Count: r = 4, b = 2, g = 1.', 'Each colour gives count ÷ 2 pairs, rounded down: 2 + 1 + 0.'],
          answer: '3 pairs',
        },
        {
          title: 'Can the note be made?',
          ask: 'Cut single letters out of "aabbc" to write "abba". Is it possible?',
          work: ['Letters you have: a 2, b 2, c 1.', 'Letters you need: a 2, b 2.', 'No need is larger than what you have.'],
          answer: 'Yes',
        },
        {
          title: 'A palindrome from the letters?',
          ask: 'Can the letters of "carrace" be put in an order that reads the same backwards?',
          work: ['Count: c 2, a 2, r 2, e 1.', 'Every letter needs a partner on the other side, except one in the middle.', 'Only e has an odd count.'],
          answer: 'Yes: racecar',
        },
      ],
    },
    { t: 'check', ids: ['hash-q-anagram-trace', 'hash-q-array26', 'hash-q-ransom', 'hash-q-topk-bucket'] },
    {
      t: 'deeper',
      title: 'Bucket by count, and why two passes are enough',
      blocks: [
        {
          t: 'md',
          md: `**Top k in O(n).** After counting, every count is between 1 and n. Make n + 1 lists and put each value in list[count]. Walk the lists from n down to 1 and take values until you have k. Each value is placed and read once: O(n) after counting, beating sorting's O(n log n).

**First unique.** Pass 1 makes the counts exact for the whole string; pass 2 checks positions in order, so the first position with count 1 is the answer. One pass cannot do it alone: a letter that looks unique at position 3 may repeat at position 300.

**Anagram with one map.** After +1 for s and −1 for t, each count equals (times in s) − (times in t). All zeros means equal multisets of letters, which is exactly the definition of an anagram. If the lengths differ, return early.`,
        },
      ],
    },
  ],
}

export const twoSum: Page = {
  id: 'two-sum',
  title: 'The two-sum family',
  summary: 'For each value, look up the partner it needs among the values already seen: pairs, counts of pairs, differences and XORs in one pass.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `Find two marks in a list that add up to exactly 21. Trying every pair works, but 10⁵ marks means 5 × 10⁹ pairs. The trick: when you are at value x, you know **exactly** which partner you need: 21 − x.`,
    },
    {
      t: 'why',
      problem: 'You have a ₹21 voucher and a list of prices. Which two items use it up exactly?',
      first: 'Try every pair: the first item with each of the others, then the second with each of the rest.',
      hurts: '9 prices make 36 pairs, which is fine. 1,00,000 prices make about 5 billion.',
      idea: 'Think of finding a shoe. Holding the left one, you do not compare all shoes with each other: you ask for **its partner**. Holding ₹15, the only possible partner is ₹6.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Target', md: 'The total you want, here 21.' },
        { term: 'Partner', md: 'The one value that completes x to the target: target − x. The paused question calls it the need.' },
        { term: 'Index', md: 'A value\'s position in the list, counted from 0.' },
      ],
    },
    { t: 'viz', algo: 'hash-refund', caption: 'Payments and refunds. For each entry the partner is already known before anyone searches.' },
    {
      t: 'think',
      items: [
        { ask: 'What does the double loop look for?', md: 'For each x it walks through all the others, asking "do you add up to 21 with me?"' },
        { ask: 'Do I really need to ask everybody?', md: 'No. With x = 15 only one value works: 21 − 15 = 6. **I know exactly what I am looking for.**' },
        { ask: 'How do I check quickly whether 6 is there?', md: 'That is "is x present?", the question a hash table answers in one step.' },
        { ask: 'So what is the method?', md: 'At each x, ask the map for 21 − x among the values before it, then store x. If a pair exists, the later one finds the earlier. One pass: that is **two-sum with a map**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Marks 9, 4, 15, 12 and target 21',
      items: [
        { title: 'At 9', md: 'It needs 12. Seen before? No. Remember 9.' },
        { title: 'At 4', md: 'It needs 17. Not seen. Remember 4.' },
        { title: 'At 15', md: 'It needs 6. Not seen. Remember 15.' },
        { title: 'At 12', md: 'It needs 9. **Seen.** The pair is 9 and 12.' },
      ],
    },
    {
      t: 'md',
      md: `We never looked ahead, and we did not have to: the **later** value of a pair always finds the earlier one.`,
    },
    {
      t: 'viz',
      algo: 'hash-two-sum-naive',
      caption: 'First the slow way: every pair, one by one. Read the meter when the pair is found.',
    },
    {
      t: 'viz',
      algo: 'hash-two-sum',
      caption: 'Now one pass: ask the map for target − x, then remember x. The same answer with one lookup per value.',
      ask: [{ at: 'need', nth: 8, q: 'hash-q-two-sum-need' }],
    },
    {
      t: 'idea',
      md: '**Look for the partner, not the pair.** At each x, ask the map for target − x among the values already seen, then add x.',
      points: ['Look up before you insert: x never pairs with itself', 'Store an index to return positions, a count to count pairs', 'Works for any "x op y = k" you can solve for y'],
    },
    {
      t: 'steps',
      title: 'One more, where the same number is used twice: 5 3 5 with target 10',
      items: [
        { title: 'At 5', md: 'The partner is 5. The map is still empty, so no. Remember **5 → 0**.' },
        { title: 'At 3', md: 'The partner is 7. Not seen. Remember 3 → 1.' },
        { title: 'At 5 again', md: 'The partner is 5, seen at index 0. The pair is (0, 2).' },
        { title: 'Why look first and store second?', md: 'If the first 5 had been stored before looking, it would have found **itself**, and one item would be counted twice.' },
      ],
    },
    {
      t: 'code',
      title: 'Count the pairs with a[i] + a[j] = k',
      code: {
        cpp: `long long countPairs(const vector<long long>& a, long long k) {
    unordered_map<long long, long long> seen;
    long long pairs = 0;
    for (long long x : a) {
        auto it = seen.find(k - x);
        if (it != seen.end()) pairs += it->second;   // partners seen before x
        seen[x]++;
    }
    return pairs;
}`,
        java: `static long countPairs(long[] a, long k) {
    Map<Long, Long> seen = new HashMap<>();
    long pairs = 0;
    for (long x : a) {
        pairs += seen.getOrDefault(k - x, 0L);
        seen.merge(x, 1L, Long::sum);
    }
    return pairs;
}`,
        python: `def count_pairs(a, k):
    seen, pairs = {}, 0
    for x in a:
        pairs += seen.get(k - x, 0)
        seen[x] = seen.get(x, 0) + 1
    return pairs`,
        js: `function countPairs(a, k) {
  const seen = new Map(); let pairs = 0;
  for (const x of a) {
    pairs += seen.get(k - x) ?? 0;
    seen.set(x, (seen.get(x) ?? 0) + 1);
  }
  return pairs;
}`,
        c: `/* values in 0..MAXV, so an array of counts is the map */
long long count_pairs(const int *a, int n, long long k) {
    static long long seen[MAXV + 1]; long long pairs = 0;
    for (int i = 0; i < n; i++) {
        long long need = k - a[i];
        if (need >= 0 && need <= MAXV) pairs += seen[need];
        seen[a[i]]++;
    }
    return pairs;
}`,
      },
    },
    {
      t: 'md',
      md: `## When the question is "how many pairs?"

Suppose 9 has already appeared three times, and now 12 arrives. It pairs with **each** of the three, so it adds 3 pairs at once.

So "seen" is not enough any more. The map must remember **how many times** each value was seen.`,
    },
    {
      t: 'viz',
      algo: 'hash-pair-count',
      caption: 'Counting instead of finding: every earlier copy of the partner makes one more pair.',
    },
    {
      t: 'world',
      items: [
        { place: 'Matching accounts', md: 'A payment of ₹500 and its refund of −₹500 are two entries that add up to 0.' },
        { place: 'Pairing players', md: 'A player waiting for a game looks up someone at the level they need.' },
        { place: 'Harder problems', md: '3-sum fixes one value and then looks for a pair. "Stretch with sum k" looks up an earlier running total.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A gift card',
          ask: 'Prices 7, 2, 13, 11 and a card of ₹9. Which items?',
          work: ['At 7: need 2. Not seen. Store 7.', 'At 2: need 7. Seen at index 0.'],
          answer: 'Items 0 and 1',
        },
        {
          title: 'Difference, not sum',
          ask: 'Find two values that differ by 3 in 10 4 7. Which partners do you ask for at x?',
          work: ['At 10: ask for 13 and 7. None. Store 10.', 'At 4: ask for 7 and 1. None. Store 4.', 'At 7: ask for 10 and 4. Both are there.'],
          answer: '7 with 10, and 7 with 4',
        },
        {
          title: 'No pair at all',
          ask: '1 2 4 with target 7. What does the map hold at the end?',
          work: ['At 1: need 6. At 2: need 5. At 4: need 3.', 'None was seen, and each value was stored.'],
          answer: '1, 2 and 4, and the answer is "no pair"',
        },
      ],
    },
    { t: 'check', ids: ['hash-q-twosum-self', 'hash-q-pairs-trace', 'hash-q-diff-partner', 'hash-q-xor-partner', 'hash-q-twosum-sorted'] },
    {
      t: 'deeper',
      title: 'Why one pass finds every pair, and the variants',
      blocks: [
        {
          t: 'md',
          md: `**Correctness.** Take any pair i < j with a[i] + a[j] = k. When the loop reaches j, index i has already been added to the map, and a[j] looks up exactly k − a[j] = a[i]. So the pair is found at j. Because the lookup happens before inserting a[j], no value is paired with itself, and each pair is counted once (at its larger index).

**Variants, all "solve for the partner":**

| Condition | Partner of x |
|---|---|
| x + y = k | k − x |
| y − x = k (or \\|x − y\\| = k) | x + k and x − k |
| x XOR y = k | x XOR k |
| (x + y) mod k = 0 | (k − x mod k) mod k |
| A + B + C + D = 0 | count all A + B sums, look up −(C + D) |

The last one is "meet in the middle": n² sums of the first two arrays in a map, then n² lookups, O(n²) instead of O(n⁴).

**Sorted input?** Two pointers (next chapter) finds a pair in O(n) with O(1) memory. Hashing wins on unsorted input and when you need original indices.`,
        },
      ],
    },
  ],
}

export const grouping: Page = {
  id: 'grouping',
  title: 'Grouping by a key',
  summary: 'Design a key that is equal exactly for the things that belong together, then let a map collect each group.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `"eat", "tea" and "ate" belong together; "tan" does not. Comparing every word with every other is slow. Instead give each word a **label** that all its anagrams share. Then a map does the grouping for you.`,
    },
    {
      t: 'why',
      problem: 'A word game must put together all words that use the same letters: eat, tea and ate in one group, tan and nat in another.',
      first: 'Compare every word with every other, checking the letters each time.',
      hurts: '1,00,000 words make about 5 billion comparisons of whole words.',
      idea: 'A post office does not compare letters with each other. Each letter carries a **PIN code** and is dropped into that box. Give every word a code, and equal codes meet by themselves.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Group key', md: 'The code. It is the same for things that belong together and different for things that do not.' },
        { term: 'Canonical form', md: 'One agreed way to write things that count as the same, such as letters in alphabetical order.' },
        { term: 'Isomorphic', md: 'Of the same shape: each letter of one word can be swapped for one letter of the other.' },
      ],
    },
    { t: 'viz', algo: 'hash-cities', caption: 'Eight forms and three cities. The label is chosen so that every spelling of a city gets the same one.' },
    {
      t: 'think',
      items: [
        { ask: 'What does comparing words tell me?', md: 'Only whether **these two** belong together. For all words that means all pairs.' },
        { ask: 'What do the words of one group have in common?', md: 'The same letters. Only the order differs.' },
        { ask: 'Can I write that down as one value?', md: 'Sort the letters: eat, tea and ate all become "aet".' },
        { ask: 'So what is the method?', md: 'Use the label as the key of a map, and equal ones meet by themselves. That is **grouping by a key**. The real work is to find a good label.' },
      ],
    },
    {
      t: 'steps',
      title: 'Invent the code for anagrams',
      items: [
        { title: 'What do they share?', md: 'eat and tea differ in order but not in letters. So **throw the order away**.' },
        { title: 'eat', md: 'Letters in alphabetical order: **aet**. Open box "aet" and drop eat in.' },
        { title: 'tea', md: 'Also **aet**. The box exists, so tea joins eat.' },
        { title: 'tan', md: '**ant**. A new code, so a new box.' },
        { title: 'At the end', md: 'Each box is one finished group. No word was compared with another word.' },
      ],
    },
    {
      t: 'viz',
      algo: 'hash-group',
      caption: 'The key of a word is its letters in sorted order. Watch three different words get the same key.',
      ask: [{ at: 'key', nth: 4, q: 'hash-q-group-size' }],
    },
    {
      t: 'idea',
      md: '**Same key ⇔ same group.** Design the key, and the map does the grouping in one pass.',
      points: ['Anagrams: sorted letters, or the 26 letter counts', 'Same shape: first-occurrence pattern ("abb" → 0,1,1)', 'Points on a line: the reduced slope'],
    },
    {
      t: 'steps',
      title: 'One more: group numbers by the sum of their digits: 12, 7, 21, 30, 16',
      items: [
        { title: 'Choose the label', md: 'The label of 12 is 1 + 2 = **3**.' },
        { title: 'Drop them in', md: '12 → 3, 7 → 7, 21 → 3, 30 → 3, 16 → 7.' },
        { title: 'Read the boxes', md: 'Box 3 holds 12, 21, 30. Box 7 holds 7, 16.' },
        { title: 'A test for a label', md: 'Members of one group must **always** get the same label, and members of different groups **never** the same one.' },
      ],
    },
    {
      t: 'code',
      title: 'Group anagrams',
      code: {
        cpp: `vector<vector<string>> groupAnagrams(const vector<string>& words) {
    unordered_map<string, vector<string>> groups;
    for (const string& w : words) {
        string key = w;
        sort(key.begin(), key.end());
        groups[key].push_back(w);
    }
    vector<vector<string>> out;
    for (auto& [key, g] : groups) out.push_back(move(g));
    return out;
}`,
        java: `static List<List<String>> groupAnagrams(String[] words) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String w : words) {
        char[] c = w.toCharArray();
        Arrays.sort(c);
        groups.computeIfAbsent(new String(c), k -> new ArrayList<>()).add(w);
    }
    return new ArrayList<>(groups.values());
}`,
        python: `from collections import defaultdict
def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        groups[''.join(sorted(w))].append(w)
    return list(groups.values())`,
        js: `function groupAnagrams(words) {
  const groups = new Map();
  for (const w of words) {
    const key = [...w].sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()];
}`,
        c: `/* C: compute each word's key, then sort the words by key; equal keys end up adjacent */
typedef struct { char key[32], word[32]; } Item;
int by_char(const void *a, const void *b) { return *(const char*)a - *(const char*)b; }
int by_key(const void *a, const void *b) {
    const Item *x = a, *y = b; int c = strcmp(x->key, y->key);
    return c ? c : strcmp(x->word, y->word);
}
void group(Item *it, int n) {
    for (int i = 0; i < n; i++) {
        strcpy(it[i].key, it[i].word);
        qsort(it[i].key, strlen(it[i].key), 1, by_char);
    }
    qsort(it, n, sizeof(Item), by_key);   /* now print a new line whenever the key changes */
}`,
      },
    },
    {
      t: 'md',
      md: `## Same shape instead of same letters

"egg" and "add" share no letters, but have the same **shape**: one letter, then another one twice.

Write down each swap the first time you meet it (e → a, g → d) and check it every time after that. Two different letters must not both become the same one, so check the other direction as well. That is why the animation keeps **two** maps.`,
    },
    {
      t: 'viz',
      algo: 'hash-isomorphic',
      caption: 'A one-to-one match needs two maps: s → t and t → s. Try s = badc, t = baba to see the second map catch a clash.',
    },
    {
      t: 'world',
      items: [
        { place: 'SQL\'s GROUP BY', md: '`GROUP BY city` can be done with exactly this map, from city to its rows.' },
        { place: 'Duplicate photos', md: 'Files with the same hash of their contents go into one group, whatever their names are.' },
        { place: 'Duplicate customers', md: '"+91 98765 43210" and "9876543210" group together once spaces and +91 are removed.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'By length',
          ask: 'Group the words sun, rain, sky, wind, fog by length. What is the key and what are the groups?',
          work: ['The key is the number of letters.', 'sun 3, rain 4, sky 3, wind 4, fog 3.'],
          answer: '3 → sun, sky, fog and 4 → rain, wind',
        },
        {
          title: 'Same pattern of steps',
          ask: 'Group 2 5 7, 1 4 6 and 3 4 9 so that lists with the same **jumps** are together.',
          work: ['The jumps of 2 5 7 are +3 +2.', 'The jumps of 1 4 6 are +3 +2.', 'The jumps of 3 4 9 are +1 +5.'],
          answer: '2 5 7 with 1 4 6, and 3 4 9 alone',
        },
        {
          title: 'A label that is too weak',
          ask: 'Someone groups words by "sum of the letter numbers" (a = 1, b = 2, …). Do "ad" and "bc" end up together?',
          work: ['ad gives 1 + 4 = 5.', 'bc gives 2 + 3 = 5.', 'They share a label but not their letters.'],
          answer: 'Yes, and that is wrong: the label lost too much',
        },
      ],
    },
    { t: 'check', ids: ['hash-q-key-design', 'hash-q-count-key', 'hash-q-shape-key', 'hash-q-two-maps'] },
    {
      t: 'deeper',
      title: 'Choosing keys well',
      blocks: [
        {
          t: 'md',
          md: `A grouping key must be **canonical**: two items get equal keys if and only if they belong together.

- **Anagrams.** Sorted letters cost O(L log L) per word. The count key (26 numbers, joined as "1#0#2#…") costs O(L + 26) and wins for long words.
- **Same shape (isomorphic).** Number the letters in the order they first appear and write each position's number: "paper" → 0,1,0,2,3 and "title" → 0,1,0,2,3. Equal patterns mean the strings can be mapped one-to-one.
- **Shifted strings** ("abc", "bcd", "xyz"): the differences between neighbours, mod 26.
- **Slopes.** For points (x₁, y₁), (x₂, y₂), use (dy/g, dx/g) with g = gcd(|dy|, |dx|) and a fixed sign (dx > 0, or dx = 0 and dy = 1). Never a floating-point slope: 1/3 and 0.333… may hash differently.

**Composite keys.** Join parts with a separator that cannot occur inside a part: ("1", "23") and ("12", "3") both become "123" without one. Use a tuple, a pair, or "1#23".`,
        },
      ],
    },
  ],
}

export const pitfalls: Page = {
  id: 'pitfalls',
  title: 'Hashing pitfalls: bad keys and anti-hash tests',
  summary: 'O(1) is an average. Keys that all collide make every operation O(n); know how it happens and how to defend.',
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `Your hash map solution passed every sample, then timed out on test 37. Nothing was wrong with your logic. Someone chose keys that all land in **one bucket**. Here is what that does.`,
    },
    {
      t: 'why',
      problem: 'In the courier office, shelves are chosen by the last digit. One day a company sends 300 parcels, and every number ends in 0.',
      first: 'Trust the table: finding is O(1), so the queue will move as fast as on any other day.',
      hurts: 'All 300 are on shelf 0. The rule did not change and the clerk made no mistake, yet the office is **one heap again**, at up to 300 checks per customer.',
      idea: 'The speed rests on one hope: **that keys spread out**. If someone may choose keys to break it, keep the rule secret and pick it at random when the program starts.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Worst case', md: 'The slowest that can happen, here every key in one bucket.' },
        { term: 'Seed', md: 'A secret random number mixed into every hash. It stays the same during one run.' },
        { term: 'Anti-hash test', md: 'An input made on purpose so that all keys collide.' },
      ],
    },
    { t: 'viz', algo: 'hash-bad-day', caption: 'One rule, two days. The rule never changes, only the numbers that arrive.' },
    {
      t: 'think',
      items: [
        { ask: 'Where does O(1) come from?', md: 'From short chains. And those come from keys that spread over the buckets.' },
        { ask: 'Is that certain?', md: 'No. It is a hope about the keys. Nothing in the code forces it.' },
        { ask: 'Who could break it?', md: 'Anyone who knows the rule. They choose keys that all give the same remainder.' },
        { ask: 'So how do I defend?', md: 'I cannot forbid keys, but I can hide the rule: add a random number chosen when the program starts. That is a **seeded hash**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Count the cost of 5 bad keys: 10, 20, 30, 40, 50 in 10 buckets',
      items: [
        { title: 'First key', md: '0 comparisons: bucket 0 is empty.' },
        { title: 'Second and third', md: 'They walk past 1 key, then past 2.' },
        { title: 'Fourth and fifth', md: 'Past 3, then past 4.' },
        { title: 'Total', md: '0 + 1 + 2 + 3 + 4 = **10** comparisons. Keys that spread out would need almost none.' },
        { title: 'For 2,00,000 keys', md: 'The same sum is about 20 billion. That is the timeout on test 37.' },
      ],
    },
    {
      t: 'viz',
      algo: 'hash-attack',
      caption: 'Every key is a multiple of 7, and m = 7: all go to bucket 0. Switch the input to "mixed" to compare.',
      ask: [{ at: 'hash', nth: 8, q: 'hash-q-attack-cmps' }],
    },
    {
      t: 'idea',
      md: 'O(1) is an **average over keys you did not choose**. Keys that all collide make each operation O(n) and n operations O(n²).',
      points: ['Contest judges build such keys on purpose', 'Defend with a randomly seeded hash', 'Or use an ordered map: O(log n) guaranteed'],
    },
    {
      t: 'steps',
      title: 'One more pitfall: a key that changes after it was stored',
      items: [
        { title: 'Store it', md: 'The list [1, 2] is a key. Say its hash sends it to bucket 5.' },
        { title: 'Change it', md: 'Somebody adds 3 to that same list. Its hash now says bucket 1.' },
        { title: 'Look for it', md: 'The search opens bucket 1 and finds nothing. The key is still in bucket 5, where nobody will look.' },
        { title: 'The rule', md: 'Never change a key inside a table. Python does not even accept a list as a key; use a **tuple**.' },
      ],
    },
    {
      t: 'code',
      title: 'A seeded hash that adversarial tests cannot predict',
      code: {
        cpp: `struct SplitMix {               // a well-known 64-bit mixer, seeded at run time
    static uint64_t mix(uint64_t x) {
        x += 0x9e3779b97f4a7c15ULL;
        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
        x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
        return x ^ (x >> 31);
    }
    size_t operator()(uint64_t x) const {
        static const uint64_t SEED = chrono::steady_clock::now().time_since_epoch().count();
        return mix(x + SEED);
    }
};
unordered_map<long long, int, SplitMix> safe;`,
        java: `// Java's HashMap turns a long chain into a balanced tree (since Java 8),
// so the worst case is O(log n), not O(n). Keys must be Comparable for that.
// Extra safety: mix the key with a random salt.
static final long SALT = new java.util.Random().nextLong();
static long key(long x) { return x ^ SALT; }
Map<Long, Integer> m = new HashMap<>();
m.merge(key(x), 1, Integer::sum);`,
        python: `# Python salts str and bytes hashes at start-up, but hash(int) == int,
# so integer keys can be attacked. A random XOR salt fixes it:
import random
SALT = random.getrandbits(62)
count = {}
for x in a:
    k = x ^ SALT
    count[k] = count.get(k, 0) + 1`,
        js: `// V8 seeds its string hashes randomly; integer keys in a Map are
// hashed too. If keys come from an attacker, prefer string keys or a salt.
const SALT = Math.floor(Math.random() * 2 ** 30);
const key = (x) => x ^ SALT;        // for 32-bit integers`,
        c: `/* Your own table: mix the key before taking the bucket. */
#include <stdint.h>
static uint64_t seed;                         /* set from time(NULL) at start */
static inline uint64_t mix(uint64_t x) {
    x += seed + 0x9e3779b97f4a7c15ULL;
    x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
    x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
    return x ^ (x >> 31);
}
int bucket_of(long long k, int m) { return (int)(mix((uint64_t)k) % (uint64_t)m); }`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Other ways keys go wrong',
      md: 'Floating-point keys (0.1 + 0.2 ≠ 0.3), keys built by gluing parts with no separator ("1"+"23" = "12"+"3"), and changing an object after using it as a key (its bucket no longer matches).',
    },
    {
      t: 'world',
      items: [
        { place: 'Web servers', md: 'In 2011 researchers showed that one request full of colliding names could keep a server busy. Many languages then added seeds.' },
        { place: 'Python', md: 'It mixes a random seed into the hashes of strings each time it starts. Whole numbers are not seeded.' },
        { place: 'Contests', md: 'On Codeforces, other people may write tests against your solution, including anti-hash ones.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'How slow is it really?',
          ask: '1,00,000 keys all fall into one chain. How many comparisons do the inserts cost together?',
          work: ['Key number i walks past i − 1 keys.', '0 + 1 + … + 99,999 is about 1,00,000² ÷ 2.'],
          answer: 'About 5 billion',
        },
        {
          title: 'Reading order',
          ask: 'A program prints the keys of an `unordered_map` and expects them in sorted order. It worked in the test. Is it safe?',
          work: ['The order comes from the bucket numbers, not from the keys.', 'It can change when the table grows, or with another compiler.', 'If order matters, use a sorted map or sort the keys.'],
          answer: 'No',
        },
        {
          title: 'Asking changes the map',
          ask: 'In C++, what does `if (m[42])` do when 42 is not in the map?',
          work: ['The brackets create the entry 42 with value 0.', 'The size of the map grows by one, just from asking.', 'Use `count` or `find` to ask.'],
          answer: 'It inserts 42',
        },
      ],
    },
    { t: 'check', ids: ['hash-q-worst-total', 'hash-q-defend', 'hash-q-glue', 'hash-q-mutable-key'] },
    {
      t: 'deeper',
      title: 'How anti-hash tests work, and universal hashing',
      blocks: [
        {
          t: 'md',
          md: `**The attack.** GCC's \`unordered_map\` uses \`hash(x) = x\` for integers and a prime number of buckets from a fixed list. If the attacker knows the bucket count m the table will have, every multiple of m lands in bucket 0. Inserting n such keys costs 1 + 2 + … + n ≈ n²/2 comparisons: about 2 × 10¹⁰ for n = 2 × 10⁵. The same idea attacks Python's \`dict\` with integer keys (hash(x) = x) and any fixed, public hash.

**The defence: randomness the attacker cannot see.** Choose the hash function at random when the program starts. Then no fixed set of keys is bad for most choices.

**Universal hashing (Carter and Wegman).** A family H of functions is universal if for any two different keys x ≠ y, at most |H|/m functions in H make them collide. Pick h at random from H; then for any fixed keys the expected chain length is at most 1 + n/m, whatever the keys. One universal family: $h_{a,b}(x) = ((a x + b) \\bmod p) \\bmod m$ with p a prime larger than any key, a ∈ [1, p−1], b ∈ [0, p−1] random.

**Java's tree bins.** Since Java 8, a bucket with more than 8 entries becomes a red-black tree, so the worst case is O(log n) per operation when keys are \`Comparable\`.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: hashing',
  summary: 'Every hashing pattern on one page: when to reach for a set or a map, the templates, and the costs.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `| The problem says | Reach for |
|---|---|
| "is there a duplicate", "seen before", "distinct" | a **set** |
| "how many times", "most / least frequent", "anagram" | a **count map** |
| "two values that add / differ / XOR to k" | a map of seen values, look up the **partner** |
| "group", "same pattern", "classify" | a map from a **canonical key** to a list |
| "longest consecutive run" | a set, start only where x − 1 is missing |
| "subarray with sum k" | prefix sum + map (next chapter) |
| hostile keys, or sorted order needed | a seeded hash, or a tree map |`,
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'set / map insert, find, delete', time: 'O(1) average', note: 'O(n) worst; O(log n) with a tree map' },
        { op: 'count n values', time: 'O(n)', space: 'O(distinct values)' },
        { op: 'two-sum, pair count', time: 'O(n)', space: 'O(n)' },
        { op: 'group n words of length L', time: 'O(n · L log L)', note: 'O(n · L) with a count key' },
        { op: 'rehash during n inserts', time: 'O(n) total', note: 'doubling: under 3n writes' },
      ],
    },
    {
      t: 'code',
      title: 'The two templates',
      code: {
        cpp: `// seen-set
unordered_set<long long> seen;
for (long long x : a) { if (seen.count(x)) { /* repeat */ } seen.insert(x); }
// partner lookup (two-sum family)
unordered_map<long long, int> pos;
for (int j = 0; j < n; j++) {
    auto it = pos.find(k - a[j]);
    if (it != pos.end()) { /* pair (it->second, j) */ }
    pos.emplace(a[j], j);
}`,
        java: `Set<Long> seen = new HashSet<>();
for (long x : a) { if (!seen.add(x)) { /* repeat */ } }
Map<Long, Integer> pos = new HashMap<>();
for (int j = 0; j < n; j++) {
    Integer i = pos.get(k - a[j]);
    if (i != null) { /* pair (i, j) */ }
    pos.putIfAbsent(a[j], j);
}`,
        python: `seen = set()
for x in a:
    if x in seen: pass        # repeat
    seen.add(x)
pos = {}
for j, x in enumerate(a):
    if k - x in pos: pass     # pair (pos[k - x], j)
    pos.setdefault(x, j)`,
        js: `const seen = new Set();
for (const x of a) { if (seen.has(x)) { /* repeat */ } seen.add(x); }
const pos = new Map();
a.forEach((x, j) => {
  if (pos.has(k - x)) { /* pair (pos.get(k - x), j) */ }
  if (!pos.has(x)) pos.set(x, j);
});`,
        c: `/* small values: arrays are perfect hash tables */
static char seen[MAXV + 1];
for (int i = 0; i < n; i++) { if (seen[a[i]]) { /* repeat */ } seen[a[i]] = 1; }
static int pos[MAXV + 1];            /* index + 1, 0 = unseen */
for (int j = 0; j < n; j++) {
    long long need = k - a[j];
    if (need >= 0 && need <= MAXV && pos[need]) { /* pair (pos[need] - 1, j) */ }
    if (!pos[a[j]]) pos[a[j]] = j + 1;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The five bugs',
      md: '1. Inserting before looking up (x pairs with itself). 2. Negative `%`. 3. `map[key]` in C++ creates the key; use `find` or `count` to test. 4. Keys glued without a separator. 5. Unseeded integer hashes on judge tests.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: hashing',
  summary: 'Twenty questions across the whole chapter. Answer without looking back, then read every explanation.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions from every lesson of the chapter, mixed. Aim for 16 or more before moving on to prefix sums.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'hash-t-bucket',
        'hash-t-collide',
        'hash-t-string',
        'hash-t-chain-len',
        'hash-t-delete-oa',
        'hash-t-probe-seq',
        'hash-t-load',
        'hash-t-amortised',
        'hash-t-which-ds',
        'hash-t-tree-vs-hash',
        'hash-t-freq-order',
        'hash-t-anagram-fill',
        'hash-t-pairs',
        'hash-t-diff-k',
        'hash-t-four-sum',
        'hash-t-group-key',
        'hash-t-match',
        'hash-t-attack',
        'hash-t-bug',
        'hash-t-order-steps',
      ],
    },
  ],
}
