import type { Page } from '../../../types'

/* Dynamic programming II, lessons 1–4: two strings (LCS), edit distance, palindromes, interval DP. */

export const lcs: Page = {
  id: 'lcs',
  title: 'Longest common subsequence',
  summary: 'Two strings, one table: each cell compares one prefix of each string, and a match moves diagonally.',
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: 'You and a friend both edited the same notes. Before joining the two versions, you need to know which lines you still have **in common, in the same order**. How would a program find them?',
    },
    {
      t: 'why',
      title: 'Why this chapter exists',
      problem: 'DP I had one line of items. Now there are **two** sequences to compare, such as two files or two words, and one may have extra pieces anywhere.',
      first: 'Compare them position by position: first with first, second with second.',
      hurts: 'One extra line at the top shifts everything, and nothing matches any more. Trying every selection of lines instead means 2ⁿ of them: over 10¹⁵ for 50 lines.',
      idea: 'Look only at the **last** item of each. Either they pair up, or at least one of them is not needed. Both cases leave a smaller question.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Subsequence', md: 'What is left after crossing out some letters. The order stays, and gaps are fine.' },
        { term: 'Common subsequence', md: 'One that can be made from both words. The longest one is the LCS.' },
        { term: 'Prefix', md: 'The first few letters of a word. The state here is one prefix of each word.' },
        { term: 'Substring', md: 'Letters that stand side by side, with no gaps.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp2-two-lists',
      caption: 'Place by place, almost nothing matches. With two gaps, nearly everything does.',
    },
    {
      t: 'md',
      md: '**The road through this chapter.** Two sequences first: what they share, and how to turn one into the other. Then a single sequence looked at as ranges: palindromes, and merging neighbours. Then cutting into pieces, days with rules, and games between two players.',
    },
    {
      t: 'steps',
      title: 'CAT and CART, by hand',
      items: [
        { title: 'Compare the last letters', md: 'T and T are equal. Pair them. What do CA and CAR share?' },
        { title: 'A against R', md: 'They differ, so one of them is not needed. Drop the R. What do CA and CA share?' },
        { title: 'A and A, then C and C', md: 'Equal each time, so pair both.' },
        { title: 'Read the pairs', md: 'C, A, T: length 3. Each step looked only at two last letters.' },
      ],
    },
    {
      t: 'md',
      md: 'Now two longer words, **ABCBD** and **BDCB**. Many pairs of letters are possible, so the program keeps the answer for every pair of prefixes in a table.',
    },
    {
      t: 'viz',
      algo: 'dp2-lcs-table',
      caption: 'Row i is the first i letters of A, column j the first j letters of B.',
      ask: [{ at: 'match', nth: 3, q: 'dp2-q-lcs-corner' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Why does comparing place by place fail?', md: 'One extra item shifts everything after it. I must be allowed to leave gaps.' },
        { ask: 'Where do the gaps belong?', md: 'I cannot see it from the front. So look at one small spot: the two last letters.' },
        { ask: 'What can the last letters tell me?', md: 'If they are equal, pair them. If not, they cannot both be used, so one of them can go.' },
        { ask: 'Which one goes?', md: 'I do not know, so I try both and keep the longer result. Each time, a shorter pair of words is left.' },
        { ask: 'So what is the method?', md: 'One answer for each pair of front parts, built from the short ones up. It is the **longest common subsequence** table.' },
      ],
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
      t: 'steps',
      title: 'HOTEL and OTTER, with and without gaps',
      items: [
        { title: 'Gaps allowed', md: 'O, T and E appear in both, in this order: length 3.' },
        { title: 'Can L or R join?', md: 'L is only in one word, R only in the other. So 3 is the most.' },
        { title: 'No gaps allowed', md: 'OT stands together in both. OTE does not appear in OTTER, because a second T comes between.' },
        { title: 'Two different questions', md: 'The subsequence has length 3, the substring only 2.' },
      ],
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
    {
      t: 'examples',
      items: [
        { title: 'Two spellings', ask: 'What is the longest common subsequence of BOARD and BREAD?', work: ['B is first in both, and D is last in both.', 'Between them stand O A R and R E A. A and R come in different orders, so only one of them can be used.'], answer: 'length 3: BAD or BRD' },
        { title: 'One list for both', ask: 'I must buy milk, tea, salt in this order. You must buy tea, salt, rice in this order. What is the shortest list that keeps both orders?', work: ['Common, in order: tea and salt, so 2.', 'Write those once: 3 + 3 − 2.', 'milk, tea, salt, rice.'], answer: '4 items' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'git diff', md: 'It shows the lines two versions share and marks the rest as added or removed.' },
        { place: 'DNA comparison', md: 'Finding what two genes have in common, when letters may be missing in either.' },
        { place: 'Comparing answers', md: 'Spotting copied text in which a few words were added or removed.' },
      ],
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
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: 'You type "horse" but meant "ros". A spell checker ranks suggestions by how many single-letter edits (insert, delete, replace) turn one word into the other. What is the fewest for horse → ros?',
    },
    {
      t: 'why',
      problem: 'You typed "horse" and meant "ros", or searched for a name with a typo. The computer needs a **number** for how far apart two words are.',
      first: 'Compare letter by letter and count the places that differ.',
      hurts: 'Take flaw and lawn: every place differs, so they look completely unlike. Yet you only need to delete f and add n.',
      idea: 'Allow three small edits and find the **fewest** that do the job. To find it, settle the last letters, and shorter words remain.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Insert', md: 'Add one letter: cat becomes cart.' },
        { term: 'Delete', md: 'Remove one letter: cart becomes cat.' },
        { term: 'Replace', md: 'Change one letter: cat becomes cut.' },
        { term: 'Edit distance', md: 'The fewest such edits that turn one word into the other. Equal words have distance 0.' },
      ],
    },
    { t: 'viz', algo: 'dp2-two-edits', caption: 'The same change made in two ways. The first never lets letters slide.' },
    {
      t: 'md',
      md: 'Trying whole plans is guesswork. Looking only at the **last letters** is a method. Here it is on two short words.',
    },
    {
      t: 'steps',
      title: 'Turn CAT into CUP, by hand',
      items: [
        { title: 'Compare the last letters', md: 'T and P differ, so one edit is needed here: replace, delete or insert.' },
        { title: 'Try replace', md: 'T becomes P. Now CA must become CU.' },
        { title: 'Again', md: 'A and U differ. Replace once more. Now C must become C.' },
        { title: 'C and C are equal', md: 'Keep it for free. Total 2 edits.' },
        { title: 'Could another way be cheaper?', md: 'The table tries all three edits at every step, so we don\'t have to hope.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp2-edit-table',
      caption: 'Each cell: keep for free on a match, otherwise 1 + the cheapest of above, left and diagonal.',
      ask: [{ at: 'keep', nth: 1, q: 'dp2-q-edit-corner' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Why not just try all edits?', md: 'Each letter could be changed in many ways, and the edits can come in any order. Far too many plans.' },
        { ask: 'Does the order of the edits matter?', md: 'No. The result is the same, so I may do the ones at the end first.' },
        { ask: 'What can happen to the last letter?', md: 'It stays, it is replaced, it is deleted, or a new letter is added after it. Nothing else.' },
        { ask: 'What is left in each case?', md: 'Two shorter words. The question is the same as before.' },
        { ask: 'So what is the method?', md: 'For each pair of front parts, keep the cheapest of these cases. This number is the **edit distance**.' },
      ],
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
      t: 'steps',
      title: 'Does c*t match? The * stands for any letters, also none',
      items: [
        { title: 'ct', md: 'c and t match, and * takes nothing. Yes.' },
        { title: 'cart', md: '* takes a, then also r. Then t matches t. Yes.' },
        { title: 'car', md: 'The last sign is t, but the word ends in r. No choice for * can help.' },
        { title: 'What * decides', md: 'Only one thing at a time: stop here, or take one more letter.' },
      ],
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
    {
      t: 'examples',
      items: [
        { title: 'BOOK to BACK', ask: 'What is the fewest number of edits?', work: ['B stays and K stays.', 'O becomes A, and O becomes C.'], answer: '2' },
        { title: 'No replacing', ask: 'You may only insert and delete. How far is CAT from CUT now?', work: ['Replacing A by U was one edit. Now it takes two: delete A, insert U.', 'In general: both lengths, minus twice the common subsequence. 3 + 3 − 2 × 2 = 2.'], answer: '2' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Spell checkers', md: 'They offer dictionary words that are a small number of edits away.' },
        { place: 'Search boxes', md: 'Finding "Bengaluru" when someone types "Bengluru".' },
        { place: 'Biology', md: 'Counting how many changes separate two DNA strings.' },
      ],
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
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: '"abaab" has 15 pieces (substrings). Checking each one letter by letter costs O(n³). Yet "baab" is a palindrome exactly when b = b and "aa" is one, which we already know. How many of the 15 are palindromes?',
    },
    {
      t: 'why',
      problem: 'A palindrome reads the same from both sides, like level. You have a long text and need to know **every** piece of it that is one.',
      first: 'Take each piece and compare its letters from the outside to the middle.',
      hurts: '1,000 letters have about 5 lakh pieces, and each check can take hundreds of comparisons. Most of them were already made for a smaller piece inside.',
      idea: 'A long piece is its two **end letters around a shorter piece**. If the shorter one is already judged, one comparison is enough.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Palindrome', md: 'A word that is the same read forwards and backwards. A single letter counts.' },
        { term: 'Piece s[i..j]', md: 'The letters from position i to position j, both included.' },
        { term: 'Inside', md: 'The piece without its first and last letter: s[i + 1..j − 1].' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp2-read-again',
      caption: 'The first three checks repeat each other. The last three do not.',
    },
    {
      t: 'md',
      md: 'The note about the inside saves the work. Build one from the middle yourself.',
    },
    {
      t: 'steps',
      title: 'Is RACECAR a palindrome? Build it from the middle',
      items: [
        { title: 'E', md: 'One letter: yes.' },
        { title: 'CEC', md: 'The ends C and C match and the inside E is one: yes.' },
        { title: 'ACECA', md: 'The ends match and the inside CEC is one: yes.' },
        { title: 'RACECAR', md: 'The ends match and the inside is one: yes.' },
        { title: 'What we saved', md: 'Each step compared two letters. The inside was never read again.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp2-pal-table',
      caption: 'Cell (i, j) answers: is s[i..j] a palindrome? Short pieces are filled first.',
      ask: [{ at: 'check', nth: 5, q: 'dp2-q-pal-count' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'What do I read again and again?', md: 'To check RACECAR I compare C and C, although I did that for CEC.' },
        { ask: 'What does a long piece need from a short one?', md: 'Only one fact: is its inside a palindrome, yes or no?' },
        { ask: 'How do I name a piece?', md: 'By its first and last position. So I need one yes or no for each pair (i, j).' },
        { ask: 'In which order do I work them out?', md: 'The inside is shorter. So first all pieces of length 1, then 2, then 3.' },
        { ask: 'So what is the method?', md: 'Compare the two ends, then read the note about the inside. This is a **DP over ranges**.' },
      ],
    },
    {
      t: 'md',
      md: 'This is an **interval** state: P[i][j] for the piece s[i..j]. Its inside s[i + 1..j − 1] is shorter, so filling by length guarantees it is ready. The same shape gives the longest palindromic **subsequence**: if the ends match, both stay around the best inside; if not, drop one end.',
    },
    {
      t: 'steps',
      title: 'Longest palindrome in ABCA, letters may be skipped',
      items: [
        { title: 'Look at the ends', md: 'A and A match. Both can stay, on the outside.' },
        { title: 'The inside is BC', md: 'B and C differ, so they cannot both be ends. Drop one: length 1.' },
        { title: 'Add up', md: '2 + 1 = 3: ABA or ACA.' },
        { title: 'If the ends had differed', md: 'We would have dropped the left or the right one, and kept the better result.' },
      ],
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
    {
      t: 'examples',
      items: [
        { title: 'Count them', ask: 'How many pieces of AAB are palindromes? Equal pieces in different places count separately.', work: ['Length 1: A, A and B.', 'Length 2: AA yes, AB no.', 'Length 3: A and B differ, no.'], answer: '4' },
        { title: 'Fewest cuts', ask: 'Cut ABAC into palindromes with as few cuts as possible.', work: ['The whole word is not one: A and C differ.', 'One cut: ABA and C are both palindromes.'], answer: '1 cut' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Long texts', md: 'Finding symmetric patterns without re-reading the same letters.' },
        { place: 'Word puzzles', md: 'Splitting a word into the fewest pieces that read the same both ways.' },
        { place: 'Biology', md: 'An RNA strand folds so that its two ends pair around an inside part. Predicting the fold uses the same kind of range table.' },
      ],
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
  minutes: 24,
  blocks: [
    {
      t: 'md',
      md: 'Four sand piles stand in a row. You may only merge two neighbours, and each merge costs the weight you move. The final pile is always the same. Is the total cost always the same too?',
    },
    {
      t: 'why',
      problem: 'Neighbours must be joined until one thing is left: piles, matrices, strings. The result is fixed, but the **order of joining** changes the cost.',
      first: 'Join the cheapest pair first, or simply go from left to right.',
      hurts: 'A cheap first join can force an expensive last one. And 20 matrices can be joined in over 175 crore ways.',
      idea: 'Think about the **last** join. It puts together a left part and a right part, and each of those is the same question on a shorter range.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Range i..j', md: 'The items from i to j, side by side. It is also called an interval.' },
        { term: 'Split point k', md: 'Where the last join falls: i..k on the left, k + 1..j on the right.' },
        { term: 'Matrix of size a × b', md: 'A table with a rows and b columns. Multiplying a × b by b × c takes a · b · c multiplications.' },
        { term: 'Bracketing', md: 'Brackets that say which joins happen first.' },
      ],
    },
    { t: 'viz', algo: 'dp2-brackets', caption: 'Three matrices, the same result, two orders. Compare the totals.' },
    {
      t: 'md',
      md: 'Moving the brackets changed the work ten times over. Sand piles behave in the same way, and their numbers are small enough to do by hand.',
    },
    {
      t: 'steps',
      title: 'Merge the piles 1, 2 and 6',
      items: [
        { title: 'The last merge', md: 'It always moves everything: 1 + 2 + 6 = 9.' },
        { title: 'If the split is after the first pile', md: '2 and 6 were merged before, for 8. Total 8 + 9 = 17.' },
        { title: 'If the split is after the second pile', md: '1 and 2 were merged before, for 3. Total 3 + 9 = 12.' },
        { title: 'Choose', md: 'The cheaper way costs 12. For more piles, each part is a smaller range that we have already solved.' },
      ],
    },
    {
      t: 'md',
      md: '**Now four matrices.** M1 to M4 can be bracketed in five ways, and the costs differ by more than double.',
    },
    {
      t: 'viz',
      algo: 'dp2-matrix-chain',
      caption: 'Cell (i, j): the cheapest way to multiply Mi…Mj. The last split k joins two smaller ranges.',
      ask: [{ at: 'split', nth: 3, q: 'dp2-q-chain-final' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Why not take the cheapest join first?', md: 'It changes the sizes for all later joins. A cheap start can make the end expensive.' },
        { ask: 'Which join do I know something about?', md: 'The last one. It always joins a left block and a right block.' },
        { ask: 'What do the two blocks have to do with each other?', md: 'Nothing. Each can be done in its own best way.' },
        { ask: 'Where is the border between them?', md: 'I do not know, but there are only a few places. Try them all.' },
        { ask: 'So what is the method?', md: 'For every range, try every last split and add the two best halves. This is **interval DP**.' },
      ],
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
      t: 'steps',
      title: 'Two balloons, 3 and 5. A burst earns left × it × right, and the walls count as 1',
      items: [
        { title: 'Burst 3 last', md: 'First 5: its neighbours are 3 and the wall, 3 × 5 × 1 = 15. Then 3 alone: 1 × 3 × 1 = 3. Total 18.' },
        { title: 'Burst 5 last', md: 'First 3: 1 × 3 × 5 = 15. Then 5 alone: 5. Total 20.' },
        { title: 'Why ask for the last one?', md: 'The last balloon stands alone between the walls, so its value is known at once.' },
        { title: 'Keep the better', md: '20.' },
      ],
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
    {
      t: 'examples',
      items: [
        { title: 'Three piles', ask: 'Piles of 4, 1 and 3 stones stand in a row. Joining two neighbours costs their sum. What is the cheapest way to one pile?', work: ['Last join after the first pile: 1 + 3 = 4, then 4 + 4 = 8. Total 12.', 'Last join before the last pile: 4 + 1 = 5, then 5 + 3 = 8. Total 13.'], answer: '12' },
        { title: 'How many ways?', ask: 'In how many ways can you bracket a product of 4 matrices?', work: ['Split 1 and 3: three matrices have 2 ways.', 'Split 2 and 2: 1 way. Split 3 and 1: 2 ways.', '2 + 1 + 2 = 5.'], answer: '5' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Databases', md: 'A query that joins many tables can run in many orders. Classic query planners use DP to choose a cheap one.' },
        { place: 'Matrix work', md: 'Graphics and science programs save time by choosing the order of multiplication.' },
        { place: 'Reading grammar', md: 'A classic way to parse a sentence asks how each range splits into two smaller ones.' },
      ],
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
