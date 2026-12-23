"""Chapter 9's reference machines: a Turing machine simulator and every machine the lessons use.

Moves are (state, read) -> (next state, write, 'L' | 'R' | 'S'). A missing move halts and rejects.
The tape has no left end. '⊔' is the blank.
"""
import json
import pathlib
from itertools import product

B = '⊔'


class TM:
    def __init__(self, name, start, accept, rules, sigma, reject=None, notes=None):
        self.name, self.start, self.sigma = name, start, sigma
        self.accept = set(accept)
        self.reject = set(reject or ())
        self.rules = {}
        for line in rules.strip().splitlines():
            q, read, to, write, move = line.split()
            for r in read.split(','):
                key = (q, r)
                assert key not in self.rules, f'{name}: two moves for {key}'
                self.rules[key] = (to, r if write == '=' else write, move)
        self.notes = notes or {}
        self.states = []
        for (q, _), (to, _, _) in self.rules.items():
            for s in (q, to):
                if s not in self.states:
                    self.states.append(s)

    def run(self, word, limit=10_000):
        """Every configuration (state, {cell: symbol}, head, rule used), then a verdict.

        verdict: 'accept' | 'reject' | 'loop' (the same configuration came back) | 'open' (limit reached).
        """
        tape = {i: c for i, c in enumerate(word) if c != B}
        q, h, seen = self.start, 0, {}
        out = [(q, dict(tape), h, None)]
        for step in range(limit):
            if q in self.accept:
                return out, 'accept'
            if q in self.reject:
                return out, 'reject'
            conf = (q, h, tuple(sorted(tape.items())))
            if conf in seen:
                return out, 'loop'
            seen[conf] = step
            key = (q, tape.get(h, B))
            if key not in self.rules:
                return out, 'reject'
            to, w, mv = self.rules[key]
            if w == B:
                tape.pop(h, None)
            else:
                tape[h] = w
            h += {'L': -1, 'R': 1, 'S': 0}[mv]
            q = to
            out.append((q, dict(tape), h, key))
        return out, 'open'

    def verdict(self, word, limit=10_000):
        return self.run(word, limit)[1]

    def output(self, word):
        confs, v = self.run(word)
        t = confs[-1][1]
        return ''.join(t.get(i, B) for i in range(min(t), max(t) + 1)).strip(B) if t else ''


def words(sigma, n):
    for k in range(n + 1):
        for t in product(sigma, repeat=k):
            yield ''.join(t)


# ---- The machine of GATE CSE 2003, question 53 (it halts only in q0 on a blank) -------------
GATE_2003 = TM('gate-2003', 'q0', ['halt'], f'''
q0 0 q1 1 R
q0 1 q1 1 R
q0 {B} halt {B} S
q1 0 q1 1 R
q1 1 q0 1 L
q1 {B} q0 {B} L
''', '01')

MACHINES = pathlib.Path(__file__).resolve().parents[2] / 'toc' / 'machines'


def spec(name):
    return json.loads((MACHINES / f'toc-09-{name}.json').read_text(encoding='utf-8'))


def of(m, name=''):
    """The machine of a figure file, exactly as the lesson shows it."""
    rules = '\n'.join(f"{q.replace(' ', '_')} {read} {r[0].replace(' ', '_')} {r[1]} {r[2]}" for q, row in m['rules'].items() for read, r in row.items())
    return TM(name, m['start'].replace(' ', '_'), m['accept'], rules, ''.join(m['input']), reject=m.get('reject'))


def figure(name):
    return of(spec(name)['machine'], name)


def table(start, rows, sigma='01', symbols=None, halt='halt'):
    """A machine typed as in a question: rows = {state: ['q,1,R', …]} in the order of `symbols`."""
    symbols = symbols or list(sigma) + [B]
    lines = [f"{q} {s} {c.replace(',', ' ')}" for q, row in rows.items() for s, c in zip(symbols, row) if c]
    return TM('question', start, [halt], '\n'.join(lines), sigma)


def is_abc(w):
    n = len(w) // 3
    return w == 'a' * n + 'b' * n + 'c' * n


# ---- Other memories that hold a tape: two stacks, one queue --------------------------------------
def on_two_stacks(m, word, limit=20_000):
    """m run with two stacks only. The right stack has the cell under the head on top."""
    left, right, q = [], list(reversed(word)), m.start
    for _ in range(limit):
        if q in m.accept or q in m.reject:
            break
        read = right.pop() if right else B
        if (q, read) not in m.rules:
            q = None
            break
        q, w, mv = m.rules[(q, read)]
        if mv == 'R':
            left.append(w)
        else:
            right.append(w)
            if mv == 'L':
                right.append(left.pop() if left else B)
    return q in m.accept, ''.join(left + right[::-1]).strip(B)


def on_a_queue(m, word, limit=20_000):
    """m run with one queue only: take from the front, put at the back, and hold one symbol in the state.

    The queue holds the tape and an end mark. The cell under the head carries a dot. One full turn is one move.
    """
    queue = [(c, i == 0) for i, c in enumerate(word or B)] + ['|']
    q, held, push_dot = m.start, None, False
    for _ in range(limit):
        if held is None and not push_dot and (q in m.accept or q in m.reject):
            break
        c = queue.pop(0)
        if c == '|':
            if held:
                queue.append(held)
            if push_dot:
                queue.append((B, True))       # the head walked off the right end
            held, push_dot = None, False
            queue.append('|')
            continue
        sym, dot = c
        if push_dot:                          # the head moved right, onto this cell
            c, push_dot, dot = (sym, True), False, False
        if dot:
            if (q, sym) not in m.rules:
                return False, None
            q, w, mv = m.rules[(q, sym)]
            c = (w, mv == 'S')
            if mv == 'L':
                held = (held[0] if held else B, True)
            push_dot = mv == 'R'
        if held:
            queue.append(held)
        held = c
    cut = queue.index('|')
    return q in m.accept, ''.join(s for s, _ in queue[cut + 1:] + queue[:cut]).strip(B)


# ---- Many tapes: palindromes with two tapes, counted against one ------------------------------
def two_tape_palindrome_steps(w):
    """Copy to tape 2, rewind tape 1, compare in opposite directions. One step per simultaneous move."""
    n = len(w)
    copy = n + 1          # n copies, then see the blank
    rewind = n + 1        # head 1 back to the blank on the left, then onto cell 0
    compare = 0
    for i in range(n):
        compare += 1
        if w[i] != w[n - 1 - i]:
            return copy + rewind + compare, False
    return copy + rewind + compare + 1, True


# ---- Nondeterminism: a tree of configurations searched level by level -------------------------
def ntm_levels(rules, start, accept, word, depth):
    """rules: {(state, read): [(to, write, move), …]}. Returns levels of nodes {id, parent, conf} up to `depth`."""
    root = {'id': 'n0', 'parent': None, 'conf': (start, word, 0), 'choice': ''}
    levels, count = [[root]], 1
    for _ in range(depth):
        nxt = []
        for node in levels[-1]:
            q, tape, h = node['conf']
            if q in accept:
                continue
            r = tape[h] if 0 <= h < len(tape) else B
            for k, (to, w, mv) in enumerate(rules.get((q, r), []), 1):
                t = list(tape)
                if h == len(t):
                    t.append(B)
                t[h] = w
                nxt.append({'id': f'n{count}', 'parent': node['id'], 'choice': str(k),
                            'conf': (to, ''.join(t).rstrip(B), h + {'L': -1, 'R': 1, 'S': 0}[mv])})
                count += 1
        if not nxt:
            break
        levels.append(nxt)
    return levels


# ---- Where a language and its complement can stand: the four places of lesson 3 ------------------
PLACES = ('REC', 'RE', 'CO', 'NONE')    # recursive; RE only; only the complement is RE; neither is RE
FLIP = {'REC': 'REC', 'RE': 'CO', 'CO': 'RE', 'NONE': 'NONE'}
is_re = lambda place: place in ('REC', 'RE')


# ---- Grammars of any type: rules on strings, capitals are variables ------------------------------
def grammar(text):
    return [(l.strip(), r.strip().replace('ε', '')) for part in text.split(',') for l, rs in [part.split('->')] for r in rs.split('|')]


def generated(rules, n, start='S', slack=0):
    """Every terminal string up to length n. For rules that never shrink (slack 0), or by at most `slack`."""
    seen, todo = {start}, [start]
    for form in todo:
        for l, r in rules:
            i = form.find(l)
            while i >= 0:
                new = form[:i] + r + form[i + len(l):]
                if len(new) <= n + slack and new not in seen:
                    seen.add(new)
                    todo.append(new)
                i = form.find(l, i + 1)
    return {w for w in seen if len(w) <= n and not any(c.isupper() for c in w)}


def derivation_length(rules, goal, start='S'):
    """Steps of a shortest derivation, for rules that never shrink. None when there is none."""
    seen, level, n = {start}, [start], 0
    while level:
        if goal in seen:
            return n
        nxt = []
        for form in level:
            for l, r in rules:
                i = form.find(l)
                while i >= 0:
                    new = form[:i] + r + form[i + len(l):]
                    if len(new) <= len(goal) and new not in seen:
                        seen.add(new)
                        nxt.append(new)
                    i = form.find(l, i + 1)
        level, n = nxt, n + 1
    return None


def grammar_type(rules, start='S'):
    """The largest type whose definition every rule meets, from the definitions alone."""
    var = str.isupper
    rhs_start = any(start in r for _, r in rules)
    shrinks = [(l, r) for l, r in rules if len(r) < len(l) and not (l == start and not r and not rhs_start)]
    if all(len(l) == 1 and var(l) for l, _ in rules):
        right = all(not any(map(var, r[:-1])) for _, r in rules)
        left = all(not any(map(var, r[1:])) for _, r in rules)
        return 3 if right or left else 2
    return 0 if shrinks else 1
