import type { Page } from '../../../types'

export const kmp: Page = {
  id: 'kmp',
  title: 'KMP: find a word without re-reading',
  summary: 'The naive search forgets what it read. The prefix function remembers it, so every text letter is read once.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: 'Search a long chat for the word "aaab". The simple way puts the word under each position and compares letter by letter. On a text like "aaaa…ab", every try reads 4 letters and fails at the last one. Watch how much work it repeats.',
    },
    {
      t: 'why',
      problem: 'You press "find" in a book of a million letters, looking for one word. The answer should appear at once.',
      first: 'Lay the word under the text. Compare letter by letter. On a mismatch, move the word one place and start again.',
      hurts: 'In "aaaa…ab", each try matches almost the whole word and fails at its last letter. A word of 1,000 letters may cost a billion comparisons.',
      idea: 'A failed try is not wasted: you **know the letters you just read**, because they matched the word. Use that to decide how far the word can slide.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Text and pattern', md: 'The text T is searched. The pattern P is the word we look for.' },
        { term: 'Prefix and suffix', md: 'A piece at the start, and a piece at the end. "ab" is a prefix of "abc", and "bc" is a suffix.' },
        { term: 'Border', md: 'A shorter piece that is both a prefix and a suffix. "abcab" has the border "ab".' },
        { term: 'Match', md: 'A place where the whole pattern agrees with the text.' },
      ],
    },
    { t: 'viz', algo: 'sal-keypad', caption: 'At the fifth key something goes wrong. Before you go on, think: how much is still ready?' },
    {
      t: 'think',
      items: [
        { ask: 'What does the simple way repeat?', md: 'After a mismatch it moves by one, and reads letters again that it has just read.' },
        { ask: 'What do I know about those letters?', md: 'Everything! They matched the word. So they **are** the beginning of the word, and I need not look at the text again.' },
        { ask: 'What do I need to know, then?', md: 'Which later start is still possible. The end of what I read has to be a beginning of the word.' },
        { ask: 'Does that depend on the text?', md: 'No, only on the word. So I can work it out once, before I open the book: for each part of the word, its longest end that is also its beginning.' },
        { ask: 'So what is the method?', md: 'On a mismatch, do not go back in the text. Fall back in the word, to the length in the table. That is **KMP**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sal-naive',
      caption: 'Each shift starts again from the pattern’s first letter. Count how often the same text letters are read.',
      ask: [{ at: 'mismatch', q: 'sal-q-naive-waste' }],
    },
    {
      t: 'md',
      md: `
A **border** is a piece that is both a prefix and a suffix: "abcab" has the border "ab".

Suppose 5 letters "abcab" matched and the 6th failed. The text we just read ends in "ab", and the pattern starts with "ab". So slide the pattern until its prefix "ab" sits under that "ab", and carry on. No text letter is read again.

For this we need π[i]: the longest border of the pattern’s first i + 1 letters.
`,
    },
    {
      t: 'viz',
      algo: 'sal-prefix',
      caption: 'π is built from left to right. On a mismatch, j falls to a shorter border that is already known.',
      ask: [{ at: 'fall', nth: 2, q: 'sal-q-pi-next' }],
    },
    {
      t: 'viz',
      algo: 'sal-kmp',
      caption: 'The search uses π the same way: the text pointer i never moves back.',
      ask: [{ at: 'fall', q: 'sal-q-kmp-slide' }],
    },
    {
      t: 'idea',
      md: 'On a mismatch, **slide the pattern to its longest border** instead of starting over.',
      points: ['π[i] = longest border of P[0..i]', 'Fall with j = π[j − 1]', 'At most 2n comparisons: O(n + m)'],
    },
    {
      t: 'steps',
      title: 'By hand: find "abcabd" in "abcabcabd"',
      items: [
        { title: 'Match five letters', md: '"abcab" agrees. The sixth letter of the text is c, but the pattern wants d.' },
        { title: 'What do we know?', md: 'The last five letters read were "abcab". They end in "ab", and the pattern also starts with "ab".' },
        { title: 'Slide by three', md: 'Put the pattern\'s "ab" under that "ab". Two letters match already, and we do not read them again.' },
        { title: 'Carry on from the same c', md: 'The pattern now wants c there. It agrees, and so do a, b and d.' },
        { title: 'Found at place 3', md: 'Ten comparisons for nine letters. The position in the text never moved back.' },
      ],
    },
    {
      t: 'code',
      title: 'Prefix function and KMP search',
      code: {
        cpp: `vector<int> prefixFunction(const string& s) {
    int n = s.size();
    vector<int> pi(n, 0);
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];  // next shorter border
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    return pi;
}

vector<int> findAll(const string& text, const string& pat) {
    vector<int> pi = prefixFunction(pat), starts;
    int m = pat.size(), j = 0;
    for (int i = 0; i < (int)text.size(); i++) {
        while (j > 0 && text[i] != pat[j]) j = pi[j - 1];
        if (text[i] == pat[j]) j++;
        if (j == m) {                    // a match ends at i
            starts.push_back(i - m + 1);
            j = pi[j - 1];               // keep overlapping matches
        }
    }
    return starts;
}`,
        java: `static int[] prefixFunction(String s) {
    int n = s.length();
    int[] pi = new int[n];
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s.charAt(i) != s.charAt(j)) j = pi[j - 1];  // next shorter border
        if (s.charAt(i) == s.charAt(j)) j++;
        pi[i] = j;
    }
    return pi;
}

static List<Integer> findAll(String text, String pat) {
    int[] pi = prefixFunction(pat);
    List<Integer> starts = new ArrayList<>();
    int m = pat.length(), j = 0;
    for (int i = 0; i < text.length(); i++) {
        while (j > 0 && text.charAt(i) != pat.charAt(j)) j = pi[j - 1];
        if (text.charAt(i) == pat.charAt(j)) j++;
        if (j == m) {                    // a match ends at i
            starts.add(i - m + 1);
            j = pi[j - 1];               // keep overlapping matches
        }
    }
    return starts;
}`,
        python: `def prefix_function(s):
    pi = [0] * len(s)
    for i in range(1, len(s)):
        j = pi[i - 1]
        while j > 0 and s[i] != s[j]:
            j = pi[j - 1]              # next shorter border
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return pi

def find_all(text, pat):
    pi, m, j, starts = prefix_function(pat), len(pat), 0, []
    for i, c in enumerate(text):
        while j > 0 and c != pat[j]:
            j = pi[j - 1]
        if c == pat[j]:
            j += 1
        if j == m:                     # a match ends at i
            starts.append(i - m + 1)
            j = pi[j - 1]              # keep overlapping matches
    return starts`,
        js: `function prefixFunction(s) {
  const pi = new Array(s.length).fill(0);
  for (let i = 1; i < s.length; i++) {
    let j = pi[i - 1];
    while (j > 0 && s[i] !== s[j]) j = pi[j - 1];  // next shorter border
    if (s[i] === s[j]) j++;
    pi[i] = j;
  }
  return pi;
}

function findAll(text, pat) {
  const pi = prefixFunction(pat), starts = [], m = pat.length;
  let j = 0;
  for (let i = 0; i < text.length; i++) {
    while (j > 0 && text[i] !== pat[j]) j = pi[j - 1];
    if (text[i] === pat[j]) j++;
    if (j === m) {                   // a match ends at i
      starts.push(i - m + 1);
      j = pi[j - 1];                 // keep overlapping matches
    }
  }
  return starts;
}`,
        c: `void prefix_function(const char *s, int n, int *pi) {
    pi[0] = 0;
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];  /* next shorter border */
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
}

/* Writes the start of every match into starts; returns how many. */
int find_all(const char *text, int n, const char *pat, int m, int *pi, int *starts) {
    prefix_function(pat, m, pi);
    int j = 0, k = 0;
    for (int i = 0; i < n; i++) {
        while (j > 0 && text[i] != pat[j]) j = pi[j - 1];
        if (text[i] == pat[j]) j++;
        if (j == m) {                    /* a match ends at i */
            starts[k++] = i - m + 1;
            j = pi[j - 1];               /* keep overlapping matches */
        }
    }
    return k;
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Reading a stream', md: 'Data from a network cannot be rewound. KMP never needs to look back at the text.' },
        { place: 'DNA', md: 'With only four letters, near misses are common, and restarting from scratch costs a lot.' },
        { place: 'Editors', md: 'For short words the simple search is often good enough. KMP is the promise that no text can make it slow.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Falling back twice',
          ask: 'The word is "aabaaa". You have matched "aabaa", and the next letter of the text is b. How much is ready after that?',
          work: [
            'The word wants an a here, so b is wrong. The longest border of "aabaa" is "aa".',
            'After "aa", the word wants a b. That is what we have.',
            'So "aab" is ready.',
          ],
          answer: '3 letters, and no letter was read again',
        },
        {
          title: 'Fewest letters to add',
          ask: 'Make "abcab" into a text that contains "abcab" twice. How few letters do you have to add at the end?',
          work: [
            'The longest border of "abcab" is "ab".',
            'The second copy can begin at that "ab".',
            'Only its last 5 − 2 = 3 letters are missing.',
          ],
          answer: '3 letters: abcab + cab',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'After a full match',
      md: 'Set `j = π[m − 1]`, not 0. Resetting to 0 misses overlapping matches: "aa" occurs twice in "aaa".',
    },
    { t: 'check', title: 'Check yourself', ids: ['sal-q-pi-array', 'sal-q-kmp-bound', 'sal-q-kmp-fill', 'sal-q-kmp-reset'] },
    {
      t: 'deeper',
      title: 'Why the fall finds the next border, and why it is linear',
      blocks: [
        {
          t: 'md',
          md: `
**The next border.** Let j be a border length of s[0..i−1]. Any shorter border of s[0..i−1] is also a border of the piece s[0..j−1] (it is a prefix of it, and a suffix of it because both end where s[0..i−1] ends). So the borders of s[0..i−1], longest first, are j, π[j−1], π[π[j−1]−1], … The loop tries them in this order and stops at the first that s[i] can extend: the longest border of s[0..i].

**The cost.** j goes up by at most 1 per letter, so it rises at most n times. Each pass of the while loop lowers j by at least 1, and j never drops below 0. So all falls together cost at most n, and the prefix function is O(n). The search is the same argument on the text: O(n + m) with at most 2n comparisons.
`,
        },
        {
          t: 'md',
          md: `
**One function for both.** π of the string P + "#" + T finds the pattern too: wherever π equals m, a match ends there. The "#" (a letter in neither string) stops any border from being longer than P. This is how many solutions avoid writing the search loop at all.

**Memory.** The search needs only π of the pattern, O(m), and reads the text as a stream. A text of 10⁹ letters arriving over a network can be searched without storing it.
`,
        },
      ],
    },
  ],
}

export const bordersPeriods: Page = {
  id: 'borders-periods',
  title: 'Borders and periods',
  summary: 'Every border of a string, its smallest repeating unit, and the classic tricks built on π.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: '"abcabcab" is built by repeating a short piece. Which piece, and how short can it be? You do not need to try every length. One look at π answers it, because every border hides a repeat.',
    },
    {
      t: 'why',
      problem: 'A long message is a short piece repeated: "abcabcabc…". Store the piece once, with a count. Which piece?',
      first: 'Try the lengths 1, 2, 3 and so on, and check whether repeating that many letters builds the whole string.',
      hurts: 'Each length needs a walk over the string. For a million letters and hundreds of possible lengths, that is hundreds of full passes.',
      idea: 'Slide a copy of the string along itself. Where the two agree again, the string repeats. **That agreement is a border, and π already knows it.**',
    },
    {
      t: 'terms',
      items: [
        { term: 'Period', md: 'A number p such that every letter equals the one p places later.' },
        { term: 'Border', md: 'A shorter piece that is both the start and the end of the string.' },
        { term: 'Power', md: 'A string that is one block repeated a whole number of times: "abab" is "ab" twice.' },
      ],
    },
    { t: 'viz', algo: 'sal-wallpaper', caption: 'Push the copy until it fits again. How far you pushed is the length of the pattern.' },
    {
      t: 'think',
      items: [
        { ask: 'What does it mean that something repeats?', md: 'Moved by one pattern, it looks the same again. So I can test it by **moving a copy**.' },
        { ask: 'What do I see when the copy fits?', md: 'The part that overlaps is an end of the string, and also a beginning of it.' },
        { ask: 'Have I seen that before?', md: 'Yes. An end that is also a beginning is a **border**, and KMP\'s table has the longest one already.' },
        { ask: 'Longest border: what does that say about the move?', md: 'A large overlap means a small move. The longest border gives the shortest pattern.' },
        { ask: 'So what is the method?', md: 'Shortest pattern = length − longest border. If it divides the length, the string is that piece, written several times.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sal-borders',
      caption: 'Walking π from the end lists every border, longest first. Each border b gives the period n − b.',
      ask: [{ at: 'next', q: 'sal-q-border-chain' }],
    },
    {
      t: 'md',
      md: `
**A border of length b means the string repeats with period n − b.** Slide the string right by n − b letters: the prefix of length b lands exactly on the suffix of length b, and they are equal.

So the smallest period is n − π[n − 1]. For "abcabcab": π[7] = 5, so the period is 3 ("abc").

If that period divides n, the string is an exact power: "abababab" is "ab" four times. If not, its highest power is 1.
`,
    },
    {
      t: 'idea',
      md: '**Smallest period = n − π[n − 1].** Walk π[b − 1] from there to list every border.',
      points: ['A border of a border is a border', 'Each border b gives period n − b', 'Period divides n: the string is a power'],
    },
    {
      t: 'steps',
      title: 'By hand: "abacabaabacaba", 14 letters',
      items: [
        { title: 'Longest border', md: 'π of the last letter is 7: "abacaba" is both the start and the end.' },
        { title: 'First period', md: 'Slide by 14 − 7 = 7, and the string agrees with itself.' },
        { title: 'Does 7 divide 14?', md: 'Yes. So the string is "abacaba" written twice.' },
        { title: 'The next border', md: 'Look inside the border: π gives 3, "aba". Its period is 14 − 3 = 11.' },
        { title: 'And the last one', md: 'π gives 1, "a", with period 13. Then 0, and we stop. The borders are 7, 3 and 1.' },
      ],
    },
    {
      t: 'code',
      title: 'All borders and the smallest period',
      code: {
        cpp: `// Uses prefixFunction from the KMP lesson.
vector<int> allBorders(const string& s) {
    vector<int> pi = prefixFunction(s), out;
    for (int b = pi[s.size() - 1]; b > 0; b = pi[b - 1]) out.push_back(b);
    return out;                        // longest first
}

int highestPower(const string& s) {
    int n = s.size(), p = n - prefixFunction(s)[n - 1];  // smallest period
    return n % p == 0 ? n / p : 1;
}`,
        java: `// Uses prefixFunction from the KMP lesson.
static List<Integer> allBorders(String s) {
    int[] pi = prefixFunction(s);
    List<Integer> out = new ArrayList<>();
    for (int b = pi[s.length() - 1]; b > 0; b = pi[b - 1]) out.add(b);
    return out;                        // longest first
}

static int highestPower(String s) {
    int n = s.length(), p = n - prefixFunction(s)[n - 1];  // smallest period
    return n % p == 0 ? n / p : 1;
}`,
        python: `# Uses prefix_function from the KMP lesson.
def all_borders(s):
    pi, out = prefix_function(s), []
    b = pi[-1]
    while b > 0:
        out.append(b)
        b = pi[b - 1]
    return out                         # longest first

def highest_power(s):
    n = len(s)
    p = n - prefix_function(s)[-1]     # smallest period
    return n // p if n % p == 0 else 1`,
        js: `// Uses prefixFunction from the KMP lesson.
function allBorders(s) {
  const pi = prefixFunction(s), out = [];
  for (let b = pi[s.length - 1]; b > 0; b = pi[b - 1]) out.push(b);
  return out;                        // longest first
}

function highestPower(s) {
  const n = s.length, p = n - prefixFunction(s)[n - 1];  // smallest period
  return n % p === 0 ? n / p : 1;
}`,
        c: `/* Uses prefix_function from the KMP lesson; pi has room for n values. */
int all_borders(const char *s, int n, int *pi, int *out) {
    prefix_function(s, n, pi);
    int k = 0;
    for (int b = pi[n - 1]; b > 0; b = pi[b - 1]) out[k++] = b;
    return k;                          /* longest first */
}

int highest_power(const char *s, int n, int *pi) {
    prefix_function(s, n, pi);
    int p = n - pi[n - 1];             /* smallest period */
    return n % p == 0 ? n / p : 1;
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Compression', md: 'A repeated block is stored once, together with how often it comes.' },
        { place: 'Music and signals', md: 'The period of a beat is the smallest shift after which it matches itself.' },
        { place: 'Genetics', md: 'Some stretches of DNA are one short unit repeated many times, and the number of repeats differs between people.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A lamp that blinks',
          ask: 'On and off, one sign per second: 1101101101. After how many seconds does it repeat, and what comes next?',
          work: [
            'The longest border of 1101101101 has 7 signs: 1101101.',
            '10 − 7 = 3. The pattern is 110.',
            'The last pattern has only just begun, with 1. The next sign is the second one of 110.',
          ],
          answer: 'every 3 seconds; next comes 1',
        },
        {
          title: 'Written several times?',
          ask: 'Is "ababa" a piece written several times? And "ababab"?',
          work: [
            '"ababa": longest border "aba", so the pattern has 5 − 3 = 2 letters. 2 does not divide 5.',
            '"ababab": longest border "abab", 6 − 4 = 2, and 2 divides 6.',
          ],
          answer: '"ababa" is not, "ababab" is "ab" three times',
        },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['sal-q-period-def', 'sal-q-periods-all', 'sal-q-power', 'sal-q-border-period-match', 'sal-q-shortest-pal'] },
    {
      t: 'deeper',
      title: 'Proofs and two classic tricks',
      blocks: [
        {
          t: 'md',
          md: `
**Border ⇔ period.** p is a period when s[i] = s[i + p] for every valid i. That says exactly that s[0..n−p−1] = s[p..n−1]: the prefix of length n − p equals the suffix of length n − p, a border. So borders and periods pair up, b ↔ n − b, and the longest border gives the smallest period.

**Why the chain lists all borders.** A shorter border of s is a prefix and a suffix of the longest border too, so it is a border of that border. Repeating, π[b − 1] walks through every border, longest to shortest, with nothing skipped.

**Why "divides n" decides powers.** If p divides n, the n/p blocks of length p are all equal (each matches the next). If the smallest period does not divide n, no period that divides n can exist below n (by the Fine–Wilf theorem it would force a smaller period), so the highest power is 1.
`,
        },
        {
          t: 'md',
          md: `
**Shortest palindrome by adding in front.** Find the longest prefix of s that is a palindrome; the rest, reversed, goes in front. That prefix is a border of s + "#" + reverse(s), so it is π of that string’s last letter. The separator stops a border from crossing the middle.

**How often each prefix occurs.** Every position i ends an occurrence of its longest border and, through the chain, of every shorter border. Count ans[π[i]]++ for every i, then push counts down: for i from n down to 1, ans[π[i − 1]] += ans[i]. Add 1 for each prefix itself. O(n) in total.
`,
        },
      ],
    },
  ],
}

export const zFunction: Page = {
  id: 'z-function',
  title: 'The Z-function',
  summary: 'For each position, how much of the string’s start begins there, all in one pass with the Z-box.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: 'In "aabxaab", position 4 starts with "aab" again: 3 letters of the string’s start reappear there. Call that number z[4]. Can we find z for every position without comparing from scratch each time?',
    },
    {
      t: 'why',
      problem: 'For every position of a long string, you want to know: how many letters from here agree with the **start** of the string?',
      first: 'At each position, compare with the start, letter by letter, until they differ.',
      hurts: 'On "aaaa…a" every position agrees all the way to the end. A million letters then cost about 5 × 10¹¹ comparisons.',
      idea: 'Suppose a long stretch was just found to be a **copy of the start**. For places inside it, the answers were already worked out at the start. Look there first.',
    },
    {
      t: 'terms',
      items: [
        { term: 'z[i]', md: 'How many letters, starting at i, agree with the beginning of the string.' },
        { term: 'Z-box', md: 'The matching stretch that reaches furthest right so far.' },
        { term: 'Mirror place', md: 'For i inside the box, the same place counted from the start of the string: i − l.' },
      ],
    },
    { t: 'viz', algo: 'sal-tune', caption: 'From note 6 on there is a long repeat. Notes 7 to 9 lie inside it. How many comparisons do they need?' },
    {
      t: 'think',
      items: [
        { ask: 'What does the simple way do twice?', md: 'It finds a long piece that is equal to the start. Then, for each place inside this piece, it compares again.' },
        { ask: 'What do I know about places inside the piece?', md: 'The piece is a copy. Place 7 in the tune looks like place 2 at the start, and for place 2 I know the answer.' },
        { ask: 'May I always copy the answer?', md: 'Only as far as the copy goes. If the old answer reaches its edge, I have to look at what comes after it.' },
        { ask: 'How do I keep the work small?', md: 'Compare only to the right of the edge. The edge moves only to the right, so each letter is matched once.' },
        { ask: 'So what is the method?', md: 'Remember the copy that reaches furthest, take the old answer inside it, and compare on only at its edge. That is the **Z-function**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sal-z',
      caption: 'The Z-box [l, r) is the match that reaches furthest right. Inside it, values are copied from the start instead of compared.',
      ask: [{ at: 'copy', q: 'sal-q-z-inside' }],
    },
    {
      t: 'md',
      md: `
Keep the **Z-box** [l, r): the match found so far that reaches furthest right. Inside it the string repeats its own start, s[l..r) = s[0..r − l).

So for i inside the box, position i looks like position i − l. Start z[i] at min(z[i − l], r − i), then compare only past r. If the match passes r, it becomes the new box. r only moves right, so the whole pass is O(n).
`,
    },
    {
      t: 'idea',
      md: '**Inside the Z-box, copy from the start; outside it, compare.**',
      points: ['z[i] = longest common prefix of s and s[i..]', 'Start from min(z[i − l], r − i)', 'Search: z of P + "$" + T equals |P| at a match'],
    },
    {
      t: 'steps',
      title: 'By hand: "aabxaabxcaab"',
      items: [
        { title: 'Position 1', md: '"a" agrees and then a differs from b, so z[1] = 1. Positions 2 and 3 start with b and x: 0.' },
        { title: 'Position 4', md: '"aabx" agrees and then c differs from a, so z[4] = 4. The box covers positions 4 to 7.' },
        { title: 'Position 5 is inside the box', md: 'It is the copy of position 1, where the answer was 1. Start from 1. The next letter differs, so z[5] = 1.' },
        { title: 'Positions 6 and 7', md: 'Copies of 2 and 3, so 0.' },
        { title: 'Position 9', md: 'Outside the box, so compare: "aab" gives z[9] = 3.' },
      ],
    },
    {
      t: 'code',
      title: 'Z-function',
      code: {
        cpp: `vector<int> zFunction(const string& s) {
    int n = s.size(), l = 0, r = 0;
    vector<int> z(n, 0);
    if (n) z[0] = n;
    for (int i = 1; i < n; i++) {
        if (i < r) z[i] = min(z[i - l], r - i);      // copy from the box
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }   // a new box
    }
    return z;
}`,
        java: `static int[] zFunction(String s) {
    int n = s.length(), l = 0, r = 0;
    int[] z = new int[n];
    if (n > 0) z[0] = n;
    for (int i = 1; i < n; i++) {
        if (i < r) z[i] = Math.min(z[i - l], r - i);  // copy from the box
        while (i + z[i] < n && s.charAt(z[i]) == s.charAt(i + z[i])) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }    // a new box
    }
    return z;
}`,
        python: `def z_function(s):
    n = len(s)
    z, l, r = [0] * n, 0, 0
    if n:
        z[0] = n
    for i in range(1, n):
        if i < r:
            z[i] = min(z[i - l], r - i)      # copy from the box
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] > r:
            l, r = i, i + z[i]               # a new box
    return z`,
        js: `function zFunction(s) {
  const n = s.length, z = new Array(n).fill(0);
  let l = 0, r = 0;
  if (n) z[0] = n;
  for (let i = 1; i < n; i++) {
    if (i < r) z[i] = Math.min(z[i - l], r - i);   // copy from the box
    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;
    if (i + z[i] > r) { l = i; r = i + z[i]; }     // a new box
  }
  return z;
}`,
        c: `void z_function(const char *s, int n, int *z) {
    int l = 0, r = 0;
    if (n) z[0] = n;
    for (int i = 1; i < n; i++) {
        z[i] = 0;
        if (i < r) z[i] = z[i - l] < r - i ? z[i - l] : r - i;  /* copy from the box */
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }               /* a new box */
    }
}`,
      },
    },
    {
      t: 'md',
      md: 'To search, compute z of P + "$" + T, where "$" appears in neither string. Every position with z equal to |P| is a match. The "$" stops any match from running past the pattern.',
    },
    {
      t: 'world',
      items: [
        { place: 'Search', md: 'Join the pattern, a separator and the text. Wherever z equals the pattern\'s length, there is a match.' },
        { place: 'Finding the repeat', md: 'If z[p] reaches the end of the string, then the string repeats every p letters.' },
        { place: 'Autocomplete checks', md: '"How much of the typed text does this line begin with?" is one z value.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Finding a word with it',
          ask: 'Look for "ab" in "cabab". You write "ab#cabab" and work out z. Where are the matches?',
          work: [
            'The word has 2 letters, so look for z = 2.',
            'z of ab#cabab is –, 0, 0, 0, 2, 0, 2, 0.',
            'Places 4 and 6 stand for letters 1 and 3 of the text, because 3 signs come first.',
          ],
          answer: 'at positions 1 and 3 of "cabab" (counting from 0)',
        },
        {
          title: 'Does it start again?',
          ask: 'The text is "banabanana". How many letters from position 4 on agree with the beginning?',
          work: [
            'From position 4: b a n a n a.',
            'The beginning: b a n a b a.',
            'b, a, n, a agree, then n and b differ.',
          ],
          answer: 'z[4] = 4',
        },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['sal-q-z-def', 'sal-q-z-search', 'sal-q-z-vs-pi', 'sal-q-z-cost', 'sal-q-z-fill'] },
    {
      t: 'deeper',
      title: 'Why the copy is safe, and why the pass is linear',
      blocks: [
        {
          t: 'md',
          md: `
**The copy.** s[l..r) = s[0..r − l), so for i in the box, s[i..r) = s[i − l..r − l). The common prefix of s and s[i..] therefore agrees with that of s and s[i − l..] as long as both stay inside the box: z[i] ≥ min(z[i − l], r − i). If z[i − l] < r − i, the mismatch that stopped z[i − l] is inside the box too, so z[i] = z[i − l] exactly. Only when the copy reaches r is anything unknown.

**The cost.** Each successful comparison in the while loop looks at s[i + z[i]] with i + z[i] ≥ r, and afterwards r moves past it. r only grows, up to n, so there are at most n successful comparisons overall, plus at most one failed one per i: O(n).
`,
        },
        {
          t: 'md',
          md: `
**Z or π?** They carry the same information and each can be turned into the other in O(n). Use z when the question is about prefixes starting at a position (the longest prefix that also appears at i, string compression, "is s[i..] a prefix?"), and π when it is about borders and periods.

**A classic.** The longest piece that is a prefix, a suffix and also appears in the middle: a suffix of length L is a prefix when z[n − L] = L. Take the largest such L for which some z[i] ≥ L with 0 < i < n − L: then the piece also appears strictly inside.
`,
        },
      ],
    },
  ],
}
