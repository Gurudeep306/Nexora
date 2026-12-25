import type { Page } from '../../../types'

/* Backtracking, lessons 1–4: the template, subsets, permutations, combinations. */

export const chooseExplore: Page = {
  id: 'choose-explore-unchoose',
  title: 'Choose, explore, un-choose',
  summary: 'The one template behind every backtracking search, and the tree it walks.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'You are inside a maze with no map. You can see only the squares next to you. How do you make sure that you find the way out, and never walk the same dead end twice?',
    },
    {
      t: 'why',
      title: 'Why this chapter exists',
      problem: 'Some problems have no clever formula. You need every arrangement, or one that obeys all the rules: a filled sudoku, a clash-free timetable, a way out of a maze.',
      first: 'Build every complete answer first. Then test each one and throw away the bad ones.',
      hurts: 'Most complete answers were already wrong after the first few choices. You still pay to finish every one of them.',
      idea: 'Build the answer **one choice at a time**. The moment it goes wrong, undo the last choice and try the next one. That is backtracking.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Recursion', md: 'A function that calls itself on a smaller part of the job, and stops at a simple case.' },
        { term: 'Choice', md: 'One decision, such as which way to turn or whether a switch is up.' },
        { term: 'Dead end', md: 'A point where no choice left can lead to an answer.' },
        { term: 'Search tree', md: 'A drawing of all the choices: each level is one decision, each branch one option.' },
      ],
    },
    { t: 'viz', algo: 'bk-maze', caption: 'Watch the trail grow, and shrink again at each dead end. Nothing is walked twice.' },
    {
      t: 'md',
      md: '**From the maze to a program.** A lock has 3 switches, each up or down, and you want every setting. Each switch is a fork with two ways. Set one, go on to the next, and come back to flip it. The chapter uses this one move for subsets, orders, teams, queens, sudoku and word puzzles, and ends with cutting the search short.',
    },
    {
      t: 'steps',
      title: 'Two switches, by hand',
      items: [
        { title: 'Set switch 1 to 0', md: 'Then set switch 2 to 0. A full setting: 00. Write it down.' },
        { title: 'Undo only the last choice', md: 'Switch 2 goes from 0 to 1. Write down 01.' },
        { title: 'Switch 2 has no options left', md: 'Go back one more level and change switch 1 to 1.' },
        { title: 'Carry on below it', md: 'Switch 2 is fresh again: 10, then 11. All four settings, each exactly once.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-binary',
      caption: 'Each node is a call. Going down makes a choice; coming back up undoes it.',
      ask: [{ at: 'leaf', nth: 1, q: 'bk-q-binary-next' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'How do I make sure nothing is missed?', md: 'Work in a fixed order. Decide switch 1 first, then 2, then 3, and for each one try 0 before 1.' },
        { ask: 'What do 000 and 001 share?', md: 'The first two decisions. It would be a waste to make them again.' },
        { ask: 'So what should I undo?', md: 'Only the last decision. Everything before it still stands, and I continue from there.' },
        { ask: 'How do I know where to continue?', md: 'Each level remembers which options it has tried. A function call does exactly that by itself.' },
        { ask: 'So what is the method?', md: 'Make a choice, call yourself for the rest, undo the choice, try the next. This is **backtracking**.' },
      ],
    },
    {
      t: 'md',
      md: 'That is **backtracking**: build an answer one choice at a time. After each choice, go deeper. When you come back, **undo** the choice and try the next one. The calls form a tree, the **search tree**: one level per decision, one leaf per complete answer.',
    },
    {
      t: 'idea',
      md: '**Choose, explore, un-choose.** Make a choice, recurse, then undo it so the next choice starts from the same state.',
      points: ['One shared path, changed and restored', 'Depth = number of decisions', 'Leaves = candidate answers'],
    },
    {
      t: 'code',
      title: 'The template',
      code: {
        cpp: `void backtrack(State& s) {
    if (isComplete(s)) { record(s); return; }
    for (auto choice : choicesFor(s)) {
        if (!allowed(s, choice)) continue;   // a rule says no
        apply(s, choice);                    // choose
        backtrack(s);                        // explore
        undo(s, choice);                     // un-choose
    }
}`,
        java: `void backtrack(State s) {
    if (isComplete(s)) { record(s); return; }
    for (Choice c : choicesFor(s)) {
        if (!allowed(s, c)) continue;        // a rule says no
        apply(s, c);                         // choose
        backtrack(s);                        // explore
        undo(s, c);                          // un-choose
    }
}`,
        python: `def backtrack(s):
    if is_complete(s):
        record(s); return
    for c in choices_for(s):
        if not allowed(s, c):
            continue                         # a rule says no
        apply(s, c)                          # choose
        backtrack(s)                         # explore
        undo(s, c)                           # un-choose`,
        js: `function backtrack(s) {
  if (isComplete(s)) { record(s); return; }
  for (const c of choicesFor(s)) {
    if (!allowed(s, c)) continue;            // a rule says no
    apply(s, c);                             // choose
    backtrack(s);                            // explore
    undo(s, c);                              // un-choose
  }
}`,
        c: `void backtrack(State *s) {
    if (is_complete(s)) { record(s); return; }
    for (int c = 0; c < num_choices(s); c++) {
        if (!allowed(s, c)) continue;        /* a rule says no */
        apply(s, c);                         /* choose */
        backtrack(s);                        /* explore */
        undo(s, c);                          /* un-choose */
    }
}`,
      },
    },
    {
      t: 'md',
      md: 'Rules make it powerful. Here no two 1s may touch. The search simply never tries a 1 after a 1, so every string below that point is never built.',
    },
    {
      t: 'steps',
      title: 'Three 0/1 places, and no two 1s may touch',
      items: [
        { title: 'Begin with 0, then 0', md: 'Both endings are fine: 000 and 001.' },
        { title: 'Back to 0, then 1', md: 'Now the third place may not be 1. Only 010.' },
        { title: 'Back to the first place: 1', md: 'The second place may not be 1, so it is 0. Then 100 and 101.' },
        { title: 'Never touched', md: '110, 111 and 011 were not built and then thrown away. They were never built.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-no-adjacent',
      caption: 'Faded nodes are choices refused by the rule. Their whole subtree is skipped.',
      ask: [{ at: 'skip', nth: 1, q: 'bk-q-noadj-count' }],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Forgetting the **un-choose** step is the classic bug: the path keeps old choices and later answers come out wrong. If you record an answer, record a **copy**, because the path keeps changing.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Getting dressed', ask: 'You have 2 shirts, 3 trousers and 2 pairs of shoes. How many outfits are there, and how many nodes does the search tree have?', work: ['One level per decision: 2 shirts, then 2 × 3 = 6, then 6 × 2 = 12 outfits.', 'Count every level, with the empty start: 1 + 2 + 6 + 12.'], answer: '12 outfits, 21 nodes' },
        { title: 'A two-wheel lock', ask: 'Each wheel shows 1, 2 or 3. You remember that the two digits add up to 4. Which settings are left?', work: ['Choose 1: the second wheel must be 3.', 'Undo, choose 2: it must be 2.', 'Undo, choose 3: it must be 1.'], answer: '13, 22 and 31' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Puzzles', md: 'Sudoku, crosswords and mazes are solved by trying, getting stuck and stepping back.' },
        { place: 'Timetables', md: 'Place one class, then the next. If a teacher clashes, move the last class placed.' },
        { place: 'Text search with patterns', md: 'Many regular-expression engines try one way to match, then back up and try another.' },
      ],
    },
    { t: 'check', ids: ['bk-q-template-order', 'bk-q-tree-size', 'bk-q-copy-bug', 'bk-q-backtrack-vs-brute'] },
    {
      t: 'deeper',
      title: 'Counting the work in a search tree',
      blocks: [
        {
          t: 'md',
          md: 'The running time is (number of nodes) × (work per node). With b choices per level and depth d, the full tree has 1 + b + b² + … + b^d nodes, which is under 2·b^d when b ≥ 2. So all binary strings of length n cost O(2ⁿ · n) if each leaf is printed in O(n).\n\nRules shrink the tree. With no two 1s together, a string of length n ends in 0 (any valid string of length n − 1 before it) or in 01 (any valid string of length n − 2). So the count is F(n) = F(n − 1) + F(n − 2), the Fibonacci numbers, about 1.618ⁿ instead of 2ⁿ. The search visits only valid prefixes, so its cost follows the smaller count.',
        },
        {
          t: 'md',
          md: '**Backtracking vs brute force.** Brute force builds every complete candidate and then tests it. Backtracking tests **partial** candidates: as soon as a prefix breaks a rule, the whole subtree under it is dropped. Both are exhaustive; backtracking is never slower and often exponentially faster.\n\n**Recursion depth.** The call stack holds one frame per level, so depth d costs O(d) extra memory, plus the path itself.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'All binary strings of length n', time: 'O(2ⁿ · n)', space: 'O(n)', note: 'n to print each leaf' },
            { op: 'No two adjacent 1s', time: 'O(F(n + 2) · n)', space: 'O(n)', note: 'F = Fibonacci, about 1.618ⁿ' },
          ],
        },
      ],
    },
  ],
}

export const subsets: Page = {
  id: 'subsets',
  title: 'Subsets',
  summary: 'Two ways to list all 2ⁿ subsets, and how to skip repeats when values repeat.',
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: 'A pizza shop has 3 toppings. A customer may pick any set of them, even none. How many different pizzas are there, and how would a program list them all?',
    },
    {
      t: 'why',
      problem: 'You have some items, and any selection of them is allowed: some, all or none. You want to go through every selection and miss nothing.',
      first: 'Write selections down as they come to mind: plain, onion, corn, onion and corn…',
      hurts: 'Without a system you repeat some and forget others. With 10 toppings there are 1,024 pizzas, and nobody can see which one is missing.',
      idea: 'Stop thinking about whole selections. Go through the **items**, one by one, and ask each the same question: in or out?',
    },
    {
      t: 'terms',
      items: [
        { term: 'Set', md: 'A collection of different things, where the order does not matter.' },
        { term: 'Subset', md: 'Any selection from a set. The empty selection and the full set both count.' },
        { term: '{}', md: 'The empty subset: nothing chosen.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-pizza-menu',
      caption: 'Watch the menu double. Which pizzas are copied each time?',
    },
    {
      t: 'md',
      md: 'The menu grew by one question per topping. Ask those questions yourself.',
    },
    {
      t: 'steps',
      title: 'Order the pizza yourself',
      items: [
        { title: 'Onion: yes or no?', md: 'Two ways to begin.' },
        { title: 'Corn: yes or no?', md: 'Each of the two beginnings splits again. Four so far.' },
        { title: 'Olives: yes or no?', md: 'Each splits once more: 2 × 2 × 2 = 8 pizzas.' },
        { title: 'Why none is missed or repeated', md: 'Three answers describe one pizza. Change any single answer and it is a different pizza.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-subsets',
      caption: 'One level per topping. Left: leave it out. Right: put it in. Each leaf is one subset.',
      ask: [{ at: 'leaf', nth: 2, q: 'bk-q-subsets-next' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Why do I lose track when I write pizzas as they come?', md: 'I look at whole pizzas. There is no order in which one follows another.' },
        { ask: 'What is the smallest decision?', md: 'One topping: in or out. It has only two answers.' },
        { ask: 'What is left after deciding onion?', md: 'The same question for corn and olives. It is the same whether onion is in or out.' },
        { ask: 'So what is the method?', md: 'Go through the items one by one. Try "out", then "in", and leave the rest to the next level. That lists all **subsets**.' },
      ],
    },
    {
      t: 'md',
      md: 'Each element is either in or out: 2 choices, n times, so **2ⁿ subsets**. The same list comes from a second shape: each call records its subset, then tries every **later** element as the next one to add. Every node is an answer, and "later only" means each subset is built in one order.',
    },
    {
      t: 'viz',
      algo: 'bk-subsets-loop',
      caption: 'Every node is recorded. The next element always comes after the last one added.',
      ask: [{ at: 'record', nth: 3, q: 'bk-q-subsets-loop' }],
    },
    {
      t: 'idea',
      md: 'A subset is a yes/no decision per element. Either branch twice per element, or loop over the next element to add from a **start** index.',
      points: ['2ⁿ subsets, O(n) to copy each', 'start index stops reordered repeats', 'Every node is an answer in the loop form'],
    },
    {
      t: 'code',
      title: 'All subsets (loop form)',
      code: {
        cpp: `void go(const vector<int>& a, int start, vector<int>& cur, vector<vector<int>>& out) {
    out.push_back(cur);                     // every node is a subset
    for (int i = start; i < (int)a.size(); i++) {
        cur.push_back(a[i]);
        go(a, i + 1, cur, out);
        cur.pop_back();
    }
}`,
        java: `static void go(int[] a, int start, List<Integer> cur, List<List<Integer>> out) {
    out.add(new ArrayList<>(cur));          // every node is a subset
    for (int i = start; i < a.length; i++) {
        cur.add(a[i]);
        go(a, i + 1, cur, out);
        cur.remove(cur.size() - 1);
    }
}`,
        python: `def go(a, start, cur, out):
    out.append(cur[:])                      # every node is a subset
    for i in range(start, len(a)):
        cur.append(a[i])
        go(a, i + 1, cur, out)
        cur.pop()`,
        js: `function go(a, start, cur, out) {
  out.push([...cur]);                       // every node is a subset
  for (let i = start; i < a.length; i++) {
    cur.push(a[i]);
    go(a, i + 1, cur, out);
    cur.pop();
  }
}`,
        c: `void go(const int *a, int n, int start, int *cur, int len) {
    print_list(cur, len);                   /* every node is a subset */
    for (int i = start; i < n; i++) {
        cur[len] = a[i];
        go(a, n, i + 1, cur, len + 1);
    }
}`,
      },
    },
    {
      t: 'md',
      md: 'With repeated values, say 1 2 2, both 2s would give {1, 2}. **Sort first**, then in one loop skip a value equal to the one just tried at that level.',
    },
    {
      t: 'steps',
      title: 'Handfuls from 1 2 2',
      items: [
        { title: 'Start with 1', md: 'Then add a 2: {1}, {1, 2}.' },
        { title: 'Use the other 2 instead?', md: 'It gives {1, 2} again. At this level the second 2 is skipped.' },
        { title: 'Go deeper from {1, 2}', md: 'Here the second 2 is a new choice: {1, 2, 2}.' },
        { title: 'Start with 2', md: '{2} and {2, 2}. With the empty one, that is 6 and not 8.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-subsets-dup',
      caption: 'A faded node is the second 2 tried at the same level: it would repeat a whole subtree.',
      ask: [{ at: 'record', nth: 2, q: 'bk-q-subsets-dup' }],
    },
    {
      t: 'callout',
      kind: 'tip',
      md: 'The skip rule is `i > start and a[i] == a[i − 1]`. It is `i > start`, not `i > 0`: deeper calls may still take the second 2 **after** the first, which is how {2, 2} is made.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Sandwich bar', ask: 'There are 4 fillings, and a sandwich needs at least one. How many sandwiches are possible?', work: ['Each filling is in or out: 2 × 2 × 2 × 2 = 16.', 'One of these has nothing in it, and it does not count.'], answer: '15' },
        { title: 'Coins in a pocket', ask: 'You hold two ₹5 coins and one ₹10 coin. How many different handfuls can you take out, counting the empty one?', work: ['₹5 coins look alike, so only their number matters: 0, 1 or 2.', 'The ₹10 coin is in or out.', '3 × 2 = 6.'], answer: '6' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Feature switches', md: 'Testing an app with every mix of its on/off settings means going through all subsets.' },
        { place: 'Packing', md: 'Which items go in the bag? Every possible bag is a subset of the items.' },
        { place: 'Teams of any size', md: 'Every group that can be formed from a class, large or small.' },
      ],
    },
    { t: 'check', ids: ['bk-q-subsets-count', 'bk-q-subsets-dup-rule', 'bk-q-bitmask', 'bk-q-subsets-fill', 'bk-q-subsets-size'] },
    {
      t: 'deeper',
      title: 'Bitmasks, and why the skip rule is exactly right',
      blocks: [
        {
          t: 'md',
          md: '**Bitmasks.** For n ≤ 20 or so, subsets are the numbers 0 … 2ⁿ − 1: bit i says whether element i is in. A loop `for mask in 0 … 2ⁿ − 1` lists them without recursion, and `mask & (1 << i)` tests membership. Backtracking wins once rules can cut subtrees early, which a plain mask loop cannot do.',
        },
        {
          t: 'md',
          md: '**Why the duplicate rule works.** Group equal values into runs. A subset is decided by **how many** copies of each value it takes. With the rule, a run of value v is only ever entered at its first copy, then (one level deeper) its second, and so on: the copies taken are always a prefix of the run. So each count 0, 1, …, r gives exactly one branch, and every distinct subset is built exactly once. The number of distinct subsets is the product of (rᵢ + 1) over the runs.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'All subsets', time: 'O(2ⁿ · n)', space: 'O(n) besides the output' },
            { op: 'Distinct subsets (sorted, skip rule)', time: 'O(n log n + answers · n)', space: 'O(n)' },
          ],
        },
      ],
    },
  ],
}

export const permutations: Page = {
  id: 'permutations',
  title: 'Permutations',
  summary: 'Every order of n items: with a used[] array, by swapping in place, and without repeats.',
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: 'Three friends line up for a photo. Who stands first, second, third? Every different order is a different photo. How many photos, and how do we list them all?',
    },
    {
      t: 'why',
      problem: 'The same things in a different order can be a different answer: a photo line, a delivery round, the letters of a password. You need every order.',
      first: 'Start with one order and keep swapping things around until nothing new appears.',
      hurts: 'You cannot tell when you are finished, and the number is shocking. 10 people can stand in 36,28,800 orders.',
      idea: 'Fill the **places** from the left. For each place, try everyone who is still free. When you come back, set that person free again.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Permutation', md: 'One particular order of all the items.' },
        { term: 'n!, "n factorial"', md: 'n × (n − 1) × … × 1. For 4 it is 4 × 3 × 2 × 1 = 24.' },
        { term: 'used[]', md: 'A list of yes/no flags that says which items are already placed.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-photo-line',
      caption: 'Each new friend looks for gaps. Count the gaps, and you count the lines.',
    },
    {
      t: 'md',
      md: 'That picture adds friends one at a time. A program finds it easier to fill the places one at a time.',
    },
    {
      t: 'steps',
      title: 'Asha, Ravi and Meena line up',
      items: [
        { title: 'First place', md: 'Any of the 3 can stand here. Say Asha.' },
        { title: 'Second place', md: 'Asha is taken, so 2 are free. Say Ravi.' },
        { title: 'Third place', md: 'Only Meena is left. First photo: Asha, Ravi, Meena.' },
        { title: 'Step back', md: 'Meena steps out, then Ravi. Now Meena takes second place and Ravi third. Asha never moved.' },
        { title: 'Count', md: '3 × 2 × 1 = 6 photos.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-perm',
      caption: 'Each level fills one position with an element not used yet.',
      ask: [{ at: 'leaf', nth: 1, q: 'bk-q-perm-next' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'What do I decide first?', md: 'Not "which line", but "who stands in place 1". There are only 3 answers.' },
        { ask: 'What changes for place 2?', md: 'One friend is gone. The question is the same, with fewer people.' },
        { ask: 'What must I remember, then?', md: 'Only who is already placed. One tick per person is enough.' },
        { ask: 'What happens when I come back?', md: 'I must remove the tick, or the next line would miss that person.' },
        { ask: 'So what is the method?', md: 'Fill place after place with anyone not ticked, and untick on the way back. That lists all **permutations**.' },
      ],
    },
    {
      t: 'md',
      md: 'n choices for the first place, n − 1 for the next, and so on: **n! orders**. A `used[]` flag per element says what is still free. A second way needs no flags: position k swaps in each element from k onwards, recurses, then **swaps back**.',
    },
    {
      t: 'viz',
      algo: 'bk-perm-swap',
      caption: 'Cells before k are fixed. Every swap is undone on the way back.',
      ask: [{ at: 'leaf', nth: 2, q: 'bk-q-perm-swap' }],
    },
    {
      t: 'idea',
      md: 'Fill positions one at a time with any element still free, then free it again on the way back.',
      points: ['n! leaves, n levels', 'used[] or in-place swaps', 'Swap back exactly what you swapped'],
    },
    {
      t: 'code',
      title: 'All permutations (used[] form)',
      code: {
        cpp: `void go(const vector<int>& a, vector<bool>& used, vector<int>& path, vector<vector<int>>& out) {
    if (path.size() == a.size()) { out.push_back(path); return; }
    for (int i = 0; i < (int)a.size(); i++) {
        if (used[i]) continue;
        used[i] = true; path.push_back(a[i]);
        go(a, used, path, out);
        path.pop_back(); used[i] = false;
    }
}`,
        java: `static void go(int[] a, boolean[] used, List<Integer> path, List<List<Integer>> out) {
    if (path.size() == a.length) { out.add(new ArrayList<>(path)); return; }
    for (int i = 0; i < a.length; i++) {
        if (used[i]) continue;
        used[i] = true; path.add(a[i]);
        go(a, used, path, out);
        path.remove(path.size() - 1); used[i] = false;
    }
}`,
        python: `def go(a, used, path, out):
    if len(path) == len(a):
        out.append(path[:]); return
    for i in range(len(a)):
        if used[i]:
            continue
        used[i] = True; path.append(a[i])
        go(a, used, path, out)
        path.pop(); used[i] = False`,
        js: `function go(a, used, path, out) {
  if (path.length === a.length) { out.push([...path]); return; }
  for (let i = 0; i < a.length; i++) {
    if (used[i]) continue;
    used[i] = true; path.push(a[i]);
    go(a, used, path, out);
    path.pop(); used[i] = false;
  }
}`,
        c: `void go(const int *a, int n, int *used, int *path, int len) {
    if (len == n) { print_list(path, n); return; }
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        used[i] = 1; path[len] = a[i];
        go(a, n, used, path, len + 1);
        used[i] = 0;
    }
}`,
      },
    },
    {
      t: 'md',
      md: 'With 1 1 2, swapping the two 1s gives the same order twice. Sort, then place a copy only if the copy before it is **already used**: copies always go down in their original order.',
    },
    {
      t: 'steps',
      title: 'Orders of 1 1 2',
      items: [
        { title: 'Call the twins 1a and 1b', md: '1a 1b 2 and 1b 1a 2 look the same on paper.' },
        { title: 'Make a rule for twins', md: '1b may be used only after 1a.' },
        { title: 'Now list', md: '1 1 2, then 1 2 1, then 2 1 1.' },
        { title: 'Count', md: '3 orders. Without the rule there would be 6, each one twice.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-perm-dup',
      caption: 'A faded node is a copy placed before its twin: it would repeat orders already made.',
      ask: [{ at: 'skip', nth: 1, q: 'bk-q-perm-dup' }],
    },
    {
      t: 'examples',
      items: [
        { title: 'Bookshelf', ask: 'Four different books go on a shelf, and the maths book must be first. How many orders are there?', work: ['Place 1 is fixed: one way.', 'The other three books fill three places: 3 × 2 × 1.'], answer: '6' },
        { title: 'Letters of SEE', ask: 'How many different words, with or without a meaning, can you make from S, E and E?', work: ['Only the place of S matters, because the two Es look alike.', 'S can stand 1st, 2nd or 3rd: SEE, ESE, EES.'], answer: '3' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Delivery rounds', md: 'The best round for a few stops can be found by trying every order of the stops.' },
        { place: 'Machine jobs', md: 'When changing from one job to another takes time, the order of the jobs changes the total.' },
        { place: 'Word games', md: 'Every arrangement of your letters, checked against a dictionary.' },
      ],
    },
    { t: 'check', ids: ['bk-q-perm-count', 'bk-q-perm-dup-rule', 'bk-q-perm-swap-back', 'bk-q-perm-multiset'] },
    {
      t: 'deeper',
      title: 'Counting orders with repeats, and the next permutation',
      blocks: [
        {
          t: 'md',
          md: '**With repeats.** If value vᵢ appears rᵢ times, the number of distinct orders is n! / (r₁! · r₂! · …). Each distinct order corresponds to r₁! · r₂! · … orders of labelled copies, and the rule "copies in their original order" keeps exactly one of them.\n\n**Lexicographic order.** The used[] form on a sorted array produces permutations in dictionary order. The swap form does not (after 2 3 1 it gives 3 2 1, then 3 1 2).',
        },
        {
          t: 'md',
          md: '**Next permutation without recursion.** From the right, find the first i with a[i] < a[i + 1]. If none, this is the last order. Otherwise swap a[i] with the rightmost element bigger than it, then reverse a[i + 1 …]. This takes O(n) and also handles repeats. C++ has it as `std::next_permutation`.\n\n**Cost.** n! leaves, each copied in O(n): O(n · n!) time. n = 10 gives 3.6 million orders, fine; n = 13 gives 6 billion, not.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'All permutations', time: 'O(n · n!)', space: 'O(n) besides the output' },
            { op: 'Distinct permutations', time: 'O(n · answers) after sorting', space: 'O(n)' },
            { op: 'Next permutation (one step)', time: 'O(n)', space: 'O(1)' },
          ],
        },
      ],
    },
  ],
}

export const combinations: Page = {
  id: 'combinations',
  title: 'Combinations and target sums',
  summary: 'Choose k of n, and pick numbers that add up to a target, with or without reuse.',
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: 'A team of 3 must be picked from 5 players. The order does not matter: Asha, Ravi, Meena is the same team as Meena, Asha, Ravi. How do we list each team exactly once?',
    },
    {
      t: 'why',
      problem: 'Now the order must **not** matter. A team is the same team, whoever is named first. You want each team once.',
      first: 'List every order, as in the last lesson, and strike out the repeats at the end.',
      hurts: 'Every team of 3 turns up 6 times. For 11 players out of 15, you would write each team nearly 4 crore times to keep one.',
      idea: 'Agree on one official way to write each team: **in increasing order**. If you only ever pick a later player than the last one, a repeat can never be written.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Combination', md: 'A selection of a fixed size, where the order does not matter.' },
        { term: 'Start index', md: 'The first item the next pick is allowed to use. Everything before it is closed.' },
        { term: 'Target', md: 'The exact total the chosen numbers must add up to.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-team-twice',
      caption: 'Look at which half of the table is new, and what the new pairs have in common.',
    },
    {
      t: 'md',
      md: 'The new half has a simple pattern: the second number is always larger. Use it as a rule.',
    },
    {
      t: 'steps',
      title: 'Pick 2 of 4 players, by hand',
      items: [
        { title: 'Begin with 1', md: 'The partner must be later: 1 2, 1 3, 1 4.' },
        { title: 'Begin with 2', md: 'Only later players: 2 3, 2 4. The pair 2 1 is never written, because 1 2 already stands for it.' },
        { title: 'Begin with 3', md: '3 4.' },
        { title: 'Begin with 4', md: 'Nobody is later, so there is no team here. We could have stopped one step earlier.' },
        { title: 'Count', md: '6 teams, and no repeats to strike out.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-comb',
      caption: 'Numbers are picked in increasing order. The loop stops once too few numbers remain.',
      ask: [{ at: 'cut', nth: 1, q: 'bk-q-comb-count' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Why does every team appear several times?', md: 'Because 1 2 and 2 1 are different orders of the same team.' },
        { ask: 'Can I remove repeats at the end?', md: 'Yes, but then I have already paid for writing them.' },
        { ask: 'Can I make a repeat impossible?', md: 'Yes: agree on one way to write each team, smallest number first.' },
        { ask: 'What does each step need to know?', md: 'Only the last number picked. The next pick must be larger.' },
        { ask: 'So what is the method?', md: 'Pick in increasing order, starting each time after the last pick. That lists all **combinations**, each once.' },
      ],
    },
    {
      t: 'md',
      md: 'Picking in **increasing order** builds each set once. A **bound** cuts dead branches: with `need` places left, the next pick can be at most `n − need + 1`, or the numbers run out. A target sum works the same way. Sorted candidates let the loop **break** as soon as one is too big.',
    },
    {
      t: 'steps',
      title: 'Make 6 from 2, 3 and 4, each as often as you like',
      items: [
        { title: 'Start with 2', md: '4 is left. 2 again leaves 2, and one more 2 finishes: 2 + 2 + 2.' },
        { title: 'Back to 2, now try 4', md: '2 + 4 = 6. Done.' },
        { title: 'Start with 3', md: '3 is left: 3 + 3. We do not go back to 2, because 3 + 2 was covered from 2.' },
        { title: 'Start with 4', md: '2 is left, but only 4 or larger may follow. Too big, so stop. Three ways.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-comb-sum',
      caption: 'Each node shows what is left to make. A faded node was too big, so the loop stopped there.',
      ask: [{ at: 'leaf', nth: 1, q: 'bk-q-comb-sum-other' }],
    },
    {
      t: 'idea',
      md: 'Combinations are subsets of a fixed size. Pass a **start** index so picks go in one order, and stop each loop as soon as nothing later can work.',
      points: ['Reuse allowed: recurse with i', 'Each once: recurse with i + 1', 'Sorted input lets you break, not just skip'],
    },
    {
      t: 'code',
      title: 'Combination sum (reuse allowed)',
      code: {
        cpp: `void go(const vector<int>& c, int start, int left, vector<int>& cur, vector<vector<int>>& out) {
    if (left == 0) { out.push_back(cur); return; }
    for (int i = start; i < (int)c.size() && c[i] <= left; i++) {   // c is sorted
        cur.push_back(c[i]);
        go(c, i, left - c[i], cur, out);    // i: may use c[i] again
        cur.pop_back();
    }
}`,
        java: `static void go(int[] c, int start, int left, List<Integer> cur, List<List<Integer>> out) {
    if (left == 0) { out.add(new ArrayList<>(cur)); return; }
    for (int i = start; i < c.length && c[i] <= left; i++) {   // c is sorted
        cur.add(c[i]);
        go(c, i, left - c[i], cur, out);    // i: may use c[i] again
        cur.remove(cur.size() - 1);
    }
}`,
        python: `def go(c, start, left, cur, out):      # c is sorted
    if left == 0:
        out.append(cur[:]); return
    for i in range(start, len(c)):
        if c[i] > left:
            break
        cur.append(c[i])
        go(c, i, left - c[i], cur, out)     # i: may use c[i] again
        cur.pop()`,
        js: `function go(c, start, left, cur, out) {   // c is sorted
  if (left === 0) { out.push([...cur]); return; }
  for (let i = start; i < c.length && c[i] <= left; i++) {
    cur.push(c[i]);
    go(c, i, left - c[i], cur, out);        // i: may use c[i] again
    cur.pop();
  }
}`,
        c: `void go(const int *c, int n, int start, int left, int *cur, int len) {   /* c is sorted */
    if (left == 0) { print_list(cur, len); return; }
    for (int i = start; i < n && c[i] <= left; i++) {
        cur[len] = c[i];
        go(c, n, i, left - c[i], cur, len + 1);   /* i: may use c[i] again */
    }
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Looping from 0 instead of `start` lists 2 + 2 + 3 and 3 + 2 + 2 as different answers. The start index is what turns orders into sets.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Fruit salad', ask: 'You choose 2 of 5 fruits. How many salads are there?', work: ['With fruit 1, there are 4 later partners.', 'With fruit 2 there are 3, then 2, then 1.', '4 + 3 + 2 + 1 = 10.'], answer: '10' },
        { title: 'Stamps', ask: 'Stamps cost ₹2, ₹3 and ₹5. In how many ways can you put exactly ₹8 on a letter?', work: ['Start with 2: 2 + 2 + 2 + 2 and 2 + 3 + 3.', 'Start with 3, never going back to 2: 3 + 5.', 'Start with 5: 3 is left, but only 5 may follow.'], answer: '3 ways' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Team selection', md: 'Every possible team of 11 from a squad, each listed once.' },
        { place: 'Paying an exact amount', md: 'Which notes and coins add up to exactly this bill?' },
        { place: 'Test design', md: 'Checking every pair of settings, when testing all settings together would take too long.' },
      ],
    },
    { t: 'check', ids: ['bk-q-comb-bound', 'bk-q-reuse-index', 'bk-q-comb-sum-count', 'bk-q-break-vs-continue'] },
    {
      t: 'deeper',
      title: 'How big are these trees?',
      blocks: [
        {
          t: 'md',
          md: '**Combinations.** There are C(n, k) = n! / (k! (n − k)!) leaves. With the bound, every node lies on a path to some leaf, so the tree has at most k · C(n, k) + 1 nodes and the whole search is O(k · C(n, k)). Without the bound, a node can start a branch that has too few numbers left, and many such dead branches appear when k is close to n.\n\n**Target sums.** With reuse, a sum of T made from candidates at least m deep goes at most T / m levels down. The number of answers can still grow exponentially in T, so these problems keep T small (LeetCode keeps it at most 40 or 500).',
        },
        {
          t: 'md',
          md: '**Counting instead of listing.** If only the **number** of combinations is asked, do not backtrack: the count of ways to make each total fills a table in O(n · T). That is the coin-change DP of the next chapter. Backtracking is for when every answer must be written out.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'C(n, k) combinations with the bound', time: 'O(k · C(n, k))', space: 'O(k)' },
            { op: 'Combination sum (listing)', time: 'exponential in T / min', space: 'O(T / min) depth' },
            { op: 'Only the count of ways', time: 'O(n · T) with DP', space: 'O(T)' },
          ],
        },
      ],
    },
  ],
}
