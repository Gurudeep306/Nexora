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
