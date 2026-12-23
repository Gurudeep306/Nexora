import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/* Stacks — animations, part 2: expressions. */

const tdiv = (a: number, b: number) => Math.trunc(a / b)
const apply = (a: number, b: number, op: string) => (op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : tdiv(a, b))
const isOp = (s: string) => s.length === 1 && '+-*/'.includes(s)

/* ───────────────────────── Evaluate postfix ───────────────────────── */

export const stkPostfix: Algorithm = {
  id: 'stk-postfix',
  title: 'Evaluate postfix: an operator eats the two newest results',
  blurb: 'Numbers are pushed. An operator pops the right operand, then the left one, and pushes the result.',
  legend: { active: 'token', compare: 'operands', new: 'result', dim: 'read' },
  inputs: [{ name: 'expr', label: 'Postfix tokens', type: 'string', default: '5 1 2 + 4 * + 3 -' }],
  random: () => {
    const pool = ['3 4 + 2 *', '5 1 2 + 4 * + 3 -', '2 3 4 * + 5 -', '9 3 / 2 4 * +', '8 2 5 * + 1 3 2 * + 4 - /']
    return { expr: pool[rint(0, pool.length - 1)] }
  },
  code: {
    pseudo: `
for tok in tokens
  if tok is a number: push tok                   // @num
  else
    b ← pop; a ← pop                             // the top is the RIGHT operand
    push a tok b                                 // @op
return pop                                       // @done`,
    cpp: `
long long evalPostfix(const vector<string>& toks) {
    vector<long long> st;
    for (auto& t : toks) {
        if (!isOp(t)) { st.push_back(stoll(t)); continue; }   // @num
        long long b = st.back(); st.pop_back();
        long long a = st.back(); st.pop_back();
        st.push_back(apply(a, b, t[0]));                    // @op
    }
    return st.back();                                       // @done
}`,
    java: `
long evalPostfix(String[] toks) {
    Deque<Long> st = new ArrayDeque<>();
    for (String t : toks) {
        if (!isOp(t)) { st.push(Long.parseLong(t)); continue; }   // @num
        long b = st.pop(), a = st.pop();
        st.push(apply(a, b, t.charAt(0)));                  // @op
    }
    return st.pop();                                        // @done
}`,
    python: `
def eval_postfix(toks):
    st = []
    for t in toks:
        if not is_op(t):
            st.append(int(t)); continue                     # @num
        b, a = st.pop(), st.pop()
        st.append(apply(a, b, t))                           # @op
    return st.pop()                                         # @done`,
    js: `
function evalPostfix(toks) {
  const st = [];
  for (const t of toks) {
    if (!isOp(t)) { st.push(Number(t)); continue; }         // @num
    const b = st.pop(), a = st.pop();
    st.push(apply(a, b, t));                                // @op
  }
  return st.pop();                                          // @done
}`,
    c: `
long long eval_postfix(char toks[][16], int m, long long *st) {
    int top = 0;
    for (int i = 0; i < m; i++) {
        if (!is_op(toks[i])) { st[top++] = atoll(toks[i]); continue; }   // @num
        long long b = st[--top], a = st[--top];
        st[top++] = apply(a, b, toks[i][0]);                // @op
    }
    return st[0];                                           // @done
}`,
  },
  run: ({ expr }) =>
    trace((t) => {
      const toks = String(expr).trim().split(/\s+/).filter(Boolean)
      if (!toks.length) throw new Error('Type a postfix expression, like 3 4 + 2 *.')
      if (toks.length > 15) throw new Error('At most 15 tokens.')
      for (const k of toks) if (!isOp(k) && !/^-?\d{1,4}$/.test(k)) throw new Error(`"${k}" is not a number or + - * /.`)
      const A = t.array('toks', toks, { label: 'tokens' })
      const S = t.stack('st', 'values')
      const st: number[] = []
      for (let i = 0; i < toks.length; i++) {
        A.clear().ptr('i', i)
        for (let k = 0; k < i; k++) A.role(k, 'dim')
        S.clear()
        if (!isOp(toks[i])) {
          st.push(Number(toks[i]))
          S.push(Number(toks[i]))
          A.role(i, 'active')
          t.step('num', `${toks[i]} is a number: push it.`, { i })
          continue
        }
        if (st.length < 2) throw new Error(`${toks[i]} needs two values, but the stack has ${st.length}. This is not valid postfix.`)
        const b = st.pop()!
        const a = st.pop()!
        if (toks[i] === '/' && b === 0) throw new Error('Division by zero.')
        A.role(i, 'active')
        S.role(S.length - 1, 'compare').role(S.length - 2, 'compare')
        t.step('op', `${toks[i]}: pop b = ${b} (the top, the RIGHT operand), then a = ${a}.`, { i, a, b })
        S.pop()
        S.pop()
        const r = apply(a, b, toks[i])
        st.push(r)
        S.push(r)
        A.clear().ptr('i', i)
        for (let k = 0; k <= i; k++) A.role(k, 'dim')
        S.clear().role(S.length - 1, 'new')
        t.step('op', `Push ${a} ${toks[i]} ${b} = ${r}. It is now one finished value, ready to be an operand.`, { i, a, b, r })
      }
      if (st.length !== 1) throw new Error(`The stack ends with ${st.length} values, so this is not valid postfix.`)
      A.clear().ptr('i', null)
      S.clear().role(0, 'found')
      t.step('done', `The one value left is the answer: ${st[0]}.`, { result: st[0] })
    }),
}

/* ───────────────────────── Shunting-yard ───────────────────────── */

const PREC: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 }

export const stkShunting: Algorithm = {
  id: 'stk-shunting',
  title: 'Infix to postfix: operators wait on a stack (shunting-yard)',
  blurb: 'Operands go straight to the output. An operator first sends out every waiting operator that must run before it.',
  legend: { active: 'reading', compare: 'waiting operator vs new one', new: 'just written', removed: 'bracket dropped' },
  inputs: [{ name: 'expr', label: 'Infix (letters, + - * / ^, brackets)', type: 'string', default: 'a+b*(c-d)^e^f' }],
  random: () => {
    const pool = ['a+b*c', '(a+b)*c', 'a-b-c', 'a^b^c', 'a+b*(c-d)^e^f', 'a*(b+c)/d', 'a/b*c+d^e']
    return { expr: pool[rint(0, pool.length - 1)] }
  },
  code: {
    pseudo: `
for c in s
  if c is a letter: output c                     // @operand
  else if c = '(': push c                        // @open
  else if c = ')'
    while top ≠ '(': output pop                  // @close
    pop the '('
  else
    while top is an operator that runs first:    // stronger, or equal and c groups left
      output pop                                 // @pop-op
    push c                                       // @push-op
output everything left on the stack              // @flush`,
    cpp: `
string toPostfix(const string& s) {
    string out, ops;
    for (char c : s) {
        if (isalpha(c)) out += c;                                   // @operand
        else if (c == '(') ops += c;                                // @open
        else if (c == ')') {
            while (ops.back() != '(') { out += ops.back(); ops.pop_back(); }   // @close
            ops.pop_back();
        } else {
            while (!ops.empty() && ops.back() != '(' && runsFirst(ops.back(), c)) {
                out += ops.back(); ops.pop_back();                  // @pop-op
            }
            ops += c;                                               // @push-op
        }
    }
    while (!ops.empty()) { out += ops.back(); ops.pop_back(); }    // @flush
    return out;
}`,
    java: `
String toPostfix(String s) {
    StringBuilder out = new StringBuilder(); Deque<Character> ops = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (Character.isLetter(c)) out.append(c);                   // @operand
        else if (c == '(') ops.push(c);                             // @open
        else if (c == ')') {
            while (ops.peek() != '(') out.append(ops.pop());        // @close
            ops.pop();
        } else {
            while (!ops.isEmpty() && ops.peek() != '(' && runsFirst(ops.peek(), c))
                out.append(ops.pop());                              // @pop-op
            ops.push(c);                                            // @push-op
        }
    }
    while (!ops.isEmpty()) out.append(ops.pop());                   // @flush
    return out.toString();
}`,
    python: `
def to_postfix(s):
    out, ops = [], []
    for c in s:
        if c.isalpha(): out.append(c)                               # @operand
        elif c == '(': ops.append(c)                                # @open
        elif c == ')':
            while ops[-1] != '(': out.append(ops.pop())             # @close
            ops.pop()
        else:
            while ops and ops[-1] != '(' and runs_first(ops[-1], c):
                out.append(ops.pop())                               # @pop-op
            ops.append(c)                                           # @push-op
    while ops: out.append(ops.pop())                                # @flush
    return ''.join(out)`,
    js: `
function toPostfix(s) {
  const out = [], ops = [];
  for (const c of s) {
    if (/[a-z]/.test(c)) out.push(c);                               // @operand
    else if (c === '(') ops.push(c);                                // @open
    else if (c === ')') {
      while (ops[ops.length - 1] !== '(') out.push(ops.pop());      // @close
      ops.pop();
    } else {
      while (ops.length && ops[ops.length - 1] !== '(' && runsFirst(ops[ops.length - 1], c))
        out.push(ops.pop());                                        // @pop-op
      ops.push(c);                                                  // @push-op
    }
  }
  while (ops.length) out.push(ops.pop());                           // @flush
  return out.join('');
}`,
    c: `
void to_postfix(const char *s, char *out, char *ops) {
    int m = 0, top = 0;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if (isalpha(c)) out[m++] = c;                               // @operand
        else if (c == '(') ops[top++] = c;                          // @open
        else if (c == ')') {
            while (ops[top - 1] != '(') out[m++] = ops[--top];      // @close
            top--;
        } else {
            while (top > 0 && ops[top - 1] != '(' && runs_first(ops[top - 1], c))
                out[m++] = ops[--top];                              // @pop-op
            ops[top++] = c;                                         // @push-op
        }
    }
    while (top > 0) out[m++] = ops[--top];                          // @flush
    out[m] = 0;
}`,
  },
  run: ({ expr }) =>
    trace((t) => {
      const s = String(expr).replace(/\s+/g, '')
      if (!s.length) throw new Error('Type an infix expression, like a+b*c.')
      if (s.length > 15) throw new Error('At most 15 characters.')
      if (!/^[a-z+\-*/^()]+$/.test(s)) throw new Error('Use single letters, + - * / ^ and round brackets.')
      let depth = 0
      for (const c of s) {
        depth += c === '(' ? 1 : c === ')' ? -1 : 0
        if (depth < 0) throw new Error('A ) has no matching (.')
      }
      if (depth) throw new Error('A ( is never closed.')
      const A = t.array('in', s.split(''), { label: 'infix' })
      const O = t.array('out', [], { label: 'postfix output' })
      const S = t.stack('ops', 'waiting operators')
      const ops: string[] = []
      const runsFirst = (top: string, c: string) => PREC[top] > PREC[c] || (PREC[top] === PREC[c] && c !== '^')
      const base = (i: number | null) => {
        A.clear().ptr('i', i)
        if (i != null) for (let k = 0; k < i; k++) A.role(k, 'dim')
        O.clear()
        S.clear()
      }
      for (let i = 0; i < s.length; i++) {
        const c = s[i]
        if (/[a-z]/.test(c)) {
          base(i)
          O.push(c)
          O.role(O.length - 1, 'new')
          t.step('operand', `${c} is an operand: straight to the output. Operands keep their order.`, { i })
        } else if (c === '(') {
          base(i)
          ops.push(c)
          S.push(c)
          A.role(i, 'active')
          t.step('open', '( starts a group: push it as a floor. Nothing below it may leave until the group closes.', { i })
        } else if (c === ')') {
          while (ops[ops.length - 1] !== '(') {
            const op = ops.pop()!
            base(i)
            S.pop()
            O.push(op)
            O.role(O.length - 1, 'new')
            t.step('close', `) closes the group: ${op} has its right operand now, so it goes to the output.`, { i })
          }
          ops.pop()
          base(i)
          S.role(S.length - 1, 'removed')
          t.step('close', 'Drop the ( and the ). Brackets never reach postfix: the order of the output already says it.', { i })
          S.pop()
        } else {
          while (ops.length && ops[ops.length - 1] !== '(' && runsFirst(ops[ops.length - 1], c)) {
            const top = ops[ops.length - 1]
            base(i)
            A.role(i, 'compare')
            S.role(S.length - 1, 'compare')
            t.step('pop-op', PREC[top] > PREC[c] ? `${top} is stronger than ${c}, so ${top} runs first: send it to the output.` : `${top} and ${c} are equally strong and ${c} groups left to right, so ${top} runs first: send it to the output.`, { i })
            ops.pop()
            S.pop()
            O.push(top)
            base(i)
            O.role(O.length - 1, 'new')
            t.step('pop-op', `${top} written.`, { i })
          }
          const waiting = ops[ops.length - 1]
          ops.push(c)
          base(i)
          S.push(c)
          S.role(S.length - 1, 'new')
          t.step('push-op', waiting && waiting !== '(' ? (c === '^' && waiting === '^' ? '^ on ^: ^ groups right to left, so the waiting ^ must wait longer. Push.' : `${waiting} is weaker than ${c}, so it keeps waiting. Push ${c} above it.`) : `${c} waits: its right operand has not been read yet.`, { i })
        }
      }
      while (ops.length) {
        const op = ops.pop()!
        base(null)
        S.pop()
        O.push(op)
        O.role(O.length - 1, 'new')
        t.step('flush', `End of input: ${op} leaves the stack for the output.`, {})
      }
      base(null)
      t.step('flush', `Postfix: ${O.values().join('')}. Each operator was pushed once and popped once, so this is O(n).`, {})
    }),
}

/* ───────────────────────── Evaluate infix with two stacks ───────────────────────── */

export const stkInfixEval: Algorithm = {
  id: 'stk-infix-eval',
  title: 'A calculator with two stacks: numbers and operators',
  blurb: 'Shunting-yard again, but each operator is applied the moment it would have been written out.',
  legend: { active: 'reading', compare: 'operands and operator', new: 'result', dim: 'read' },
  inputs: [{ name: 'expr', label: 'Expression', type: 'string', default: '2*(5+3)-8/4' }],
  random: () => {
    const pool = ['3+2*2', '2*(5+3)-8/4', '(1+(4+5+2)-3)', '10-4-3', '6/(1+2)*7', '2*(5-8)/4']
    return { expr: pool[rint(0, pool.length - 1)] }
  },
  code: {
    pseudo: `
for each token
  number: push it on nums                        // @num
  '(': push on ops                               // @open
  ')': reduce until '(' ; pop the '('            // @close
  operator c:
    while top of ops is not '(' and prec(top) ≥ prec(c): reduce   // @reduce
    push c on ops                                // @push-op
reduce until ops is empty; answer is nums.top    // @done
reduce: b ← pop nums; a ← pop nums; push (a op b)`,
    cpp: `
long long calc(const string& s) {
    for (size_t i = 0; i < s.size(); i++) {
        char c = s[i];
        if (isdigit(c)) nums.push_back(readNumber(s, i));                   // @num
        else if (c == '(') ops.push_back(c);                                // @open
        else if (c == ')') { while (ops.back() != '(') reduce(); ops.pop_back(); }   // @close
        else {
            while (!ops.empty() && ops.back() != '(' && prec(ops.back()) >= prec(c))
                reduce();                                                   // @reduce
            ops.push_back(c);                                               // @push-op
        }
    }
    while (!ops.empty()) reduce();
    return nums.back();                                                     // @done
}`,
    java: `
long calc(String s) {
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (Character.isDigit(c)) nums.push(readNumber(s, i));              // @num
        else if (c == '(') ops.push(c);                                     // @open
        else if (c == ')') { while (ops.peek() != '(') reduce(); ops.pop(); }   // @close
        else {
            while (!ops.isEmpty() && ops.peek() != '(' && prec(ops.peek()) >= prec(c))
                reduce();                                                   // @reduce
            ops.push(c);                                                    // @push-op
        }
    }
    while (!ops.isEmpty()) reduce();
    return nums.pop();                                                      // @done
}`,
    python: `
def calc(tokens):
    for tok in tokens:
        if tok.isdigit(): nums.append(int(tok))                             # @num
        elif tok == '(': ops.append(tok)                                    # @open
        elif tok == ')':
            while ops[-1] != '(': reduce()                                  # @close
            ops.pop()
        else:
            while ops and ops[-1] != '(' and PREC[ops[-1]] >= PREC[tok]:
                reduce()                                                    # @reduce
            ops.append(tok)                                                 # @push-op
    while ops: reduce()
    return nums[-1]                                                         # @done`,
    js: `
function calc(tokens) {
  for (const tok of tokens) {
    if (/\\d/.test(tok)) nums.push(Number(tok));                             // @num
    else if (tok === '(') ops.push(tok);                                    // @open
    else if (tok === ')') { while (ops[ops.length - 1] !== '(') reduce(); ops.pop(); }   // @close
    else {
      while (ops.length && ops[ops.length - 1] !== '(' && PREC[ops[ops.length - 1]] >= PREC[tok])
        reduce();                                                           // @reduce
      ops.push(tok);                                                        // @push-op
    }
  }
  while (ops.length) reduce();
  return nums[nums.length - 1];                                             // @done
}`,
    c: `
long long calc(const char *s) {
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if (isdigit(c)) nums[nt++] = read_number(s, &i);                    // @num
        else if (c == '(') ops[ot++] = c;                                   // @open
        else if (c == ')') { while (ops[ot - 1] != '(') reduce(); ot--; }  // @close
        else if (c != ' ') {
            while (ot > 0 && ops[ot - 1] != '(' && prec(ops[ot - 1]) >= prec(c))
                reduce();                                                   // @reduce
            ops[ot++] = c;                                                  // @push-op
        }
    }
    while (ot > 0) reduce();
    return nums[0];                                                         // @done
}`,
  },
  run: ({ expr }) =>
    trace((t) => {
      const s = String(expr).replace(/\s+/g, '')
      if (!s.length) throw new Error('Type an expression, like 2*(5+3).')
      if (!/^[\d+\-*/()]+$/.test(s)) throw new Error('Use whole numbers, + - * / and round brackets.')
      const toks = s.match(/\d+|[+\-*/()]/g) ?? []
      if (toks.length > 15) throw new Error('At most 15 tokens.')
      const A = t.array('toks', toks, { label: 'tokens' })
      const N = t.stack('nums', 'numbers')
      const O = t.stack('ops', 'operators')
      const nums: number[] = []
      const ops: string[] = []
      const prec = (c: string) => (c === '*' || c === '/' ? 2 : 1)
      const base = (i: number | null) => {
        A.clear().ptr('i', i)
        if (i != null) for (let k = 0; k < i; k++) A.role(k, 'dim')
        N.clear()
        O.clear()
      }
      const reduce = (i: number | null, step: string, why: string) => {
        if (nums.length < 2) throw new Error('An operator is missing an operand.')
        const op = ops[ops.length - 1]
        const b = nums[nums.length - 1]
        const a = nums[nums.length - 2]
        if (op === '/' && b === 0) throw new Error('Division by zero.')
        base(i)
        N.role(N.length - 1, 'compare').role(N.length - 2, 'compare')
        O.role(O.length - 1, 'active')
        t.step(step, `${why} Apply ${a} ${op} ${b}.`, { a, b })
        nums.pop()
        nums.pop()
        ops.pop()
        N.pop()
        N.pop()
        O.pop()
        const r = apply(a, b, op)
        nums.push(r)
        N.push(r)
        base(i)
        N.role(N.length - 1, 'new')
        t.step(step, `${a} ${op} ${b} = ${r} goes back on the number stack.`, { a, b, r })
      }
      for (let i = 0; i < toks.length; i++) {
        const c = toks[i]
        if (/\d/.test(c)) {
          nums.push(Number(c))
          base(i)
          N.push(Number(c))
          A.role(i, 'active')
          t.step('num', `${c}: push it on the number stack.`, { i })
        } else if (c === '(') {
          ops.push(c)
          base(i)
          O.push(c)
          A.role(i, 'active')
          t.step('open', '(: push it as a floor on the operator stack.', { i })
        } else if (c === ')') {
          if (!ops.includes('(')) throw new Error('A ) has no matching (.')
          while (ops[ops.length - 1] !== '(') reduce(i, 'close', ') closes the group, so finish everything inside it.')
          ops.pop()
          base(i)
          O.pop()
          A.role(i, 'active')
          t.step('close', 'The group is one number now. Drop the (.', { i })
        } else {
          while (ops.length && ops[ops.length - 1] !== '(' && prec(ops[ops.length - 1]) >= prec(c))
            reduce(i, 'reduce', `${ops[ops.length - 1]} is at least as strong as ${c} and came first, so it runs now.`)
          ops.push(c)
          base(i)
          O.push(c)
          A.role(i, 'active')
          t.step('push-op', `${c} waits on the operator stack until its right operand is complete.`, { i })
        }
      }
      if (ops.includes('(')) throw new Error('A ( is never closed.')
      while (ops.length) reduce(null, 'done', 'End of input: finish the waiting operators, top first.')
      if (nums.length !== 1) throw new Error('This is not a valid expression.')
      base(null)
      N.role(0, 'found')
      t.step('done', `The answer is ${nums[0]}.`, { result: nums[0] })
    }),
}

export const algorithms2: Algorithm[] = [stkPostfix, stkShunting, stkInfixEval]
