import type { Page } from '../../../types'

/* Strings, lesson format 2, lessons 5–7, the cheatsheet and the chapter test. */

/* ───────────────────────── 5. Parsing and tokens ───────────────────────── */

export const parsing: Page = {
  id: 'parsing',
  title: 'Parsing and tokens',
  summary: 'Split text into words, read numbers out of it, and add numbers too long for any integer type.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'A form gives you `  -42 rupees`. A file gives you `go  to   it` with uneven spaces. Before you can use text, you must cut it into words and numbers. One careful left-to-right scan does it.',
    },
    {
      t: 'why',
      problem: 'A user types `  -42 rupees` into a form. Your program needs the number −42 to calculate with.',
      first: 'Cut the text at each space, and hope that every user types neatly.',
      hurts: 'Two spaces give an empty piece, a sign is mistaken for a word, and letters after the number make the program crash.',
      idea: 'Read **one character at a time** and remember what you are in the middle of. Each character starts something, continues it, or ends it.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Parse', md: 'Turn raw text into values with a meaning.' },
        { term: 'Token', md: 'One meaningful piece: a word, a number, a sign.' },
        { term: 'State', md: 'What you remember between characters, such as "I am inside a word".' },
        { term: 'value × 10 + digit', md: 'Moves the old digits one place to the left and puts the new one at the end.' },
      ],
    },
    { t: 'viz', algo: 'str-form-field', caption: 'Type your own text with a number in it.' },
    {
      t: 'think',
      items: [
        { ask: 'How do I read "250" myself?', md: 'I see 2, then 25, then 250. With each new digit the old ones move one place to the left.' },
        { ask: 'How do I say that in arithmetic?', md: 'value × 10 + digit. From 25 and 0 comes 250.' },
        { ask: 'When does the number begin and end?', md: 'It begins at the first digit, and ends at the first character that is none. So I must know if I am **inside** or not.' },
        { ask: 'What could come that I did not expect?', md: 'Spaces, a sign, nothing at all, a number that is too large. Write down each case before the code.' },
        { ask: 'Is there a pattern in this?', md: 'One character, one state, one decision. This small machine can read numbers, words, dates and programs.' },
      ],
    },
    {
      t: 'viz',
      algo: 'str-tokenize',
      caption: 'One flag, inWord, tells a new word from the middle of one.',
      ask: [{ at: 'begin', nth: 2, q: 'str-q-ask-words' }],
    },
    {
      t: 'md',
      md: 'A **token** is a meaningful piece: a word, a number, a symbol. Scan once and decide at each character: does it start a token, continue one, or end one? A word starts where a letter follows a space or the start. A number is read as `value = value × 10 + digit`, from the first digit to the first non-digit.',
    },
    {
      t: 'idea',
      md: '**Parse in one scan: each character starts, continues or ends a token.**',
      points: ['Words: start where a non-space follows a space', 'Numbers: value × 10 + digit, stop at a non-digit', 'Too long for an int? Add digit by digit with a carry'],
    },
    {
      t: 'steps',
      title: 'By hand: read "  -42 rupees"',
      items: [
        { title: 'Skip the spaces', md: 'Two spaces: nothing has started yet.' },
        { title: 'The sign', md: '`-` means the result will be negative.' },
        { title: 'The digit 4', md: 'value = 0 × 10 + 4 = 4.' },
        { title: 'The digit 2', md: 'value = 4 × 10 + 2 = 42.' },
        { title: 'The next space', md: 'It is no digit, so the number ends. Put the sign on: −42. The rest is not read.' },
      ],
    },
    {
      t: 'viz',
      algo: 'str-atoi',
      caption: 'Sign, then digits until the first character that is not one.',
    },
    {
      t: 'code',
      title: 'Count words and read an integer',
      code: {
        cpp: `int countWords(const string &s) {
    int words = 0; bool in = false;
    for (char c : s) {
        if (c == ' ') in = false;
        else if (!in) { words++; in = true; }
    }
    return words;
}
long long readInt(const string &s) {
    size_t i = 0; long long sign = 1, v = 0;
    while (i < s.size() && s[i] == ' ') i++;
    if (i < s.size() && (s[i] == '+' || s[i] == '-')) sign = s[i++] == '-' ? -1 : 1;
    while (i < s.size() && isdigit((unsigned char) s[i]))
        v = min(v * 10 + (s[i++] - '0'), 1LL << 31);
    return max(-(1LL << 31), min((1LL << 31) - 1, sign * v));
}`,
        java: `static int countWords(String s) {
    int words = 0; boolean in = false;
    for (char c : s.toCharArray()) {
        if (c == ' ') in = false;
        else if (!in) { words++; in = true; }
    }
    return words;
}
static long readInt(String s) {
    int i = 0, n = s.length(); long sign = 1, v = 0;
    while (i < n && s.charAt(i) == ' ') i++;
    if (i < n && (s.charAt(i) == '+' || s.charAt(i) == '-')) sign = s.charAt(i++) == '-' ? -1 : 1;
    while (i < n && Character.isDigit(s.charAt(i)))
        v = Math.min(v * 10 + (s.charAt(i++) - '0'), 1L << 31);
    return Math.max(Integer.MIN_VALUE, Math.min(Integer.MAX_VALUE, sign * v));
}`,
        python: `def count_words(s):
    words, inside = 0, False
    for c in s:
        if c == ' ':
            inside = False
        elif not inside:
            words, inside = words + 1, True
    return words            # same as len(s.split())

def read_int(s):
    i, sign, v = 0, 1, 0
    while i < len(s) and s[i] == ' ':
        i += 1
    if i < len(s) and s[i] in '+-':
        sign = -1 if s[i] == '-' else 1
        i += 1
    while i < len(s) and s[i].isdigit():
        v = min(v * 10 + int(s[i]), 2**31)
        i += 1
    return max(-2**31, min(2**31 - 1, sign * v))`,
        js: `function countWords(s) {
  let words = 0, inside = false;
  for (const c of s) {
    if (c === ' ') inside = false;
    else if (!inside) { words++; inside = true; }
  }
  return words;
}
function readInt(s) {
  let i = 0, sign = 1, v = 0;
  while (s[i] === ' ') i++;
  if (s[i] === '+' || s[i] === '-') sign = s[i++] === '-' ? -1 : 1;
  while (s[i] >= '0' && s[i] <= '9') v = Math.min(v * 10 + (s.charCodeAt(i++) - 48), 2 ** 31);
  return Math.max(-(2 ** 31), Math.min(2 ** 31 - 1, sign * v));
}`,
        c: `int count_words(const char *s) {
    int words = 0, in = 0;
    for (int i = 0; s[i]; i++) {
        if (s[i] == ' ') in = 0;
        else if (!in) { words++; in = 1; }
    }
    return words;
}
long long read_int(const char *s) {
    int i = 0; long long sign = 1, v = 0, cap = 1LL << 31;
    while (s[i] == ' ') i++;
    if (s[i] == '+' || s[i] == '-') sign = s[i++] == '-' ? -1 : 1;
    while (isdigit((unsigned char) s[i])) {
        v = v * 10 + (s[i++] - '0');
        if (v > cap) v = cap;
    }
    v *= sign;
    return v > cap - 1 ? cap - 1 : v < -cap ? -cap : v;
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'By hand',
          ask: 'Read "3047" with value × 10 + digit.',
          work: ['3, then 30.', '30 · 10 + 4 = 304, then 3040 + 7.'],
          answer: '3047; the 0 counts too',
        },
        {
          title: 'Count the words',
          ask: 'How many words has "  to  be   or" if several spaces may stand together?',
          work: ['Count the places where a word **begins**: a letter with a space or nothing before it.', 't, b and o.'],
          answer: '3',
        },
        {
          title: 'A time',
          ask: 'Turn "07:45" into minutes after midnight.',
          work: ['Read up to the colon: 7. Then 45.', '7 · 60 + 45.'],
          answer: '465',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Compilers', md: 'The first thing a compiler does is cut your code into tokens like this.' },
        { place: 'CSV files and web addresses', md: 'Commas, slashes and question marks tell where one piece ends.' },
        { place: 'Voice and chat assistants', md: '"Remind me at 7:30" has to be cut into words and numbers first.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['str-q-ps-atoi', 'str-q-ps-atoi-none', 'str-q-ps-split', 'str-q-ps-sum', 'str-q-ps-fill-atoi'] },
    {
      t: 'deeper',
      title: 'Reversing the order of words',
      blocks: [
        { t: 'md', md: 'Split on runs of spaces, then write the words from last to first with single spaces. In Java, `split(" ")` returns empty strings between double spaces; use `trim().split("\\\\s+")`. In place on a character array: reverse the whole array, reverse each word back, then squeeze out extra spaces.' },
        { t: 'viz', algo: 'str-reverse-words', caption: 'Find the words, then write them backwards.' },
        { t: 'check', ids: ['str-q-ps-reverse'] },
      ],
    },
    {
      t: 'deeper',
      title: 'Numbers longer than any integer type',
      blocks: [
        { t: 'md', md: 'A 64-bit integer holds about 19 digits. For longer numbers, keep them as strings and add the way you learned in school: from the rightmost digits, write `sum % 10` and carry `sum / 10`. Each column is at most 9 + 9 + 1 = 19, so the carry is 0 or 1. Binary strings work the same with 2 in place of 10. Remember the last carry: 999 + 1 = 1000.' },
        { t: 'viz', algo: 'str-add', caption: 'Column by column, with a carry.' },
        { t: 'check', ids: ['str-q-ps-add'] },
      ],
    },
  ],
}

/* ───────────────────────── 6. Comparing and sorting strings ───────────────────────── */

export const comparing: Page = {
  id: 'comparing',
  title: 'Comparing and sorting strings',
  summary: 'Dictionary order, common prefixes, custom sort orders and why comparing strings costs more than comparing numbers.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'A dictionary puts `car` before `card` and `apple` before `apply`. Your phone sorts contacts the same way. The rule behind it is short, and it is what every `<` on strings does.',
    },
    {
      t: 'why',
      problem: 'A phone holds 2,000 contacts and has to show them in the order everyone expects.',
      first: 'Compare the lengths, or only the first letters.',
      hurts: '"Zoe" is shorter than "Anand" and still comes later. And Asha and Anand share their first letter, so one letter does not settle it.',
      idea: 'Do what you do with a dictionary. Go letter by letter, and let the **first place where they differ** decide. If one word ends before that, it comes first.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Lexicographic order', md: 'Dictionary order, decided by the first difference.' },
        { term: 'Prefix', md: 'The beginning of a word: `car` is a prefix of `card`.' },
        { term: 'Comparator', md: 'A small function that tells a sort which of two items comes first.' },
      ],
    },
    { t: 'viz', algo: 'str-name-list', caption: 'Try "Ash" and "Asha": what happens when one name ends?' },
    {
      t: 'think',
      items: [
        { ask: 'How do I find a word in a dictionary?', md: 'I look at the first letter. If it agrees, at the second. I never look at the length.' },
        { ask: 'So which place decides?', md: 'The **first** one where the two words differ. Everything after it plays no part.' },
        { ask: 'What if one word ends before they differ?', md: '"car" and "card": the shorter one is a beginning of the longer, and comes first.' },
        { ask: 'How do I sort by another rule?', md: 'Write a function that takes two items and says which comes first. The sort does the rest. This is a **comparator**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'str-compare',
      caption: 'Walk both words; the first difference decides.',
      ask: [{ at: 'same', nth: 2, q: 'str-q-ask-compare' }],
    },
    {
      t: 'md',
      md: '**Lexicographic order** compares position by position. At the first position where the words differ, the smaller character code wins. If one word runs out while everything matched, the shorter one comes first. Length alone decides nothing: `z` comes after `aaaa`. Because codes decide, every capital comes before every lowercase letter.',
    },
    {
      t: 'idea',
      md: '**The first difference decides; a prefix comes first. One comparison can read the whole string.**',
      points: ['Compare in O(min(n, m))', 'Sorting n strings: O(L · n log n)', 'Custom order? Give the sort a comparator or a key'],
    },
    {
      t: 'steps',
      title: 'By hand: apple and apply, car and card',
      items: [
        { title: 'a, p, p, l', md: 'The first four letters agree. Nothing is decided yet.' },
        { title: 'e against y', md: 'e has the smaller code, so `apple` comes first.' },
        { title: 'Now car and card', md: 'c, a and r agree, and then `car` has ended.' },
        { title: 'The shorter one wins the tie', md: '`car` is a prefix of `card`, so it comes first.' },
      ],
    },
    {
      t: 'viz',
      algo: 'str-lcp',
      caption: 'Longest common prefix: keep cutting the first word down.',
    },
    {
      t: 'code',
      title: 'Comparing, and sorting by a custom key',
      code: {
        cpp: `int cmp = a.compare(b);           // <0, 0 or >0
bool less = a < b;               // dictionary order
// by length, then alphabet
sort(w.begin(), w.end(), [](const string &x, const string &y) {
    return x.size() != y.size() ? x.size() < y.size() : x < y;
});`,
        java: `int cmp = a.compareTo(b);         // <0, 0 or >0
int cmpI = a.compareToIgnoreCase(b);
// by length, then alphabet
Arrays.sort(w, (x, y) -> x.length() != y.length()
        ? Integer.compare(x.length(), y.length()) : x.compareTo(y));`,
        python: `less = a < b                     # dictionary order
words.sort()                     # alphabetical
words.sort(key=str.lower)        # ignoring case
words.sort(key=lambda w: (len(w), w))   # by length, then alphabet`,
        js: `const less = a < b;              // by UTF-16 code
words.sort();                    // alphabetical by code
words.sort((x, y) => x.localeCompare(y));   // human order
words.sort((x, y) => x.length - y.length || (x < y ? -1 : x > y ? 1 : 0));`,
        c: `int cmp = strcmp(a, b);          /* <0, 0 or >0 */
static int by_len(const void *x, const void *y) {
    const char *a = x, *b = y;
    size_t la = strlen(a), lb = strlen(b);
    return la != lb ? (la < lb ? -1 : 1) : strcmp(a, b);
}
qsort(w, n, sizeof w[0], by_len);`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Order them',
          ask: 'Put into dictionary order: bat, ball, bar, ba.',
          work: ['ba is the beginning of all others: first.', 'Third letters: l, r, t.'],
          answer: 'ba, ball, bar, bat',
        },
        {
          title: 'Numbers as text',
          ask: 'Sort "9", "10", "2" as strings. What comes out?',
          work: ['First characters: 9, 1, 2.', '1 comes before 2, and 2 before 9.'],
          answer: '"10", "2", "9"; turn them into numbers first',
        },
        {
          title: 'The largest number',
          ask: 'Put 9, 34 and 3 together to make the largest number.',
          work: ['Compare the joined pairs: 34|3 = 343 against 3|34 = 334.', 'So 34 goes before 3. And 9 goes first.'],
          answer: '9343',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Contacts, file lists, dictionaries', md: 'All of them sort by this rule.' },
        { place: 'A surprise in file names', md: '`file10` comes before `file2`, because `1` is less than `2` at the first difference.' },
        { place: 'Dates as text', md: 'Written as 2026-12-24, dates sort correctly as plain strings. Written day first, they do not.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['str-q-cmp-prefix', 'str-q-cmp-len', 'str-q-cmp-case', 'str-q-cmp-lcp', 'str-q-cmp-sort-cost'] },
    {
      t: 'deeper',
      title: 'A custom order: the largest number from pieces',
      blocks: [
        { t: 'md', md: 'Arrange `3 30 34 5 9` to read the largest number. Sorting numerically puts 34 before 9; sorting as plain strings puts 30 before 3. The right rule compares the two possible joins: put a first when `a + b > b + a` (330 > 303, so 3 before 30). This rule is a consistent order, so any sort with it as the comparator gives `9534330`.' },
        { t: 'check', ids: ['str-q-cmp-largest'] },
      ],
    },
    {
      t: 'deeper',
      title: 'Version numbers: compare parts as numbers',
      blocks: [
        { t: 'md', md: '`1.10` is newer than `1.9`, but as strings `1.10` < `1.9`. Split at the dots and compare the parts as integers, left to right; a missing part counts as 0, so `1` equals `1.0.0`. Reading each part with `value × 10 + digit` also makes `01` equal `1`.' },
        { t: 'check', ids: ['str-q-cmp-version'] },
      ],
    },
  ],
}

/* ───────────────────────── 7. Classic string problems ───────────────────────── */

export const classic: Page = {
  id: 'classic',
  title: 'Classic string problems',
  summary: 'Run-length encoding, finding a word, rotations, isomorphic strings and Roman numerals: the interview favourites, each with its one trick.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: 'A fax page is mostly white: a line may be 1,700 white dots, 20 black ones, then white again. Sending "white, white, white…" a thousand times is silly. **How would you say it on the phone?**',
    },
    {
      t: 'why',
      problem: 'Text and pictures often repeat themselves. Storing `aaaaaaaaaaaa` letter by letter wastes room and time.',
      first: 'Go through the text, and for each letter count how long its repeat is, starting afresh each time.',
      hurts: 'In a run of 1,000 letters you would count 1,000, then 999, then 998. That is about five lakh looks for a single run.',
      idea: 'When you know where a run ends, **jump there**. The second pointer never walks back, so each letter is looked at once.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Run', md: 'Equal letters standing next to each other.' },
        { term: 'Run-length encoding', md: 'Write each run as its letter and its length.' },
        { term: 'Pattern', md: 'The short text you look for inside a long one.' },
      ],
    },
    { t: 'viz', algo: 'str-fax', caption: 'Try WBWBWBWB: now it does not pay.' },
    {
      t: 'think',
      items: [
        { ask: 'What repeats in this text?', md: 'Equal letters stand in groups. A group is told completely by its letter and its length.' },
        { ask: 'How do I find where a group ends?', md: 'Stand at its start, and send a second finger on until the letter changes.' },
        { ask: 'Where do I go on after that?', md: 'At the place where the second finger stopped. Starting at i + 1 would count the same group again.' },
        { ask: 'The second finger is a loop inside a loop. Is this n²?', md: 'No. It never goes back, so all its steps together are at most n. Count the **walk**, not the loops.' },
      ],
    },
    {
      t: 'viz',
      algo: 'str-rle',
      caption: 'Runs: a second pointer races ahead while the letter stays the same.',
      ask: [{ at: 'grow', nth: 2, q: 'str-q-ask-rle' }],
    },
    {
      t: 'md',
      md: '**Run-length encoding** writes each run of equal letters as letter + length: `aaabcc` → `a3b1c2`. From the start of a run, move `j` while `s[j] == s[i]`; the run is `j − i` long, and the next run starts at `j`. Two loops, but `j` never moves back, so it is O(n).',
    },
    {
      t: 'idea',
      md: '**Most classic string problems are one scan plus one trick.**',
      points: ['Runs: a second pointer that only moves forward', 'Rotation: search inside a + a', 'Renaming: two maps, one each way'],
    },
    {
      t: 'steps',
      title: 'By hand: aaabcc',
      items: [
        { title: 'Start at the first a', md: '`i = 0`. Move j while the letter is still a. It stops at 3.' },
        { title: 'Write the run', md: '3 − 0 = 3, so write `a3`. Jump: `i = 3`.' },
        { title: 'The run of b', md: 'j stops at 4. Write `b1`, and `i = 4`.' },
        { title: 'The run of c', md: 'j reaches the end, 6. Write `c2`. The result is `a3b1c2`.' },
        { title: 'Did it get shorter?', md: 'Here not: 6 letters stay 6. It pays off for long runs, and makes `abc` longer.' },
      ],
    },
    {
      t: 'viz',
      algo: 'str-find',
      caption: 'Finding a word: line the pattern up at each start and compare.',
    },
    {
      t: 'code',
      title: 'Run-length encoding and the simple search',
      code: {
        cpp: `string rle(const string &s) {
    string out;
    for (size_t i = 0, j; i < s.size(); i = j) {
        for (j = i; j < s.size() && s[j] == s[i]; j++) {}
        out += s[i] + to_string(j - i);
    }
    return out;
}
int find(const string &t, const string &p) {
    int n = t.size(), m = p.size();
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && t[i + j] == p[j]) j++;
        if (j == m) return i;
    }
    return -1;
}`,
        java: `static String rle(String s) {
    StringBuilder out = new StringBuilder();
    for (int i = 0, j; i < s.length(); i = j) {
        for (j = i; j < s.length() && s.charAt(j) == s.charAt(i); j++) {}
        out.append(s.charAt(i)).append(j - i);
    }
    return out.toString();
}
static int find(String t, String p) {
    int n = t.length(), m = p.length();
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && t.charAt(i + j) == p.charAt(j)) j++;
        if (j == m) return i;
    }
    return -1;
}`,
        python: `def rle(s):
    out, i = [], 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out.append(s[i] + str(j - i))
        i = j
    return ''.join(out)

def find(t, p):
    n, m = len(t), len(p)
    for i in range(n - m + 1):
        j = 0
        while j < m and t[i + j] == p[j]:
            j += 1
        if j == m:
            return i
    return -1          # same as t.find(p)`,
        js: `function rle(s) {
  const out = [];
  for (let i = 0, j; i < s.length; i = j) {
    for (j = i; j < s.length && s[j] === s[i]; j++) {}
    out.push(s[i] + (j - i));
  }
  return out.join('');
}
function find(t, p) {
  const n = t.length, m = p.length;
  for (let i = 0; i + m <= n; i++) {
    let j = 0;
    while (j < m && t[i + j] === p[j]) j++;
    if (j === m) return i;
  }
  return -1;
}`,
        c: `void rle(const char *s) {
    for (int i = 0, j; s[i]; i = j) {
        for (j = i; s[j] && s[j] == s[i]; j++) {}
        printf("%c%d", s[i], j - i);
    }
    putchar('\\n');
}
int find(const char *t, const char *p) {
    int n = (int) strlen(t), m = (int) strlen(p);
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && t[i + j] == p[j]) j++;
        if (j == m) return i;
    }
    return -1;
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Unpack it',
          ask: 'What is `a2b1c3` when unpacked?',
          work: ['Two a, one b, three c.'],
          answer: 'aabccc',
        },
        {
          title: 'The longest run',
          ask: 'What is the longest run in "aabbbbccd"?',
          work: ['Runs: a2, b4, c2, d1.'],
          answer: 'bbbb, with 4',
        },
        {
          title: 'Find a word',
          ask: 'Where does "ana" begin in "banana"?',
          work: ['Start 0: b is wrong. Start 1: ana fits.', 'Start 2: n is wrong. Start 3: ana fits again.'],
          answer: 'at 1 and 3; matches may overlap',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Fax machines and simple images', md: 'They store "how many of the same colour" and not each dot.' },
        { place: 'Find in page', md: 'Lining the pattern up at every place is the simplest text search.' },
        { place: 'File compression', md: 'Formats such as PNG and ZIP use stronger relatives of the same idea.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['str-q-cl-rotation', 'str-q-cl-iso', 'str-q-cl-roman', 'str-q-cl-find', 'str-q-cl-find-worst'] },
    {
      t: 'deeper',
      title: 'Is b a rotation of a?',
      blocks: [
        { t: 'md', md: 'Rotating `waterbottle` by 3 gives `erbottlewat`. Write a twice, `waterbottlewaterbottle`: every rotation is a block of n letters inside it, starting at its shift. So check the lengths match and search for b in `a + a`.' },
        { t: 'viz', algo: 'str-rotation', caption: 'Each block of length n in a + a is one rotation.' },
      ],
    },
    {
      t: 'deeper',
      title: 'Isomorphic strings: two maps',
      blocks: [
        { t: 'md', md: '`egg` and `add` are isomorphic: rename e → a, g → d. Walk both strings together, keeping f (a-letter → b-letter) and g (b-letter → a-letter). A clash in f means one letter would get two names; a clash in g means two letters would share one name. One map alone misses the second case: `ab` and `cc`.' },
        { t: 'viz', algo: 'str-isomorphic', caption: 'A renaming must be consistent both ways.' },
      ],
    },
    {
      t: 'deeper',
      title: 'Roman numerals',
      blocks: [
        { t: 'md', md: 'To read one, add every symbol, but subtract a symbol that is smaller than the one after it (the I of IV, the C of CM). To write one, use the table M, CM, D, CD, C, XC, L, XL, X, IX, V, IV, I and take the largest that fits, again and again.' },
        { t: 'viz', algo: 'str-roman', caption: 'Compare each symbol with the next.' },
        { t: 'check', ids: ['str-q-cl-to-roman'] },
      ],
    },
  ],
}

/* ───────────────────────── Cheatsheet ───────────────────────── */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet',
  summary: 'Every technique of the chapter on one page, with its cost.',
  minutes: 5,
  blocks: [
    {
      t: 'complexity',
      title: 'Operations on a string of length n',
      rows: [
        { op: 'Read `s[i]`, get the length', time: 'O(1)', space: 'O(1)' },
        { op: 'Compare two strings', time: 'O(min(n, m))', space: 'O(1)', note: 'first difference decides' },
        { op: 'Substring / slice of length k', time: 'O(k)', space: 'O(k)', note: 'it is a copy' },
        { op: '`s = s + c`, n times (immutable)', time: 'O(n²)', space: 'O(n)' },
        { op: 'Builder append / list + join', time: 'O(n)', space: 'O(n)' },
        { op: 'Sort n strings of length ≤ L', time: 'O(L · n log n)', space: 'O(n)' },
      ],
    },
    {
      t: 'complexity',
      title: 'Techniques',
      rows: [
        { op: 'Letter counts: `cnt[c − \'a\']++`', time: 'O(n)', space: 'O(26)' },
        { op: 'Palindrome check, two pointers', time: 'O(n)', space: 'O(1)' },
        { op: 'Longest palindrome, expand centres', time: 'O(n²)', space: 'O(1)' },
        { op: 'Anagram groups by sorted key', time: 'O(n · L log L)', space: 'O(n · L)' },
        { op: 'Simple search for a pattern', time: 'O(n · m)', space: 'O(1)', note: 'KMP: O(n + m)' },
        { op: 'Rotation check, search in a + a', time: 'O(n²) simple', space: 'O(n)', note: 'O(n) with KMP' },
      ],
    },
    {
      t: 'steps',
      title: 'Which tool?',
      items: [
        { title: 'Order does not matter', md: 'Count with 26 counters (or a hash map): anagrams, ransom notes, most frequent letter.' },
        { title: 'Something mirrored', md: 'Two pointers from both ends; for the longest, grow from all 2n − 1 centres.' },
        { title: 'Building output', md: 'A builder, a character array, or pieces joined once. Never `+` in a loop.' },
        { title: 'Reading text', md: 'One scan: each character starts, continues or ends a token. Numbers are value × 10 + digit.' },
        { title: 'Runs of equal letters', md: 'A second pointer that only moves forward.' },
      ],
    },
    { t: 'check', title: 'Mixed review', ids: ['str-q-rv-match', 'str-q-rv-order', 'str-q-rv-quadratic', 'str-q-rv-count-pal', 'str-q-rv-fill-anagram'] },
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
        'str-q-t-code', 'str-q-t-upper', 'str-q-t-title', 'str-q-t-immutable', 'str-q-t-builder',
        'str-q-t-reverse', 'str-q-t-pal-fill', 'str-q-t-even-centre', 'str-q-t-pal-time', 'str-q-t-anagram',
        'str-q-t-groups', 'str-q-t-most', 'str-q-t-atoi-clamp', 'str-q-t-binary', 'str-q-t-words',
        'str-q-t-compare', 'str-q-t-sort-key', 'str-q-t-rle', 'str-q-t-iso', 'str-q-t-find-starts',
      ],
    },
  ],
}
