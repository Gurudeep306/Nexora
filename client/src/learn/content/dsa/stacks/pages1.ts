import type { Page } from '../../../types'

/* ═══════════════════════════════ 1. The stack ═══════════════════════════════ */

export const lifo: Page = {
  id: 'lifo',
  title: 'The stack: last in, first out',
  summary: 'Push, pop and top at one end, all O(1). An array or a list underneath, two stacks in one array, and replaying a pop order.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `
        You press Undo three times in an editor. Which change disappears first? The one you made last. A pile of plates works the same way: you can only take the top one. That pile is a **stack**.
      `,
    },
    {
      t: 'why',
      problem: 'An editor must take back your last 100 changes, one for each press of Undo, and always the newest one first.',
      first: 'Keep all changes in a list and search it for the newest one by its time.',
      hurts: 'With 10,000 changes, each Undo looks at 10,000 entries. Yet the answer is always the same one: the entry you added last.',
      idea: 'If the newest is always wanted first, put it where you can reach it at once, and **never touch the ones below**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Stack', md: 'A collection where you add and remove at one end only.' },
        { term: 'Top', md: 'That end. It is the only item you can see.' },
        { term: 'Push and pop', md: 'Put an item on the top. Take the top item off.' },
        { term: 'LIFO', md: 'Last in, first out: the rule of a stack.' },
      ],
    },
    {
      t: 'viz',
      algo: 'stk-story-undo',
      caption: 'An editor with an undo stack. Each edit is pushed. Undo pops the newest edit and takes back exactly that one.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Which change do I need next?', md: 'Always the newest one that is still there. Never the 5th, never the oldest.' },
        { ask: 'Where should the newest one be?', md: 'At a place I can reach without searching. So always at the same end.' },
        { ask: 'And after it is taken?', md: 'The one before it must become reachable. If each new one is put on top of the older ones, that happens by itself.' },
        { ask: 'What may I forbid, then?', md: 'Touching anything below the top. Because nobody needs it, forbidding it costs nothing and every step is one move.' },
        { ask: 'So what is the structure?', md: 'One end for everything: add on top, take from the top. **Last in, first out**: a **stack**.' },
      ],
    },
    {
      t: 'md',
      md: `## Your programs already use one

When \`main\` calls \`bill\`, and \`bill\` calls \`tax\`, then \`tax\` must finish before \`bill\` can go on, and \`bill\` before \`main\`. The computer keeps these waiting functions on the **call stack**. That is also why endless recursion ends in a "stack overflow": the pile grew too tall.`,
    },
    {
      t: 'steps',
      title: 'push 4, push 9, top, pop, push 2',
      items: [
        { title: 'push 4', md: 'The stack is 4. The top is 4.' },
        { title: 'push 9', md: 'The stack is 4 9. The 4 is now covered.' },
        { title: 'top', md: 'Look: 9. Nothing changes.' },
        { title: 'pop', md: '9 leaves, and 4 is the top again. An empty stack has nothing to give, so always check first.' },
        { title: 'push 2', md: 'The stack is 4 2.' },
      ],
    },
    {
      t: 'viz',
      algo: 'stk-ops',
      ask: [{ at: 'push', nth: 4, q: 'stk-q-ask-pops' }],
      caption: 'Watch the top: every push and every pop happens there, and nothing below it ever moves.',
    },
    {
      t: 'idea',
      md: '**A stack only touches its top.** So push, pop and top are each O(1).',
      points: ['Last in, first out (LIFO)', 'Check for empty before pop or top', 'An array’s end makes a perfect top'],
    },
    {
      t: 'code',
      title: 'A stack on a dynamic array',
      code: {
        cpp: `vector<int> st;
st.push_back(x);                 // push
int top = st.back();             // top (check !st.empty() first)
st.pop_back();                   // pop
bool empty = st.empty();
// std::stack<int> wraps exactly this`,
        java: `ArrayDeque<Integer> st = new ArrayDeque<>();
st.push(x);                      // push
int top = st.peek();             // top (null if empty)
st.pop();                        // pop
boolean empty = st.isEmpty();
// prefer ArrayDeque over the old Stack class`,
        python: `st = []
st.append(x)                     # push
top = st[-1]                     # top (check st first)
st.pop()                         # pop
empty = not st`,
        js: `const st = [];
st.push(x);                      // push
const top = st[st.length - 1];   // top
st.pop();                        // pop
const empty = st.length === 0;`,
        c: `int st[MAXN], size = 0;
st[size++] = x;                  // push
int top = st[size - 1];          // top (check size > 0 first)
size--;                          // pop
int empty = size == 0;`,
      },
    },
    {
      t: 'md',
      md: `
        ## Two stacks, one array

        Give each stack half an array and one can overflow while the other half sits empty. Instead, let them grow **toward each other** from the two ends. They are full only when the tops meet.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-two-stacks',
      caption: 't1 moves right, t2 moves left. FULL appears only when no cell at all is free.',
    },
    {
      t: 'md',
      md: `
        ## Could this order come out?

        Push 1 to 5 in order, popping whenever you like. Can they come off as 4 5 3 2 1? Replay it: pop the moment the top is the value wanted next. Each choice is forced, so the replay decides.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-validate-seq',
      caption: 'Pop as soon as the top is wanted; push otherwise. Getting stuck means the order is impossible.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Books in a box',
          ask: 'You pack A, B, C, take one out, pack D, take two out. In which order do they come out?',
          work: ['A B C, and C leaves.', 'A B D, and D leaves.', 'Then B leaves.'],
          answer: 'C, D, B; book A is still inside',
        },
        {
          title: 'Functions that call each other',
          ask: 'main calls f, f calls g, g finishes, f calls h. What lies on the stack now?',
          work: ['main, f, g.', 'g finishes and leaves: main, f.', 'h comes on top.'],
          answer: 'main, f, h, with h on top',
        },
        {
          title: 'Is this order possible?',
          ask: 'Push 1 2 3 in this order. Can they come out as 3 1 2?',
          work: ['To give 3 first, 1 and 2 must already be inside.', '2 lies above 1.', 'So 2 must leave before 1.'],
          answer: 'no',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Undo', md: 'Each change is pushed; Undo pops one.' },
        { place: 'The browser’s Back button', md: 'Opening a page puts the old one on top of the history.' },
        { place: 'Function calls', md: 'Every running program has a call stack, and debuggers show it to you.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'How to spot a stack problem',
      md: 'Ask: "What do I need to look at next, the oldest thing or the newest?" If it is always the **newest unfinished** thing, use a stack.',
    },
    {
      t: 'md',
      md: `**The road through this chapter.** Brackets and expressions show the plain stack at work. Then comes a sharper idea, the **monotonic stack**, which finds the nearest bigger or smaller value and solves histograms, rain water and many more.`,
    },
    {
      t: 'check',
      ids: ['stk-q-lifo-cost', 'stk-q-lifo-trace', 'stk-q-two-full', 'stk-q-validate', 'stk-q-undo'],
    },
    {
      t: 'deeper',
      title: 'Arrays or lists, amortised growth, and where stacks hide',
      blocks: [
        {
          t: 'md',
          md: `
            **Array or linked list?** On a dynamic array, push is O(1) amortised: when the array is full it doubles, and the copying, spread over the pushes that filled it, is at most about 2 copies per push. On a linked list (top at the head) every push is O(1) in the worst case, but each value carries a pointer and lives somewhere else in memory, so it is slower in practice. Use the array unless a worst-case bound per operation matters.

            **Two stacks in one array.** Cells 0..t1 belong to stack 1 and t2..n−1 to stack 2. A push fails only when t1 + 1 = t2, which means all n cells are used. Three or more stacks cannot share one array this neatly; they need a free list of cells.

            **How many pop orders are possible?** For n values pushed in order, the possible pop orders are counted by the Catalan number C(n) = (2n choose n) / (n + 1): 1, 2, 5, 14, 42, … An order is impossible exactly when it contains the pattern "3 1 2" (a big value, then a small one, then a middle one).

            **Where stacks hide.** The call stack runs every function call (a recursive function is a stack in disguise, and any recursion can be rewritten with an explicit stack). Undo, the browser's Back button, depth-first search, and parsers all use one.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 2. Brackets ═══════════════════════════════ */

export const brackets: Page = {
  id: 'brackets',
  title: 'Balanced brackets',
  summary: 'The innermost open bracket must close first. Validity, fewest insertions, the longest balanced stretch, scoring and deleting unmatched brackets.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `
        Is **{[()]}** fine? Yes. Is **([)]** fine? Each kind is counted correctly, yet it is broken: ) arrives while [ is still open inside. What we need to remember is the order things were opened in.
      `,
    },
    {
      t: 'why',
      problem: 'You type `a[(i + 1]) = 5` and the editor marks a bracket in red. How did it know which one is wrong?',
      first: 'Count. The number of openers and closers should agree for each kind.',
      hurts: 'Here one [ and one ], one ( and one ): all counts agree. But ] closes while ( is still open inside. Counting forgets the **order**.',
      idea: 'Remember the open brackets in the order they came. The one opened **last** must close first, so keep them on a stack.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Opener and closer', md: '( [ { open something; ) ] } close it.' },
        { term: 'Nested', md: 'One pair completely inside another.' },
        { term: 'Balanced', md: 'Every opener has its closer, in the right order.' },
      ],
    },
    {
      t: 'viz',
      algo: 'stk-scene-typo',
      caption: 'All counts agree, and still the line is broken. Look at what lies on top when a closer arrives.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does counting miss?', md: '`[(])` has one of each. What is wrong is the order: ] comes while ( is still open.' },
        { ask: 'When a closer comes, which opener does it belong to?', md: 'The nearest one that is still open. Anything opened earlier contains it and must wait.' },
        { ask: 'So what must I remember?', md: 'All open brackets, and I only ever ask for the newest one.' },
        { ask: 'Where have I seen "only the newest"?', md: 'In the last lesson. That is a stack.' },
        { ask: 'So what is the method?', md: 'Push every opener. For a closer, the top must match, then pop. At the end the stack must be empty: **matching with a stack**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Read { [ ( ) ] } one character at a time',
      items: [
        { title: '{ [ (', md: 'Three openers. Pile them up: the ( is on top.' },
        { title: ') arrives', md: 'It must close the newest open bracket. The top is (, a match. Remove it.' },
        { title: '] arrives', md: 'Now the top is [. Match, remove.' },
        { title: '} arrives', md: 'The top is {. Match, remove. Nothing is left open: the string is fine.' },
        { title: 'And with ( [ )', md: 'When ) arrives the top is [, not (. Broken, and we can stop at once.' },
      ],
    },
    {
      t: 'viz',
      algo: 'stk-brackets',
      ask: [{ at: 'match', nth: 3, q: 'stk-q-ask-brackets-stop' }],
      caption: 'Openers are pushed. A closer must match the top, or the string is broken at once.',
    },
    {
      t: 'idea',
      md: '**The most recently opened bracket must close first**, and that bracket is always the top of the stack.',
      points: ['Opener: push', 'Closer: the top must be its partner; pop', 'At the end the stack must be empty'],
    },
    {
      t: 'code',
      title: 'Balanced brackets',
      code: {
        cpp: `bool balanced(const string& s) {
    string st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push_back(c);
        else {
            char want = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (st.empty() || st.back() != want) return false;
            st.pop_back();
        }
    }
    return st.empty();
}`,
        java: `boolean balanced(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            char want = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (st.isEmpty() || st.peek() != want) return false;
            st.pop();
        }
    }
    return st.isEmpty();
}`,
        python: `PAIR = {')': '(', ']': '[', '}': '{'}

def balanced(s):
    st = []
    for c in s:
        if c in '([{':
            st.append(c)
        elif not st or st.pop() != PAIR[c]:
            return False
    return not st`,
        js: `const PAIR = { ')': '(', ']': '[', '}': '{' };

function balanced(s) {
  const st = [];
  for (const c of s) {
    if ('([{'.includes(c)) st.push(c);
    else if (!st.length || st.pop() !== PAIR[c]) return false;
  }
  return st.length === 0;
}`,
        c: `int balanced(const char *s, char *st) {
    int top = 0;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') { st[top++] = c; continue; }
        char want = c == ')' ? '(' : c == ']' ? '[' : '{';
        if (top == 0 || st[top - 1] != want) return 0;
        top--;
    }
    return top == 0;
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## Push indices, not characters

        For **)()())** the longest balanced stretch is 4. Push the index of each (, and keep one "wall" at the bottom: the last place nothing balanced can cross. Then the length of the run ending at i is simply **i − top**.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-longest-valid',
      ask: [{ at: 'measure', nth: 4, q: 'stk-q-ask-longest' }],
      caption: 'The bottom cell is the wall. An unmatched ) replaces it. Every match measures i − top.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A web page',
          ask: '`<b><i></b></i>`: is the nesting right?',
          work: ['Open b, open i. The top is i.', '</b> arrives, but the top is i.'],
          answer: 'no: i must close first',
        },
        {
          title: 'How many are missing?',
          ask: 'How many brackets must be added to ( ( ) ( ) to make it correct?',
          work: ['( ( : two open. ) closes one.', '( ) opens and closes another.', 'One ( is still open.'],
          answer: '1: a ) at the end',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Compilers and editors', md: 'They check the nesting of brackets before they can understand the code.' },
        { place: 'HTML and XML', md: 'Tags open and close like brackets. A checker keeps the open ones on a stack.' },
        { place: 'JSON', md: 'A reader uses the same idea to know which object or list it is inside.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The same idea elsewhere',
      md: 'HTML tags, folders inside folders, if-blocks inside loops, nested function calls. Whenever things **nest**, the last one opened is the first one closed.',
    },
    {
      t: 'check',
      ids: ['stk-q-counts-enough', 'stk-q-min-add', 'stk-q-score', 'stk-q-remove-invalid'],
    },
    {
      t: 'deeper',
      title: 'Why the stack is exactly right, and the O(1)-memory tricks',
      blocks: [
        {
          t: 'md',
          md: `
            **Correctness.** Invariant: the stack holds the unmatched openers of the prefix read so far, in the order they were opened. A closer is legal exactly when it matches the innermost unmatched opener, the top. The string is balanced exactly when no closer ever failed and nothing is left open, which are the two checks.

            **One kind of bracket needs only a counter.** The stack would hold nothing but (, so its height is all that matters. Fewest insertions: count each ) that finds the height 0 (each needs a new ( before it), plus the height left at the end.

            **Longest balanced stretch in O(1) memory.** Scan left to right counting open and close; when they are equal, record 2·close; when close > open, reset both to 0. This misses runs like (() where open never comes down, so scan again right to left with the roles swapped. The maximum of both scans is the answer.

            **Score of brackets in O(1) memory.** Each innermost () at depth d contributes 2^d, because every enclosing pair doubles it. Add 2^depth whenever a ) closes right after a (.

            **Minimum removals.** A ) with an empty stack and every ( left at the end are unmatched; each needs a deletion (or a partner, but we may only delete), and deleting exactly those leaves a balanced string. Listing **all** shortest results needs a search (BFS over deletions), a different problem.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 3. Expressions ═══════════════════════════════ */

export const expressions: Page = {
  id: 'expressions',
  title: 'Expressions: postfix, shunting-yard, a calculator',
  summary: 'Evaluate postfix with one stack, convert infix to postfix with an operator stack, and evaluate infix directly with two stacks.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `
        How does a calculator know that 2 + 3 × 4 is 14, not 20? People use precedence and brackets. Machines first rewrite the expression so the order is obvious: **3 4 + 2 ×** needs no brackets at all.
      `,
    },
    {
      t: 'why',
      problem: 'You type 2 + 3 × 4 into a calculator. It must say 14, but it reads your keys from left to right.',
      first: 'Work as you read: 2 + 3 is 5, times 4 is 20.',
      hurts: 'Wrong. The 3 belonged to the ×. When the + arrives, the machine cannot know that yet, and brackets make it harder still.',
      idea: 'Hold an operator back until nothing stronger follows. Or first rewrite the line so that operators stand **in the order they run**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Operand', md: 'A number an operator works on.' },
        { term: 'Precedence', md: 'Which operator goes first: × before +.' },
        { term: 'Infix', md: 'The usual way, operator between: 3 + 4.' },
        { term: 'Postfix', md: 'Operator after its numbers: 3 4 +. It never needs brackets.' },
      ],
    },
    {
      t: 'viz',
      algo: 'stk-scene-bill',
      caption: 'Watch the plus sign: it is read second and done last.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Why may I not work out 2 + 3 at once?', md: 'Because × may follow, and it has a claim on the 3. I cannot see it yet.' },
        { ask: 'When do I know that a + may run?', md: 'When the next sign is not stronger, or the line is over. Until then it must wait.' },
        { ask: 'Several signs may wait. Which goes first?', md: 'The strongest is always the newest one waiting, because a weaker newcomer first lets the stronger ones run.' },
        { ask: 'And brackets?', md: 'An opening bracket starts a small line of its own. At the closing one, finish everything back to it.' },
        { ask: 'So what is the method?', md: 'Numbers on one stack, waiting signs on another, or write the signs in running order first: **postfix** and the **shunting-yard** method.' },
      ],
    },
    {
      t: 'md',
      md: `## A notation without brackets

Write the operator **after** its two numbers. 3 + 4 becomes 3 4 +. This is called **postfix**; the way we normally write is **infix**.

- 2 + 3 × 4 becomes 2 3 4 × +
- (2 + 3) × 4 becomes 2 3 + 4 ×

The brackets are gone, yet the two cannot be confused.`,
    },
    {
      t: 'steps',
      title: 'Evaluate 2 3 4 × + with a pile of numbers',
      items: [
        { title: '2, 3, 4', md: 'Three numbers. Put each on the pile. Top is 4.' },
        { title: '×', md: 'Take the two newest, 3 and 4. Put back 12. The pile is 2, 12.' },
        { title: '+', md: 'Take 2 and 12. Put back 14.' },
        { title: 'Finished', md: 'One number is left: 14.' },
      ],
    },
    {
      t: 'viz',
      algo: 'stk-postfix',
      ask: [{ at: 'op', nth: 4, q: 'stk-q-ask-postfix' }],
      caption: 'Numbers go on the stack. An operator takes the two newest values, the top being the right operand.',
    },
    {
      t: 'idea',
      md: '**In postfix, an operator always uses the two most recent results.** A stack of values evaluates it in one pass.',
      points: ['Pop b (right), then a (left), push a op b', 'One value is left at the end: the answer'],
    },
    {
      t: 'code',
      title: 'Evaluate postfix (division rounds toward zero)',
      code: {
        cpp: `long long evalPostfix(const vector<string>& toks) {
    vector<long long> st;
    for (const string& t : toks) {
        if (t.size() == 1 && string("+-*/").find(t[0]) != string::npos) {
            long long b = st.back(); st.pop_back();
            long long a = st.back(); st.pop_back();
            st.push_back(t[0] == '+' ? a + b : t[0] == '-' ? a - b : t[0] == '*' ? a * b : a / b);
        } else st.push_back(stoll(t));
    }
    return st.back();
}`,
        java: `long evalPostfix(String[] toks) {
    Deque<Long> st = new ArrayDeque<>();
    for (String t : toks) {
        if (t.length() == 1 && "+-*/".contains(t)) {
            long b = st.pop(), a = st.pop();
            char op = t.charAt(0);
            st.push(op == '+' ? a + b : op == '-' ? a - b : op == '*' ? a * b : a / b);
        } else st.push(Long.parseLong(t));
    }
    return st.pop();
}`,
        python: `def eval_postfix(toks):
    st = []
    for t in toks:
        if len(t) == 1 and t in '+-*/':
            b, a = st.pop(), st.pop()
            if t == '/':
                q = abs(a) // abs(b)
                st.append(q if (a >= 0) == (b > 0) else -q)   # toward zero
            else:
                st.append(a + b if t == '+' else a - b if t == '-' else a * b)
        else:
            st.append(int(t))
    return st.pop()`,
        js: `function evalPostfix(toks) {
  const st = [];
  for (const t of toks) {
    if (t.length === 1 && '+-*/'.includes(t)) {
      const b = st.pop(), a = st.pop();
      st.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b));
    } else st.push(Number(t));
  }
  return st.pop();
}`,
        c: `long long eval_postfix(char toks[][16], int m, long long *st) {
    int top = 0;
    for (int i = 0; i < m; i++) {
        char *t = toks[i];
        if (t[1] == 0 && strchr("+-*/", t[0])) {
            long long b = st[--top], a = st[--top];
            st[top++] = t[0] == '+' ? a + b : t[0] == '-' ? a - b : t[0] == '*' ? a * b : a / b;
        } else st[top++] = atoll(t);
    }
    return st[0];
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## Getting to postfix: shunting-yard

        Operands go straight to the output. Operators wait on a stack. A new operator first lets out every waiting operator that must run before it: a stronger one, or an equal one when operators group left to right. Brackets act as floors.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-shunting',
      ask: [{ at: 'push-op', nth: 4, q: 'stk-q-ask-caret' }],
      caption: 'Watch the operator stack: an operator leaves only once its right operand is complete.',
    },
    {
      t: 'md',
      md: `
        ## A calculator in one pass

        Skip the postfix string: keep a second stack for numbers, and **apply** each operator at the moment shunting-yard would have written it out.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-infix-eval',
      caption: 'Two stacks. Every "reduce" pops two numbers and one operator and pushes the result.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Read postfix',
          ask: 'Work out 6 2 − 5 ×.',
          work: ['6, 2 on the pile.', '−: take 2 and 6, put back 6 − 2 = 4.', '5 on the pile. ×: 4 × 5.'],
          answer: '20',
        },
        {
          title: 'Write postfix',
          ask: 'Turn (1 + 2) × 3 into postfix.',
          work: ['1 2 go out, + waits inside the bracket.', ') lets + out: 1 2 +.', '× waits, 3 goes out, then ×.'],
          answer: '1 2 + 3 ×',
        },
        {
          title: 'Equal strength',
          ask: 'What is 10 − 4 − 3? What if the first minus had to wait for the second?',
          work: ['Left to right: 10 − 4 = 6, then 6 − 3 = 3.', 'Waiting would give 4 − 3 = 1, then 10 − 1 = 9.'],
          answer: '3; so a sign of equal strength lets the earlier one go first',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Calculators and spreadsheets', md: 'A typed formula is turned into an order of operations before it is worked out.' },
        { place: 'Java and Python', md: 'Both compile code for a machine that keeps its values on a stack, much like postfix.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Where it is used',
      md: 'Calculators, spreadsheet formulas, and compilers. Many virtual machines, Java’s among them, run instructions that work on a stack of values in just this way.',
    },
    {
      t: 'check',
      ids: ['stk-q-postfix-of', 'stk-q-eval-postfix', 'stk-q-shunting-order', 'stk-q-calc-trunc'],
    },
    {
      t: 'deeper',
      title: 'Why shunting-yard is correct, prefix, unary minus and parse trees',
      blocks: [
        {
          t: 'md',
          md: `
            **Postfix needs no brackets.** Read left to right, every operator applies to the last two complete sub-expressions, so the order of operations is fixed by position alone. By induction on the tokens, the stack always holds the values of the complete sub-expressions read so far.

            **Shunting-yard.** An operator is written to the output exactly when its right operand is complete: a weaker (or equal, left-grouping) operator arrives, a ) closes its group, or the input ends. Equal precedence pops for left-grouping operators (a − b − c = (a − b) − c) and does **not** pop for right-grouping ones like ^ (a ^ b ^ c = a ^ (b ^ c)). Each operator is pushed and popped once: O(n).

            **Prefix (Polish) notation** is postfix read backwards: scan right to left, and the top is now the **left** operand.

            **Unary minus.** A − is unary when it comes first, or right after ( or another operator. Give it its own token (often written ~) with the highest precedence, grouping right to left, so −2^2 needs a decision: in mathematics it means −(2²) = −4.

            **Parse trees.** Instead of applying an operator, pop two subtrees and push a node with the operator on top: the stack builds the expression tree. Compilers do exactly this, and printing the tree in post-order gives the postfix form.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 4. Monotonic stack ═══════════════════════════════ */

export const monotonicStack: Page = {
  id: 'monotonic-stack',
  title: 'The monotonic stack: next greater element',
  summary: 'A stack whose values stay sorted answers “nearest bigger or smaller” questions in O(n): next greater, previous smaller, circular arrays, and who can see whom.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `
        People stand in a row. For each one, who is the first taller person to their right? Checking everyone to the right is O(n²). But a short person behind a taller one can never be anyone’s answer again, so we can forget them.
      `,
    },
    {
      t: 'why',
      problem: 'You have a year of daily temperatures. For every day you want to know: when is the next warmer day?',
      first: 'From each day, walk forward until a warmer one turns up.',
      hurts: 'In a long cold spell everyone walks far. For n falling values that is about n² / 2 looks: 5 billion for 100,000 values.',
      idea: 'Let days **wait** instead of search. When a warm day arrives, it answers every colder day that is still waiting.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Next greater element', md: 'The nearest bigger value to the right.' },
        { term: 'Monotonic', md: 'Going one way only: always falling, or always rising.' },
        { term: 'Monotonic stack', md: 'A stack whose values are kept in such an order by popping those that break it.' },
      ],
    },
    {
      t: 'viz',
      algo: 'stk-scene-weather',
      caption: 'Each day goes onto the pile once and leaves it once.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does the slow way repeat?', md: 'Day 1 walks over days 2, 3, 4. Then day 2 walks over 3 and 4 again.' },
        { ask: 'Who could answer instead of search?', md: 'The warm day itself. When it arrives, it is the answer for every colder day that still waits.' },
        { ask: 'In which order do the waiting days stand?', md: 'If a later one were warmer, it would have answered the earlier ones. So they fall: the coldest is the newest.' },
        { ask: 'Whom does the new day check first?', md: 'The newest, which is the coldest. If that one is not answered, nobody below is. So I can stop.' },
        { ask: 'So what is the method?', md: 'Keep the waiting ones on a stack, pop all that the newcomer answers, push it. The stack stays sorted: a **monotonic stack**, O(n) in all.' },
      ],
    },
    {
      t: 'md',
      md: `## Turn the question round

Do not let each person search. Let people **wait**, and let the newcomer do the answering.

Heights 5, 3, 1 are waiting. Now a 4 arrives. It is the answer for 1 and for 3, so both can leave. It is not the answer for 5, so 5 keeps waiting. Then 4 waits too.

Notice who was answered first: the ones who came **last**. That is why the waiting line is a stack.`,
    },
    {
      t: 'steps',
      title: 'Next greater for 5 3 1 4 6',
      items: [
        { title: '5, 3, 1 arrive', md: 'Each is smaller than the one before, so nobody gets an answer. Waiting: 5 3 1.' },
        { title: '4 arrives', md: 'It answers 1 and 3. Waiting: 5 4.' },
        { title: '6 arrives', md: 'It answers 4 and 5. Waiting: 6.' },
        { title: 'The end', md: '6 never gets an answer: −1.' },
        { title: 'Count the work', md: 'Five pushes and four pops in all. Nobody is looked at again after leaving.' },
      ],
    },
    {
      t: 'viz',
      algo: 'stk-nge',
      ask: [{ at: 'push', nth: 5, q: 'stk-q-ask-nge' }],
      caption: 'Waiting values fall from bottom to top. A new value answers every smaller value on top, then waits itself.',
    },
    {
      t: 'idea',
      md: '**Keep only the values that can still be an answer, in sorted order.** Each value is pushed once and popped once, so the whole scan is O(n).',
      points: ['Next greater: the new value answers the popped ones', 'Previous smaller: after popping, the top is the answer', 'Store indices when you need distances'],
    },
    {
      t: 'code',
      title: 'Next greater element',
      code: {
        cpp: `vector<int> nextGreater(const vector<int>& a) {
    int n = a.size();
    vector<int> res(n, -1), st;              // st holds indices still waiting
    for (int i = 0; i < n; i++) {
        while (!st.empty() && a[st.back()] < a[i]) {
            res[st.back()] = a[i];
            st.pop_back();
        }
        st.push_back(i);
    }
    return res;
}`,
        java: `int[] nextGreater(int[] a) {
    int n = a.length;
    int[] res = new int[n];
    Arrays.fill(res, -1);
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {
        while (!st.isEmpty() && a[st.peek()] < a[i]) res[st.pop()] = a[i];
        st.push(i);
    }
    return res;
}`,
        python: `def next_greater(a):
    res, st = [-1] * len(a), []      # st holds indices still waiting
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            res[st.pop()] = x
        st.append(i)
    return res`,
        js: `function nextGreater(a) {
  const res = new Array(a.length).fill(-1), st = [];
  for (let i = 0; i < a.length; i++) {
    while (st.length && a[st[st.length - 1]] < a[i]) res[st.pop()] = a[i];
    st.push(i);
  }
  return res;
}`,
        c: `void next_greater(const int *a, int n, int *res, int *st) {
    int top = 0;
    for (int i = 0; i < n; i++) res[i] = -1;
    for (int i = 0; i < n; i++) {
        while (top > 0 && a[st[top - 1]] < a[i]) res[st[--top]] = a[i];
        st[top++] = i;
    }
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## The mirror image: previous smaller

        Looking left instead, a value at least as big as the new one is hidden behind it for everyone further right. Pop those; then the top **is** the answer.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-prev-smaller',
      caption: 'The stack rises from bottom to top. After the pops, the top is the nearest smaller value on the left.',
    },
    {
      t: 'md',
      md: `
        ## Who can see whom?

        Walk from the right. Everyone shorter on top of the stack is visible to the newcomer, and then hidden for good. The first taller person is visible too, and blocks the rest.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-visible',
      caption: 'Each pop is one person seen. The first taller person adds one more.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Next higher price',
          ask: 'For 4 2 3 5, what is the next greater value of each?',
          work: ['4 waits, 2 waits.', '3 answers 2 and waits. Waiting: 4 3.', '5 answers 3 and 4.'],
          answer: '5, 3, 5, none',
        },
        {
          title: 'All rising',
          ask: '1 2 3 4: how many wait at most at the same time?',
          work: ['Each newcomer answers the one before at once.', 'Then only the newcomer waits.'],
          answer: 'one',
        },
        {
          title: 'All falling',
          ask: '9 7 5 3: how many wait at the end?',
          work: ['No newcomer answers anybody.'],
          answer: 'all four, and none has an answer',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Weather and prices', md: '"How long until a warmer day?" and "how long until a higher price?" are this question.' },
        { place: 'Views in a city', md: 'A building sees up to the first taller one, and everything lower behind that is hidden.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Signal words',
      md: '"Next greater", "previous smaller", "how many days until", "nearest taller". If the brute force is "for each i, walk until something bigger or smaller", think of a monotonic stack.',
    },
    {
      t: 'check',
      ids: ['stk-q-nge-trace', 'stk-q-nge-cost', 'stk-q-mono-direction', 'stk-q-visible', 'stk-q-circular'],
    },
    {
      t: 'deeper',
      title: 'The proof, the four variants, and circular arrays',
      blocks: [
        {
          t: 'md',
          md: `
            **Invariant.** The stack holds, in order, the indices that have not met a greater value yet, and their values never increase from bottom to top. If a[j] is waiting and a later a[k] ≥ a[j] arrived, a[k] would have popped it.

            **Correctness.** When i pops j, every index strictly between them has a value ≤ a[j]; otherwise it would have popped j earlier. So a[i] is the first value after j that is greater. Values never popped have nothing greater after them.

            **Cost.** n pushes and at most n pops in total: O(n) time, O(n) memory in the worst case (a falling array keeps everything).

            **The four variants.** Next/previous × greater/smaller. "Next" variants answer the popped values; "previous" variants read the top after popping. Strict or not decides what happens with equal values: next **greater** pops on a[top] < a[i], next **greater-or-equal** on a[top] ≤ a[i].

            **Circular arrays.** Loop k from 0 to 2n − 1 with i = k mod n, and push only while k < n. The second lap shows each waiting element the start of the array. The maximum element is never answered: −1.

            **Right to left works too.** For next greater, scan from the right, pop everything ≤ a[i] (it is hidden behind a[i]), then the top is the answer. Both directions are O(n); pick the one whose invariant you can say out loud.
          `,
        },
      ],
    },
  ],
}
