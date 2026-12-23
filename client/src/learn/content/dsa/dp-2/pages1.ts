import type { Page } from '../../../types'

/* Dynamic programming II, lessons 1–4: two strings (LCS), edit distance, palindromes, interval DP. */

export const lcs: Page = {
  id: 'lcs',
  title: 'Longest common subsequence',
  summary: 'Two strings, one table: each cell compares one prefix of each string, and a match moves diagonally.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: 'A diff tool compares two files and keeps the longest run of lines they share, in order, with gaps allowed. Take ABCBD and BDCB. What is the longest sequence of letters that both contain in the same order?',
    },
    {
      t: 'viz',
      algo: 'dp2-lcs-table',
      caption: 'Row i is the first i letters of A, column j the first j letters of B.',
      ask: [{ at: 'match', nth: 3, q: 'dp2-q-lcs-corner' }],
    },
    {
      t: 'md',
      md: 'Let **L[i][j]** be the LCS length of A[1..i] and B[1..j]. Look at the last letters. If they are **equal**, use both: 1 + L[i − 1][j − 1]. If not, one of them is unused, so drop A\'s (above) or B\'s (left) and keep the larger. An empty prefix gives 0.',
    },
    {
      t: 'viz',
      algo: 'dp2-lcs-walk',
      caption: 'Walking back from the corner rebuilds one longest common subsequence.',
      ask: [{ at: 'take', nth: 1, q: 'dp2-q-lcs-letters' }],
    },
    {
      t: 'md',
      md: 'A **substring** may not skip letters. Then a mismatch breaks the run to 0, and the answer is the **largest** cell anywhere, not the corner.',
    },
    {
      t: 'viz',
      algo: 'dp2-lcsubstring',
      caption: 'Runs only grow along a diagonal; any mismatch resets them.',
      ask: [{ at: 'extend', nth: 4, q: 'dp2-q-substring-best' }],
    },
    {
      t: 'idea',
      md: '**Two sequences → two indices.** The state is "the first i of one, the first j of the other", and the last letters decide: match diagonally, or drop one of them.',
      points: ['Match: 1 + diagonal', 'Mismatch: max(above, left)', 'Answer: corner (subsequence) or largest cell (substring)'],
    },
    {
      t: 'code',
      title: 'LCS length',
      code: {
        cpp: `int lcs(const string& a, const string& b) {
    int n = a.size(), m = b.size();
    vector<vector<int>> L(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            L[i][j] = a[i - 1] == b[j - 1] ? L[i - 1][j - 1] + 1      // match
                                           : max(L[i - 1][j], L[i][j - 1]);  // drop one
    return L[n][m];
}`,
        java: `int lcs(String a, String b) {
    int n = a.length(), m = b.length();
    int[][] L = new int[n + 1][m + 1];
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            L[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? L[i - 1][j - 1] + 1   // match
                    : Math.max(L[i - 1][j], L[i][j - 1]);                       // drop one
    return L[n][m];
}`,
        python: `def lcs(a, b):
    n, m = len(a), len(b)
    L = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                L[i][j] = L[i - 1][j - 1] + 1          # match
            else:
                L[i][j] = max(L[i - 1][j], L[i][j - 1])  # drop one
    return L[n][m]`,
        js: `function lcs(a, b) {
  const n = a.length, m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      L[i][j] = a[i - 1] === b[j - 1] ? L[i - 1][j - 1] + 1     // match
                                      : Math.max(L[i - 1][j], L[i][j - 1]);  // drop one
  return L[n][m];
}`,
        c: `int L[1001][1001];
int lcs(const char *a, const char *b) {
    int n = strlen(a), m = strlen(b);
    for (int i = 0; i <= n; i++) L[i][0] = 0;
    for (int j = 0; j <= m; j++) L[0][j] = 0;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            if (a[i - 1] == b[j - 1]) L[i][j] = L[i - 1][j - 1] + 1;   /* match */
            else L[i][j] = L[i - 1][j] > L[i][j - 1] ? L[i - 1][j] : L[i][j - 1];
    return L[n][m];
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'On a match, **don\'t** also take max with above and left "to be safe": it is never larger, and it hides the rule. On a mismatch, never add 1.',
    },
    { t: 'check', ids: ['dp2-q-lcs-rule', 'dp2-q-lcs-value', 'dp2-q-lcs-sub-vs-str', 'dp2-q-lcs-memory', 'dp2-q-lcs-fill'] },
    {
      t: 'deeper',
      title: 'Why the rule is right, and two rows of memory',
      blocks: [
        {
          t: 'md',
          md: '**Match.** If A[i] = B[j], some longest common subsequence uses both of them as its last letter: take any optimal one and swap its last letter for this pair. So L[i][j] = 1 + L[i − 1][j − 1].\n\n**Mismatch.** A[i] and B[j] cannot both be the last letter of a common subsequence, so at least one of them is unused, and the answer is L[i − 1][j] or L[i][j − 1].',
        },
        {
          t: 'md',
          md: 'Each row reads only the row above, so two rows of length m + 1 are enough for the length: O(n · m) time, O(m) memory. Rebuilding the letters needs the whole table (or Hirschberg\'s divide and conquer, which rebuilds in O(m) memory). The shortest common supersequence of A and B has length n + m − L[n][m].',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'LCS length', time: 'O(n · m)', space: 'O(m)', note: 'two rows' },
            { op: 'LCS letters', time: 'O(n · m)', space: 'O(n · m)', note: 'walk back from the corner' },
            { op: 'Longest common substring', time: 'O(n · m)', space: 'O(m)', note: 'largest cell; suffix automaton does O(n + m)' },
          ],
        },
      ],
    },
  ],
}

export const editDistance: Page = {
  id: 'edit-distance',
  title: 'Edit distance',
  summary: 'Turn one string into another with the fewest inserts, deletes and replaces. Each cell tries the three edits on the last letters.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: 'You type "horse" but meant "ros". A spell checker ranks suggestions by how many single-letter edits (insert, delete, replace) turn one word into the other. What is the fewest for horse → ros?',
    },
    {
      t: 'viz',
      algo: 'dp2-edit-table',
      caption: 'Each cell: keep for free on a match, otherwise 1 + the cheapest of above, left and diagonal.',
      ask: [{ at: 'keep', nth: 1, q: 'dp2-q-edit-corner' }],
    },
    {
      t: 'md',
      md: 'Let **D[i][j]** be the fewest edits turning A[1..i] into B[1..j]. Fix the last letters. Equal: keep, D[i − 1][j − 1]. Otherwise one edit plus the rest: **delete** A[i] (above), **insert** B[j] (left) or **replace** (diagonal). Building B[1..j] from nothing takes j inserts, so the first row is 0, 1, 2, ….',
    },
    {
      t: 'viz',
      algo: 'dp2-edit-walk',
      caption: 'Each step back names the edit that made the cell.',
      ask: [{ at: 'delete', nth: 1, q: 'dp2-q-edit-deletes' }],
    },
    {
      t: 'md',
      md: 'The same table matches **patterns**. With * (any run) and ? (any one letter), a * either matches nothing (above) or eats one more letter (left).',
    },
    {
      t: 'viz',
      algo: 'dp2-wildcard',
      caption: 'Cells hold T or F: does pattern[1..i] match text[1..j]?',
      ask: [{ at: 'star', nth: 1, q: 'dp2-q-wild-corner' }],
    },
    {
      t: 'idea',
      md: '**Every edit touches the end.** Whatever the last edit was, it changed only the last letter of one string, so a cell needs only its three neighbours.',
      points: ['Above: delete', 'Left: insert', 'Diagonal: replace, or keep on a match'],
    },
    {
      t: 'code',
      title: 'Edit distance, two rows',
      code: {
        cpp: `int editDistance(const string& a, const string& b) {
    int n = a.size(), m = b.size();
    vector<int> prev(m + 1), cur(m + 1);
    for (int j = 0; j <= m; j++) prev[j] = j;            // j inserts
    for (int i = 1; i <= n; i++) {
        cur[0] = i;                                      // i deletes
        for (int j = 1; j <= m; j++)
            cur[j] = a[i - 1] == b[j - 1] ? prev[j - 1]
                   : 1 + min({prev[j], cur[j - 1], prev[j - 1]});
        swap(prev, cur);
    }
    return prev[m];
}`,
        java: `int editDistance(String a, String b) {
    int n = a.length(), m = b.length();
    int[] prev = new int[m + 1], cur = new int[m + 1];
    for (int j = 0; j <= m; j++) prev[j] = j;            // j inserts
    for (int i = 1; i <= n; i++) {
        cur[0] = i;                                      // i deletes
        for (int j = 1; j <= m; j++)
            cur[j] = a.charAt(i - 1) == b.charAt(j - 1) ? prev[j - 1]
                   : 1 + Math.min(prev[j], Math.min(cur[j - 1], prev[j - 1]));
        int[] t = prev; prev = cur; cur = t;
    }
    return prev[m];
}`,
        python: `def edit_distance(a, b):
    m = len(b)
    prev = list(range(m + 1))                 # j inserts
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * m                   # i deletes
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = 1 + min(prev[j], cur[j - 1], prev[j - 1])
        prev = cur
    return prev[m]`,
        js: `function editDistance(a, b) {
  const m = b.length;
  let prev = Array.from({ length: m + 1 }, (_, j) => j);   // j inserts
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];                                       // i deletes
    for (let j = 1; j <= m; j++)
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1]
             : 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);
    prev = cur;
  }
  return prev[m];
}`,
        c: `int prv[1001], cur[1001];
int edit_distance(const char *a, const char *b) {
    int n = strlen(a), m = strlen(b);
    for (int j = 0; j <= m; j++) prv[j] = j;             /* j inserts */
    for (int i = 1; i <= n; i++) {
        cur[0] = i;                                      /* i deletes */
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) { cur[j] = prv[j - 1]; continue; }
            int best = prv[j];
            if (cur[j - 1] < best) best = cur[j - 1];
            if (prv[j - 1] < best) best = prv[j - 1];
            cur[j] = 1 + best;
        }
        memcpy(prv, cur, sizeof(int) * (m + 1));
    }
    return prv[m];
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Don\'t forget the borders. D[i][0] = i and D[0][j] = j, not 0: turning a word into the empty string costs one delete per letter.',
    },
    { t: 'check', ids: ['dp2-q-edit-ops', 'dp2-q-edit-value', 'dp2-q-edit-border', 'dp2-q-edit-lcs', 'dp2-q-wild-star'] },
    {
      t: 'deeper',
      title: 'Weights, only deletes, and regular expressions',
      blocks: [
        {
          t: 'md',
          md: 'Give each edit its own cost and the same table works: add that cost instead of 1. With **only inserts and deletes** allowed, the distance is n + m − 2 · LCS(A, B): keep the common subsequence, delete the rest of A, insert the rest of B.\n\nFor **regular expressions** with "x*" (zero or more x), the star looks two pattern positions back: drop "x*" entirely, or, when x matches the text letter, use it once more and stay on the star.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Edit distance', time: 'O(n · m)', space: 'O(m)', note: 'two rows' },
            { op: 'Wildcard match', time: 'O(n · m)', space: 'O(m)', note: '* reads above and left' },
            { op: 'Edit distance ≤ k', time: 'O(n · k)', space: 'O(k)', note: 'only cells within k of the diagonal' },
          ],
        },
      ],
    },
  ],
}

export const palindromes: Page = {
  id: 'palindromes',
  title: 'Palindromes',
  summary: 'A piece is a palindrome when its ends match and its inside is one. Fill short pieces first, then cut a string into the fewest palindromes.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: '"abaab" has 15 pieces (substrings). Checking each one letter by letter costs O(n³). Yet "baab" is a palindrome exactly when b = b and "aa" is one, which we already know. How many of the 15 are palindromes?',
    },
    {
      t: 'viz',
      algo: 'dp2-pal-table',
      caption: 'Cell (i, j) answers: is s[i..j] a palindrome? Short pieces are filled first.',
      ask: [{ at: 'check', nth: 5, q: 'dp2-q-pal-count' }],
    },
    {
      t: 'md',
      md: 'This is an **interval** state: P[i][j] for the piece s[i..j]. Its inside s[i + 1..j − 1] is shorter, so filling by length guarantees it is ready. The same shape gives the longest palindromic **subsequence**: if the ends match, both stay around the best inside; if not, drop one end.',
    },
    {
      t: 'viz',
      algo: 'dp2-lps',
      caption: 'Equal ends: 2 + inside. Different ends: drop the left or the right.',
      ask: [{ at: 'both', nth: 3, q: 'dp2-q-lps-final' }],
    },
    {
      t: 'md',
      md: 'To cut a string into the fewest palindromes, choose the **last piece**. cuts[j] = min over palindromic s[i..j] of cuts[i − 1] + 1, and 0 when s[0..j] is one already. The P table answers each "is this a palindrome?" in O(1).',
    },
    {
      t: 'viz',
      algo: 'dp2-pal-cuts',
      caption: 'Try every palindrome that ends here as the last piece.',
      ask: [{ at: 'fix', nth: 3, q: 'dp2-q-pal-cuts' }],
    },
    {
      t: 'idea',
      md: '**Grow from the middle.** A palindrome is its ends plus a smaller palindrome, so fill pieces by length and each one is a single O(1) check.',
      points: ['P[i][j] = (s[i] = s[j]) and P[i + 1][j − 1]', 'Fill by length, short first', 'Two tables: "is it?" then "fewest pieces"'],
    },
    {
      t: 'code',
      title: 'Fewest palindrome cuts',
      code: {
        cpp: `int minCuts(const string& s) {
    int n = s.size();
    vector<vector<char>> P(n, vector<char>(n, 0));
    vector<int> cuts(n);
    for (int j = 0; j < n; j++) {
        cuts[j] = j;                                         // all single letters
        for (int i = 0; i <= j; i++)
            if (s[i] == s[j] && (j - i < 2 || P[i + 1][j - 1])) {
                P[i][j] = 1;                                 // s[i..j] is a palindrome
                cuts[j] = min(cuts[j], i == 0 ? 0 : cuts[i - 1] + 1);
            }
    }
    return cuts[n - 1];
}`,
        java: `int minCuts(String s) {
    int n = s.length();
    boolean[][] P = new boolean[n][n];
    int[] cuts = new int[n];
    for (int j = 0; j < n; j++) {
        cuts[j] = j;                                         // all single letters
        for (int i = 0; i <= j; i++)
            if (s.charAt(i) == s.charAt(j) && (j - i < 2 || P[i + 1][j - 1])) {
                P[i][j] = true;                              // s[i..j] is a palindrome
                cuts[j] = Math.min(cuts[j], i == 0 ? 0 : cuts[i - 1] + 1);
            }
    }
    return cuts[n - 1];
}`,
        python: `def min_cuts(s):
    n = len(s)
    P = [[False] * n for _ in range(n)]
    cuts = list(range(n))                          # all single letters
    for j in range(n):
        for i in range(j + 1):
            if s[i] == s[j] and (j - i < 2 or P[i + 1][j - 1]):
                P[i][j] = True                     # s[i..j] is a palindrome
                cuts[j] = min(cuts[j], 0 if i == 0 else cuts[i - 1] + 1)
    return cuts[n - 1]`,
        js: `function minCuts(s) {
  const n = s.length;
  const P = Array.from({ length: n }, () => new Array(n).fill(false));
  const cuts = Array.from({ length: n }, (_, j) => j);   // all single letters
  for (let j = 0; j < n; j++)
    for (let i = 0; i <= j; i++)
      if (s[i] === s[j] && (j - i < 2 || P[i + 1][j - 1])) {
        P[i][j] = true;                                  // s[i..j] is a palindrome
        cuts[j] = Math.min(cuts[j], i === 0 ? 0 : cuts[i - 1] + 1);
      }
  return cuts[n - 1];
}`,
        c: `char P[2000][2000];
int cuts[2000];
int min_cuts(const char *s) {
    int n = strlen(s);
    for (int j = 0; j < n; j++) {
        cuts[j] = j;                                     /* all single letters */
        for (int i = 0; i <= j; i++)
            if (s[i] == s[j] && (j - i < 2 || P[i + 1][j - 1])) {
                P[i][j] = 1;                             /* s[i..j] is a palindrome */
                int c = i == 0 ? 0 : cuts[i - 1] + 1;
                if (c < cuts[j]) cuts[j] = c;
            }
    }
    return cuts[n - 1];
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Filling P row by row from the top reads P[i + 1][j − 1] before it is written. Fill by **length**, or loop j outward and i up to j as in the code, so the inside is always done.',
    },
    { t: 'check', ids: ['dp2-q-pal-rule', 'dp2-q-pal-order', 'dp2-q-lps-lcs', 'dp2-q-pal-value', 'dp2-q-pal-insert'] },
    {
      t: 'deeper',
      title: 'Expanding from centres, and Manacher',
      blocks: [
        {
          t: 'md',
          md: 'Counting palindromic substrings or finding the longest one needs no table at all: from each of the 2n − 1 centres (a letter or a gap), expand while the ends match. That is O(n²) time and O(1) memory. **Manacher\'s algorithm** reuses the mirror image inside a known palindrome and does it in O(n).\n\nThe fewest letters to **insert** to make s a palindrome is n − LPS(s): keep the longest palindromic subsequence, and mirror each other letter.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'All P[i][j]', time: 'O(n²)', space: 'O(n²)', note: 'fill by length' },
            { op: 'Longest palindromic subsequence', time: 'O(n²)', space: 'O(n)', note: '= LCS(s, reverse s)' },
            { op: 'Fewest cuts', time: 'O(n²)', space: 'O(n²)', note: 'P plus a 1D cuts array' },
            { op: 'Longest palindromic substring', time: 'O(n)', space: 'O(n)', note: 'Manacher' },
          ],
        },
      ],
    },
  ],
}

export const intervalDp: Page = {
  id: 'interval-dp',
  title: 'Interval DP',
  summary: 'The state is a range i..j. Choose where it splits, or which item goes last, and combine the two smaller ranges.',
  minutes: 16,
  blocks: [
    {
      t: 'md',
      md: 'Multiplying a 40×20 by a 20×30 matrix costs 40·20·30 scalar multiplications. A chain of four matrices can be bracketed five ways, and the costs differ by more than double. Which bracketing is cheapest?',
    },
    {
      t: 'viz',
      algo: 'dp2-matrix-chain',
      caption: 'Cell (i, j): the cheapest way to multiply Mi…Mj. The last split k joins two smaller ranges.',
      ask: [{ at: 'split', nth: 3, q: 'dp2-q-chain-final' }],
    },
    {
      t: 'md',
      md: 'Whatever the bracketing, there is a **last** multiplication. It joins Mi…Mk and Mk+1…Mj, each already solved, and costs rows(i) · cols(k) · cols(j). So C[i][j] = min over k of C[i][k] + C[k + 1][j] + that cost. Fill by range length.',
    },
    {
      t: 'viz',
      algo: 'dp2-merge-piles',
      caption: 'Merging neighbouring piles costs their total; the last merge joins two halves.',
      ask: [{ at: 'merge', nth: 3, q: 'dp2-q-piles-final' }],
    },
    {
      t: 'md',
      md: 'Sometimes the **first** choice leaves a messy remainder. Bursting a balloon earns left · it · right, and its neighbours change. Choose instead the balloon burst **last** in i..j: its neighbours are then the fixed walls i − 1 and j + 1, and the two sides are independent.',
    },
    {
      t: 'viz',
      algo: 'dp2-burst',
      caption: 'The last balloon in a range sees only the range\'s walls.',
      ask: [{ at: 'last', nth: 5, q: 'dp2-q-burst-last' }],
    },
    {
      t: 'idea',
      md: '**Interval DP: a range splits into two ranges.** Pick the split or the last item, so both sides are smaller ranges that do not affect each other. n² states, up to n splits each: O(n³).',
      points: ['State: the range i..j', 'Try every split k (or last item)', 'Fill by length, short ranges first'],
    },
    {
      t: 'code',
      title: 'Matrix chain order',
      code: {
        cpp: `// d has n + 1 sizes: matrix i is d[i - 1] × d[i]
long long chain(const vector<long long>& d) {
    int n = d.size() - 1;
    vector<vector<long long>> C(n + 1, vector<long long>(n + 1, 0));
    for (int len = 2; len <= n; len++)
        for (int i = 1; i + len - 1 <= n; i++) {
            int j = i + len - 1;
            C[i][j] = LLONG_MAX;
            for (int k = i; k < j; k++)                    // last split
                C[i][j] = min(C[i][j], C[i][k] + C[k + 1][j] + d[i - 1] * d[k] * d[j]);
        }
    return C[1][n];
}`,
        java: `// d has n + 1 sizes: matrix i is d[i - 1] × d[i]
long chain(long[] d) {
    int n = d.length - 1;
    long[][] C = new long[n + 1][n + 1];
    for (int len = 2; len <= n; len++)
        for (int i = 1; i + len - 1 <= n; i++) {
            int j = i + len - 1;
            C[i][j] = Long.MAX_VALUE;
            for (int k = i; k < j; k++)                    // last split
                C[i][j] = Math.min(C[i][j], C[i][k] + C[k + 1][j] + d[i - 1] * d[k] * d[j]);
        }
    return C[1][n];
}`,
        python: `def chain(d):                      # matrix i is d[i - 1] × d[i]
    n = len(d) - 1
    C = [[0] * (n + 1) for _ in range(n + 1)]
    for length in range(2, n + 1):
        for i in range(1, n - length + 2):
            j = i + length - 1
            C[i][j] = min(C[i][k] + C[k + 1][j] + d[i - 1] * d[k] * d[j]
                          for k in range(i, j))      # last split
    return C[1][n]`,
        js: `function chain(d) {                // matrix i is d[i - 1] × d[i]
  const n = d.length - 1;
  const C = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
  for (let len = 2; len <= n; len++)
    for (let i = 1; i + len - 1 <= n; i++) {
      const j = i + len - 1;
      C[i][j] = Infinity;
      for (let k = i; k < j; k++)                       // last split
        C[i][j] = Math.min(C[i][j], C[i][k] + C[k + 1][j] + d[i - 1] * d[k] * d[j]);
    }
  return C[1][n];
}`,
        c: `long long C[501][501];
/* d has n + 1 sizes: matrix i is d[i - 1] x d[i] */
long long chain(const long long *d, int n) {
    for (int i = 1; i <= n; i++) C[i][i] = 0;
    for (int len = 2; len <= n; len++)
        for (int i = 1; i + len - 1 <= n; i++) {
            int j = i + len - 1;
            C[i][j] = LLONG_MAX;
            for (int k = i; k < j; k++) {                /* last split */
                long long c = C[i][k] + C[k + 1][j] + d[i - 1] * d[k] * d[j];
                if (c < C[i][j]) C[i][j] = c;
            }
        }
    return C[1][n];
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Looping i from 0 and j upward reads C[k + 1][j] before it is filled. The outer loop must be the **length** of the range (or i downward, j upward).',
    },
    { t: 'check', ids: ['dp2-q-int-order', 'dp2-q-int-cost', 'dp2-q-int-last', 'dp2-q-int-value', 'dp2-q-int-fill'] },
    {
      t: 'deeper',
      title: 'Counting the bracketings, and Knuth\'s speed-up',
      blocks: [
        {
          t: 'md',
          md: 'The number of ways to bracket n matrices is the Catalan number C(n − 1): 1, 1, 2, 5, 14, 42, … It grows like 4ⁿ, so trying every bracketing is hopeless; the table has only n² states.\n\n**Knuth\'s optimisation.** For some costs (optimal binary search trees, merging piles in a row) the best split satisfies opt[i][j − 1] ≤ opt[i][j] ≤ opt[i + 1][j]. Searching k only in that window makes the total work O(n²).',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Matrix chain, merging piles, balloons', time: 'O(n³)', space: 'O(n²)', note: 'n² ranges × n splits' },
            { op: 'With Knuth\'s condition', time: 'O(n²)', space: 'O(n²)', note: 'split window shrinks' },
            { op: 'Brute force over bracketings', time: 'O(4ⁿ / n^1.5)', space: 'O(n)', note: 'Catalan numbers' },
          ],
        },
      ],
    },
  ],
}
