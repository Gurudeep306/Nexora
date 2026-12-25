import type { Page } from '../../../types'

/* Dynamic programming II, lessons 5–7 plus cheatsheet and test: partition DP, stock state machines, game DP. */

export const partitionDp: Page = {
  id: 'partition-dp',
  title: 'Partition DP',
  summary: 'Cut a sequence into pieces. The state is a prefix, and the choice is where the last piece begins.',
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: 'A search box gets "catsandog" with no spaces. Can it be split into dictionary words (cat, cats, and, sand, dog, og)? Trying every split point is 2⁸ ways. One question per prefix is enough.',
    },
    {
      t: 'why',
      problem: 'A sequence must be **cut into pieces**: letters into words, a paragraph into lines, boards among painters. Each piece must obey a rule or has a cost.',
      first: 'Go from the left and cut as soon as a piece looks right.',
      hurts: 'A cut that looks right may ruin the rest, and you find out much later. Trying every set of cuts doubles with each letter.',
      idea: 'Every way of cutting has a **last piece**. Choose where it starts, and everything before it is a shorter sequence, already solved.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Partition', md: 'A way to cut a sequence into pieces that follow each other and use everything.' },
        { term: 'Prefix of length j', md: 'The first j items. The state is "how good can the first j be?"' },
        { term: 'Prefix sums', md: 'Running totals, which give the sum of any block with one subtraction.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp2-cut-early',
      caption: 'Each cut makes a real word, and still the reading gets stuck. Twice.',
    },
    {
      t: 'md',
      md: 'The trouble was going back and forth. Now go through the text once and write down what works.',
    },
    {
      t: 'steps',
      title: 'Read "iamin" with the words i, am, in, a',
      items: [
        { title: 'Nothing at all', md: 'The empty beginning is always fine: T.' },
        { title: '"i"', md: 'It is a word, and nothing is before it: T.' },
        { title: '"ia"', md: 'The last word can be a, and "i" was fine: T.' },
        { title: '"iam"', md: 'The last word can be am, and "i" was fine: T.' },
        { title: '"iami" and "iamin"', md: 'Both work: i after "iam", and in after "iam". So the whole text can be read.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp2-word-break',
      caption: 'can[j]: can the first j letters be split? A word ending at j helps only if can[start] is T.',
      ask: [{ at: 'try', nth: 2, q: 'dp2-q-wb-final' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Why is the first word a bad place to decide?', md: '"a" is a word, but it leaves "min". I only find out later.' },
        { ask: 'Which piece can I judge safely?', md: 'The last one. If it is a word, I only need to know whether everything before it can be read.' },
        { ask: 'What must I remember?', md: 'For each front part of the text: can it be read, yes or no? How it was cut does not matter.' },
        { ask: 'Where can the last word start?', md: 'Try each place. One good place is enough.' },
        { ask: 'So what is the method?', md: 'Go through the front parts from short to long and choose the last piece. This is **partition DP**.' },
      ],
    },
    {
      t: 'md',
      md: '**Partition DP** asks: where does the **last piece** start? If it is s[i..j − 1], the rest is the prefix of length i, already solved. can[j] = some i with can[i] and s[i..j − 1] a word. Swap "some" for "min" or "count" and the same loop finds the fewest pieces or the number of splits.',
    },
    {
      t: 'steps',
      title: 'Boards 4, 2, 3 and 3 for two painters, each painting a block in a row',
      items: [
        { title: 'The second painter takes one board', md: 'The loads are 9 and 3. The slower one needs 9.' },
        { title: 'Two boards', md: '6 and 6. The slower one needs 6.' },
        { title: 'Three boards', md: '4 and 8. The slower one needs 8.' },
        { title: 'Keep the best worst case', md: 'It is 6. We only had to choose where the last block starts.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp2-painters',
      caption: 'With p painters, the last painter takes a final block of boards; the others share the rest.',
      ask: [{ at: 'last', nth: 2, q: 'dp2-q-painters-final' }],
    },
    {
      t: 'md',
      md: 'With a limit on the number of pieces, add it to the state: best[p][j] for the first j boards and p painters. The last painter takes boards i + 1..j, so best[p][j] = min over i of max(best[p − 1][i], sum(i + 1..j)). Prefix sums give each block\'s sum in O(1).',
    },
    {
      t: 'idea',
      md: '**Cut once, at the end.** Every partition has a last piece. Choosing where it starts leaves a shorter prefix, which is the same problem again.',
      points: ['State: a prefix (plus pieces used, if limited)', 'Choice: where the last piece starts', 'Prefix sums for fast piece costs'],
    },
    {
      t: 'code',
      title: 'Word break',
      code: {
        cpp: `bool wordBreak(const string& s, const unordered_set<string>& dict, int maxLen) {
    int n = s.size();
    vector<char> can(n + 1, 0);
    can[0] = 1;                                       // empty prefix
    for (int j = 1; j <= n; j++)
        for (int i = max(0, j - maxLen); i < j && !can[j]; i++)
            if (can[i] && dict.count(s.substr(i, j - i)))   // last word s[i..j-1]
                can[j] = 1;
    return can[n];
}`,
        java: `boolean wordBreak(String s, Set<String> dict, int maxLen) {
    int n = s.length();
    boolean[] can = new boolean[n + 1];
    can[0] = true;                                    // empty prefix
    for (int j = 1; j <= n; j++)
        for (int i = Math.max(0, j - maxLen); i < j && !can[j]; i++)
            if (can[i] && dict.contains(s.substring(i, j)))   // last word s[i..j-1]
                can[j] = true;
    return can[n];
}`,
        python: `def word_break(s, words):
    dict_ = set(words)
    max_len = max(map(len, words))
    n = len(s)
    can = [True] + [False] * n                # empty prefix
    for j in range(1, n + 1):
        for i in range(max(0, j - max_len), j):
            if can[i] and s[i:j] in dict_:    # last word s[i..j-1]
                can[j] = True
                break
    return can[n]`,
        js: `function wordBreak(s, words) {
  const dict = new Set(words);
  const maxLen = Math.max(...words.map(w => w.length));
  const can = new Array(s.length + 1).fill(false);
  can[0] = true;                                    // empty prefix
  for (let j = 1; j <= s.length; j++)
    for (let i = Math.max(0, j - maxLen); i < j && !can[j]; i++)
      if (can[i] && dict.has(s.slice(i, j))) can[j] = true;   // last word s[i..j-1]
  return can[s.length];
}`,
        c: `/* inDict(s + i, len) says whether s[i..i+len-1] is a word */
int word_break(const char *s, int maxLen) {
    int n = strlen(s);
    static char can[100001];
    memset(can, 0, n + 1);
    can[0] = 1;                                       /* empty prefix */
    for (int j = 1; j <= n; j++)
        for (int i = j - maxLen < 0 ? 0 : j - maxLen; i < j && !can[j]; i++)
            if (can[i] && inDict(s + i, j - i))      /* last word s[i..j-1] */
                can[j] = 1;
    return can[n];
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Greedy "take the longest word that fits" fails. With the words a, aa and aab, on "aaab" it takes "aa", then "a", and is stuck on "b", while a | aab works.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Two readings', ask: 'The words are not, note, book and ebook. In how many ways can you read notebook?', work: ['Last word book: note is left, and it is a word.', 'Last word ebook: not is left, and it is a word.'], answer: '2' },
        { title: 'Two evenings', ask: 'Chapters have 3, 1, 2 and 4 pages. You read them in order on two evenings. How few pages can the longer evening have?', work: ['Cut after the first chapter: 3 and 7. After two: 4 and 6. After three: 6 and 4.', 'The longer evenings are 7, 6 and 6.'], answer: '6 pages' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Hashtags', md: 'Finding the words inside #incredibleindia.' },
        { place: 'Line breaking', md: 'TeX chooses the line breaks of a whole paragraph together, so that the spacing looks even.' },
        { place: 'Sharing work in order', md: 'Giving chapters to readers, or scenes to editors, so that nobody gets far too much.' },
      ],
    },
    { t: 'check', ids: ['dp2-q-part-state', 'dp2-q-wb-count', 'dp2-q-part-greedy', 'dp2-q-painters-rule', 'dp2-q-part-fill'] },
    {
      t: 'deeper',
      title: 'Faster piece searches',
      blocks: [
        {
          t: 'md',
          md: 'Word break tries every start within the longest word length L: O(n · L) substring checks. A **trie** of the reversed words walks back from j and stops as soon as no word continues, so each j costs only the letters it can match.\n\nThe painters problem has a second solution: **binary search on the answer** X and check greedily whether p painters can each stay ≤ X. That is O(n log(sum)). The DP is slower, O(p · n²), but it works for costs where the greedy check does not.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Word break', time: 'O(n · L)', space: 'O(n)', note: 'L = longest word; hashing each piece adds O(L)' },
            { op: 'Painters, k pieces', time: 'O(k · n²)', space: 'O(n)', note: 'prefix sums; one row per piece count' },
            { op: 'Painters, binary search', time: 'O(n log S)', space: 'O(1)', note: 'S = total length' },
          ],
        },
      ],
    },
  ],
}

export const stockStateMachine: Page = {
  id: 'stock-state-machine',
  title: 'State machines: buying and selling',
  summary: 'When the past matters only through a small fact (holding a share or not, trades left), make that fact part of the state.',
  minutes: 23,
  blocks: [
    {
      t: 'md',
      md: 'Prices for six days: 7 1 5 3 6 4. Buy once, sell once later. Most people try every pair of days, O(n²). One pass is enough if you remember the right thing. What is the best profit?',
    },
    {
      t: 'why',
      problem: 'Decisions come day after day, and what you may do today depends on what you did **before**: you can only sell what you hold, or must wait after a sale.',
      first: 'Write down every possible story of buying, selling and waiting, and compare the profits.',
      hurts: 'Three options a day for 30 days is over 10¹⁴ stories.',
      idea: 'Two people who both hold a share tonight face the same future, whatever their past. So keep **one number per situation**: the best profit of anyone who is in it.',
    },
    {
      t: 'terms',
      items: [
        { term: 'State machine', md: 'A few situations, and the moves allowed between them.' },
        { term: 'Hold, sold, rest', md: 'You own a share; you sold one today; you own nothing and may buy.' },
        { term: 'Cooldown', md: 'A day you must wait after selling, before you buy again.' },
        { term: 'Trade', md: 'One buy and its later sale.' },
      ],
    },
    { t: 'viz', algo: 'dp2-day-states', caption: 'One trader\'s week. Follow the lit circle: every night ends in one of three places.' },
    {
      t: 'md',
      md: 'Each situation now needs just one number: the most money you can have while you are in it.',
    },
    {
      t: 'steps',
      title: 'Two nights by hand: prices 2 then 5',
      items: [
        { title: 'Night 1, holding', md: 'We bought at 2: money −2.' },
        { title: 'Night 1, not holding', md: 'We did nothing: money 0.' },
        { title: 'Night 2, just sold', md: 'We held last night and sell at 5: −2 + 5 = 3.' },
        { title: 'Night 2, holding', md: 'Keep the old share (−2) or buy today (0 − 5 = −5). Keep −2, the better one.' },
        { title: 'The rule', md: 'Each number tonight comes from last night\'s numbers, along an allowed move.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp2-stock-one',
      caption: 'Selling today pairs best with the cheapest earlier day.',
      ask: [{ at: 'low', nth: 1, q: 'dp2-q-stock-one' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'What do I need to know tonight about all past days?', md: 'Not which trades I made. Only the money I have, and what I may do tomorrow.' },
        { ask: 'What decides what I may do tomorrow?', md: 'Whether I hold a share, and whether I sold today and must rest.' },
        { ask: 'How many situations are there?', md: 'A few. Give each one a name, and draw an arrow for each allowed move.' },
        { ask: 'What if two histories end in the same situation?', md: 'They have the same future. Keep only the one with more money.' },
        { ask: 'So what is the method?', md: 'Every day, each situation takes the best arrow that leads into it. This is a **state machine DP**.' },
      ],
    },
    {
      t: 'md',
      md: 'Add rules and one number is not enough. With a **cooldown** after each sale, tonight you are in one of three situations: **hold** a share, **just sold**, or **rest** with nothing. Each night\'s three values come from last night\'s along the allowed moves only.',
    },
    {
      t: 'steps',
      title: 'Prices 1, 4, 2 and 6, with one day of rest after each sale',
      items: [
        { title: 'Without the rest', md: 'Buy at 1, sell at 4, buy at 2, sell at 6: 3 + 4 = 7.' },
        { title: 'With the rest', md: 'After selling at 4, day 3 is a rest day. We cannot buy at 2.' },
        { title: 'Wait instead', md: 'Hold from 1 to 6: 5. Or trade only 2 to 6: 4.' },
        { title: 'What changed', md: 'The best plan is now 5. One small rule created a third situation: just sold.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp2-stock-cooldown',
      caption: 'Rows are states, columns are days. Arrows are the allowed moves.',
      ask: [{ at: 'rest', nth: 2, q: 'dp2-q-cooldown-final' }],
    },
    {
      t: 'md',
      md: 'With at most **k trades**, the trades used become an index: best[t][d]. Selling on day d after buying on day b gives best[t − 1][b] − price[b] + price[d]. Keep the largest best[t − 1][b] − price[b] seen so far, and each row is one pass.',
    },
    {
      t: 'viz',
      algo: 'dp2-stock-k',
      caption: 'Row t: best profit by each day with at most t trades.',
      ask: [{ at: 'fill', nth: 8, q: 'dp2-q-stock-k' }],
    },
    {
      t: 'idea',
      md: '**State = position + the fact that limits the next move.** Draw the situations as circles and the allowed moves as arrows. Each day, every circle takes the best arrow into it.',
      points: ['Hold / sold / rest for a cooldown', 'Trades used as an extra index', 'Each step reads only the previous day'],
    },
    {
      t: 'code',
      title: 'Stock with a cooldown',
      code: {
        cpp: `long long maxProfit(const vector<long long>& p) {
    const long long NEG = LLONG_MIN / 4;
    long long hold = -p[0], sold = NEG, rest = 0;
    for (size_t d = 1; d < p.size(); d++) {
        long long h = max(hold, rest - p[d]);       // keep, or buy after resting
        long long s = hold + p[d];                  // sell what we held
        long long r = max(rest, sold);              // rest, or cool down after a sale
        hold = h; sold = s; rest = r;
    }
    return max(sold, rest);
}`,
        java: `long maxProfit(long[] p) {
    final long NEG = Long.MIN_VALUE / 4;
    long hold = -p[0], sold = NEG, rest = 0;
    for (int d = 1; d < p.length; d++) {
        long h = Math.max(hold, rest - p[d]);       // keep, or buy after resting
        long s = hold + p[d];                       // sell what we held
        long r = Math.max(rest, sold);              // rest, or cool down after a sale
        hold = h; sold = s; rest = r;
    }
    return Math.max(sold, rest);
}`,
        python: `def max_profit(p):
    hold, sold, rest = -p[0], float('-inf'), 0
    for price in p[1:]:
        hold, sold, rest = (
            max(hold, rest - price),   # keep, or buy after resting
            hold + price,              # sell what we held
            max(rest, sold),           # rest, or cool down after a sale
        )
    return max(sold, rest)`,
        js: `function maxProfit(p) {
  let hold = -p[0], sold = -Infinity, rest = 0;
  for (let d = 1; d < p.length; d++) {
    [hold, sold, rest] = [
      Math.max(hold, rest - p[d]),   // keep, or buy after resting
      hold + p[d],                   // sell what we held
      Math.max(rest, sold),          // rest, or cool down after a sale
    ];
  }
  return Math.max(sold, rest);
}`,
        c: `long long max_profit(const long long *p, int n) {
    const long long NEG = LLONG_MIN / 4;
    long long hold = -p[0], sold = NEG, rest = 0;
    for (int d = 1; d < n; d++) {
        long long h = hold > rest - p[d] ? hold : rest - p[d];   /* keep, or buy */
        long long s = hold + p[d];                               /* sell */
        long long r = rest > sold ? rest : sold;                 /* rest or cool down */
        hold = h; sold = s; rest = r;
    }
    return sold > rest ? sold : rest;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Update all states from **yesterday\'s** values. Writing hold first and then using the new hold for sold lets you buy and sell on the same day.',
    },
    {
      t: 'examples',
      items: [
        { title: 'One trade', ask: 'Prices are 5, 2, 6, 1 and 4. You may buy once and sell once later. What is the most you can earn?', work: ['Keep the lowest price so far: 5, 2, 2, 1, 1.', 'Selling each day would earn 0, 0, 4, 0 and 3.'], answer: '4' },
        { title: 'A fee per trade', ask: 'Prices are 1, 4, 3 and 6, and every trade costs a fee of 2. What is the best?', work: ['Two trades: 3 − 2 = 1 and 3 − 2 = 1. Together 2.', 'One long trade: 5 − 2 = 3.'], answer: '3, with one trade' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Traffic lights and lifts', md: 'Machines that are always in one situation and move by fixed rules.' },
        { place: 'Network connections', md: 'A TCP connection moves through named states such as "listen" and "established".' },
        { place: 'Work and rest', md: 'Planning shifts where a day off must follow a night shift.' },
      ],
    },
    { t: 'check', ids: ['dp2-q-sm-states', 'dp2-q-sm-simul', 'dp2-q-sm-unlimited', 'dp2-q-sm-fee', 'dp2-q-sm-k-cost'] },
    {
      t: 'deeper',
      title: 'The whole stock family in one table',
      blocks: [
        {
          t: 'md',
          md: 'Every variant is the same two states, hold and free, with a twist. **Unlimited trades**: hold = max(hold, free − p), free = max(free, hold + p); the answer equals the sum of every rise p[d] − p[d − 1] > 0. **Fee per trade**: subtract it on selling. **Cooldown**: buy only from rest. **k trades**: one hold and one free per trade count. When k ≥ n / 2, k is no limit at all, so use the unlimited version.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'One trade', time: 'O(n)', space: 'O(1)', note: 'cheapest price so far' },
            { op: 'Unlimited, fee, cooldown', time: 'O(n)', space: 'O(1)', note: '2 or 3 states' },
            { op: 'At most k trades', time: 'O(k · n)', space: 'O(k)', note: 'best buy kept as a running maximum' },
          ],
        },
      ],
    },
  ],
}

export const gameDp: Page = {
  id: 'game-dp',
  title: 'Game DP',
  summary: 'Two players, best play. A position is winning if some move leads to a losing one. Grundy numbers add games together.',
  minutes: 23,
  blocks: [
    {
      t: 'md',
      md: 'Nine stones. Each turn, take 1, 3 or 4. Whoever cannot move loses. Do you want to go first? Both players play perfectly, so "hope" is no strategy. We need the truth about every pile size.',
    },
    {
      t: 'why',
      problem: 'Two people take turns, and the other one is trying to beat you. You want to know, before the first move, whether you can **force** a win.',
      first: 'Follow every possible game to its end and see who wins.',
      hurts: 'The same position is reached by many different games, so it is judged again and again. With 3 moves per turn, 20 turns give over 300 crore games.',
      idea: 'Judge **positions**, not games. Start from the smallest one, where the result is plain, and let each bigger one look at the positions it can move to.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Position', md: 'Everything that matters about the game now. Here: how many stones are left.' },
        { term: 'Winning (W)', md: 'The player to move can force a win.' },
        { term: 'Losing (L)', md: 'Whatever the player to move does, the opponent can win.' },
        { term: 'Perfect play', md: 'Both players always make a best move. Nobody hopes for a mistake.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp2-all-games',
      caption: 'Draw all the games, then look at the numbers in the circles.',
    },
    {
      t: 'md',
      md: 'Only five different piles. Judge them from the smallest, one after the other.',
    },
    {
      t: 'steps',
      title: 'The smallest piles, by hand (take 1, 3 or 4)',
      items: [
        { title: '0 stones', md: 'You cannot move, so you lose: L.' },
        { title: '1 stone', md: 'Take it. The opponent faces 0, which is L. So 1 is W.' },
        { title: '2 stones', md: 'You may only take 1, which leaves 1. That is W for the opponent. So 2 is L.' },
        { title: '3 stones', md: 'Take all 3 and leave 0. So 3 is W.' },
        { title: 'The pattern', md: 'Look for a move that hands over an L. If there is one, you win.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp2-win-lose',
      caption: 'W if some move reaches an L. L if every move reaches a W.',
      ask: [{ at: 'decide', nth: 6, q: 'dp2-q-wl-seven' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Must I follow every game to its end?', md: 'No. A pile of 1 is the same situation, whoever took what before.' },
        { ask: 'Which pile can I judge at once?', md: 'The empty one. The player to move cannot move, and loses.' },
        { ask: 'When is a pile good for me?', md: 'When I can hand over a pile that is bad for the other player.' },
        { ask: 'When is it bad?', md: 'When every move hands over a good pile. No clever play can change that.' },
        { ask: 'So what is the method?', md: 'Judge piles from small to large, as winning or losing for the player to move. This is **game DP**.' },
      ],
    },
    {
      t: 'md',
      md: 'A position is **winning** if you can move to a position that is losing **for the opponent**. It is **losing** if every move hands them a win (or there is no move). Positions with fewer stones are decided first. Several piles at once need more than W or L: each position gets a **Grundy number**, the smallest value not reached by any move (the **mex**).',
    },
    {
      t: 'steps',
      title: 'Numbers instead of W and L (take 1, 3 or 4)',
      items: [
        { title: 'Pile 0', md: 'No move at all. Give it the number 0.' },
        { title: 'Pile 1', md: 'It can reach 0. The smallest number it cannot reach is 1.' },
        { title: 'Pile 2 and pile 3', md: '2 reaches only a pile with number 1, so it gets 0. 3 reaches piles with 0 and 0, so it gets 1.' },
        { title: 'Pile 4', md: 'It reaches piles 3, 1 and 0, with numbers 1, 1 and 0. The smallest missing number is 2.' },
        { title: 'Read them', md: '0 means losing. Every other number means winning.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp2-grundy',
      caption: 'g[n] = mex of the g values one move away. g = 0 means losing.',
      ask: [{ at: 'mex', nth: 2, q: 'dp2-q-grundy-three' }],
    },
    {
      t: 'md',
      md: 'When the game has **scores**, store the best score difference for the player to move. Taking an end coin earns its value, then the opponent is ahead by their best on what is left: diff[i][j] = max(a[i] − diff[i + 1][j], a[j] − diff[i][j − 1]).',
    },
    {
      t: 'viz',
      algo: 'dp2-take-ends',
      caption: 'Cell (i, j): how far ahead the player to move ends on coins i..j.',
      ask: [{ at: 'choose', nth: 3, q: 'dp2-q-ends-final' }],
    },
    {
      t: 'idea',
      md: '**Solve from the opponent\'s side.** Your best move is the one that leaves the opponent the worst position. Store values "for the player to move", and the sign flips each turn.',
      points: ['W if a move reaches L', 'Grundy = mex of next values; XOR across piles', 'Score games: best difference, minus the next one'],
    },
    {
      t: 'code',
      title: 'Coins at the ends',
      code: {
        cpp: `long long firstAhead(const vector<long long>& a) {
    int n = a.size();
    vector<vector<long long>> diff(n, vector<long long>(n, 0));
    for (int i = 0; i < n; i++) diff[i][i] = a[i];
    for (int len = 2; len <= n; len++)
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            diff[i][j] = max(a[i] - diff[i + 1][j],     // take the left coin
                             a[j] - diff[i][j - 1]);    // take the right coin
        }
    return diff[0][n - 1];
}`,
        java: `long firstAhead(long[] a) {
    int n = a.length;
    long[][] diff = new long[n][n];
    for (int i = 0; i < n; i++) diff[i][i] = a[i];
    for (int len = 2; len <= n; len++)
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            diff[i][j] = Math.max(a[i] - diff[i + 1][j],   // take the left coin
                                  a[j] - diff[i][j - 1]);  // take the right coin
        }
    return diff[0][n - 1];
}`,
        python: `def first_ahead(a):
    n = len(a)
    diff = [[0] * n for _ in range(n)]
    for i in range(n):
        diff[i][i] = a[i]
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            diff[i][j] = max(a[i] - diff[i + 1][j],    # take the left coin
                             a[j] - diff[i][j - 1])    # take the right coin
    return diff[0][n - 1]`,
        js: `function firstAhead(a) {
  const n = a.length;
  const diff = Array.from({ length: n }, (_, i) => {
    const row = new Array(n).fill(0);
    row[i] = a[i];
    return row;
  });
  for (let len = 2; len <= n; len++)
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      diff[i][j] = Math.max(a[i] - diff[i + 1][j],    // take the left coin
                            a[j] - diff[i][j - 1]);   // take the right coin
    }
  return diff[0][n - 1];
}`,
        c: `long long diff[3001][3001];
long long first_ahead(const long long *a, int n) {
    for (int i = 0; i < n; i++) diff[i][i] = a[i];
    for (int len = 2; len <= n; len++)
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            long long l = a[i] - diff[i + 1][j];         /* take the left coin */
            long long r = a[j] - diff[i][j - 1];         /* take the right coin */
            diff[i][j] = l > r ? l : r;
        }
    return diff[0][n - 1];
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Grabbing the bigger end is not optimal: on 8 15 3 7, taking 8 (bigger than 7) lets the opponent take 15. And a position with no moves is **losing**, not neutral.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Take 1 to 4', ask: 'There are 12 matches, and each player takes 1, 2, 3 or 4. Whoever cannot move loses. What is your first move?', work: ['0 is lost. 1 to 4 are won, because you can leave 0.', '5 is lost: every move leaves 1 to 4. In the same way 10 is lost.', 'From 12 you can leave 10.'], answer: 'take 2' },
        { title: 'Coins at the ends', ask: 'The row is 4, 9, 3. Players take turns taking a coin from either end. By how much does the first player win or lose?', work: ['Take 4: the other takes 9, you get 3. 7 against 9.', 'Take 3: the other takes 9, you get 4. 7 against 9.', 'Both choices uncover the 9.'], answer: 'loses by 2' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Chess endings', md: 'Tables that play the last few pieces perfectly are built backwards from checkmate.' },
        { place: 'Simple board games', md: 'Noughts and crosses can be judged completely this way: perfect play is a draw.' },
        { place: 'Bidding and bargaining', md: 'Working backwards from the last round shows what to offer in the first.' },
      ],
    },
    { t: 'check', ids: ['dp2-q-game-rule', 'dp2-q-game-mex', 'dp2-q-game-xor', 'dp2-q-game-diff', 'dp2-q-game-order'] },
    {
      t: 'deeper',
      title: 'Sprague–Grundy in one paragraph',
      blocks: [
        {
          t: 'md',
          md: 'Any finite game where both players have the same moves (impartial) and the player who cannot move loses behaves exactly like a single Nim pile of size g, its Grundy number. A sum of games (move in exactly one of them each turn) has Grundy number g₁ ⊕ g₂ ⊕ … (XOR). So the first player wins when the XOR is not 0. Moving to a position whose Grundy number is any smaller value is always possible: that is what the mex guarantees.',
        },
        {
          t: 'md',
          md: 'For "take from a set S", the Grundy sequence is eventually periodic, so huge n can be answered by finding the period. Score games with two ends are zero-sum: the first player\'s total is (sum + diff) / 2.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Win / lose, n stones, m moves', time: 'O(n · m)', space: 'O(n)', note: 'smaller piles first' },
            { op: 'Grundy numbers', time: 'O(n · m)', space: 'O(n)', note: 'mex over at most m values' },
            { op: 'Coins at the ends', time: 'O(n²)', space: 'O(n²) or O(n)', note: 'interval state' },
          ],
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'DP II cheatsheet',
  summary: 'Every recurrence of the chapter on one page, with its state, its order and its cost.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: '**Two strings**\n\n| Problem | State | Recurrence | Cost |\n|---|---|---|---|\n| LCS | L[i][j] prefixes | match: 1 + diag; else max(up, left) | O(n · m) |\n| Common substring | S[i][j] ending here | match: 1 + diag; else 0 | O(n · m) |\n| Edit distance | D[i][j] | match: diag; else 1 + min(up, left, diag) | O(n · m) |\n| Wildcard | M[i][j] T/F | *: up or left; ?: diag | O(n · m) |',
    },
    {
      t: 'md',
      md: '**Ranges**\n\n| Problem | State | Recurrence | Cost |\n|---|---|---|---|\n| Palindrome piece | P[i][j] | ends equal and P[i + 1][j − 1] | O(n²) |\n| Longest pal. subseq. | LPS[i][j] | ends equal: 2 + inside; else drop one | O(n²) |\n| Matrix chain, piles | C[i][j] | min over split k | O(n³) |\n| Balloons | B[i][j] | max over last balloon | O(n³) |',
    },
    {
      t: 'md',
      md: '**Prefixes, states and games**\n\n| Problem | State | Recurrence | Cost |\n|---|---|---|---|\n| Word break, fewest cuts | dp[j] prefix | over last piece start i | O(n · L) or O(n²) |\n| k painters | best[p][j] | min max(best[p − 1][i], block) | O(k · n²) |\n| Stocks | hold / sold / rest | from yesterday\'s states | O(n) or O(k · n) |\n| Win / lose, Grundy | W[n], g[n] | W if a move reaches L; mex | O(n · m) |\n| Coins at ends | diff[i][j] | max(a[i] − right, a[j] − left) | O(n²) |',
    },
    {
      t: 'steps',
      title: 'Which shape is it?',
      items: [
        { title: 'Two sequences', md: 'Index both prefixes. Decide by the last letter of each.' },
        { title: 'A range that splits', md: 'Index i..j. Try every split or every last item; fill by length.' },
        { title: 'Cut into pieces', md: 'Index the prefix. Try where the last piece starts.' },
        { title: 'Rules about the past', md: 'Add the fact as a state (holding, trades left, whose turn).' },
      ],
    },
    {
      t: 'code',
      title: 'Interval DP template',
      code: {
        cpp: `for (int len = 1; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        dp[i][j] = base(i, j);
        for (int k = i; k < j; k++)                  // every split
            dp[i][j] = better(dp[i][j], combine(dp[i][k], dp[k + 1][j], i, k, j));
    }`,
        java: `for (int len = 1; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        dp[i][j] = base(i, j);
        for (int k = i; k < j; k++)                  // every split
            dp[i][j] = better(dp[i][j], combine(dp[i][k], dp[k + 1][j], i, k, j));
    }`,
        python: `for length in range(1, n + 1):
    for i in range(n - length + 1):
        j = i + length - 1
        dp[i][j] = base(i, j)
        for k in range(i, j):                        # every split
            dp[i][j] = better(dp[i][j], combine(dp[i][k], dp[k + 1][j], i, k, j))`,
        js: `for (let len = 1; len <= n; len++)
  for (let i = 0; i + len - 1 < n; i++) {
    const j = i + len - 1;
    dp[i][j] = base(i, j);
    for (let k = i; k < j; k++)                      // every split
      dp[i][j] = better(dp[i][j], combine(dp[i][k], dp[k + 1][j], i, k, j));
  }`,
        c: `for (int len = 1; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        dp[i][j] = base(i, j);
        for (int k = i; k < j; k++)                  /* every split */
            dp[i][j] = better(dp[i][j], combine(dp[i][k], dp[k + 1][j], i, k, j));
    }`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      md: 'Before coding, draw a 4 × 4 table on paper and fill three cells by hand. If you cannot say which cells each one reads, the order is not settled yet.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: DP II',
  summary: 'Twenty questions from the whole chapter, mixed kinds.',
  minutes: 25,
  blocks: [
    {
      t: 'md',
      md: 'Answer without looking back. Each explanation names the lesson to revisit.',
    },
    {
      t: 'check',
      title: 'Dynamic programming II: chapter test',
      ids: [
        'dp2-t-lcs', 'dp2-t-lcs-rule', 'dp2-t-substring', 'dp2-t-edit', 'dp2-t-edit-ops', 'dp2-t-wild', 'dp2-t-pal', 'dp2-t-lps',
        'dp2-t-cuts', 'dp2-t-chain', 'dp2-t-int-order', 'dp2-t-burst', 'dp2-t-wb', 'dp2-t-painters', 'dp2-t-stock', 'dp2-t-cooldown',
        'dp2-t-wl', 'dp2-t-grundy', 'dp2-t-ends', 'dp2-t-match',
      ],
    },
  ],
}
