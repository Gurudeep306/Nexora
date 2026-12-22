"""Chapter 9's reference machines: a Turing machine simulator and every machine the lessons use.

Moves are (state, read) -> (next state, write, 'L' | 'R' | 'S'). A missing move halts and rejects.
The tape has no left end. '⊔' is the blank.
"""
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

# ---- One language, three machines: strings over {{0,1}} that contain a 1 -----------------------
HAS1_DECIDES = TM('has1-decides', 'q0', ['yes'], f'''
q0 0 q0 0 R
q0 1 yes 1 S
q0 {B} no {B} S
''', '01', reject=['no'])
HAS1_RUNS_OFF = TM('has1-runs-off', 'q0', ['yes'], f'''
q0 0 q0 0 R
q0 1 yes 1 S
q0 {B} q0 {B} R
''', '01')
HAS1_BOUNCES = TM('has1-bounces', 'q0', ['yes'], f'''
q0 0 q0 0 R
q0 1 yes 1 S
q0 {B} q1 {B} L
q1 0,1,{B} q0 = R
''', '01')

# ---- The classic machines ---------------------------------------------------------------------
ABC = TM('abc', 'q0', ['yes'], f'''
q0 a q1 X R
q0 Y q4 Y R
q0 {B} yes {B} S
q1 a,Y q1 = R
q1 b q2 Y R
q2 b,Z q2 = R
q2 c q3 Z L
q3 a,b,Y,Z q3 = L
q3 X q0 X R
q4 Y,Z q4 = R
q4 {B} yes {B} S
''', 'abc')

PAL = TM('palindrome', 'q0', ['yes'], f'''
q0 a a1 {B} R
q0 b b1 {B} R
q0 {B} yes {B} S
a1 a,b a1 = R
a1 {B} a2 {B} L
a2 a back {B} L
a2 {B} yes {B} S
b1 a,b b1 = R
b1 {B} b2 {B} L
b2 b back {B} L
b2 {B} yes {B} S
back a,b back = L
back {B} q0 {B} R
''', 'ab')

ADD1 = TM('add-one', 'right', ['done'], f'''
right 0,1 right = R
right {B} carry {B} L
carry 1 carry 0 L
carry 0 done 1 S
carry {B} done 1 S
''', '01')

COPY = TM('copy', 'q0', ['done'], f'''
q0 1 q1 X R
q0 0 q4 0 L
q1 1,0 q1 = R
q1 {B} q2 1 L
q2 1,0 q2 = L
q2 X q0 X R
q4 X q4 1 L
q4 {B} done {B} R
''', '10')


def is_abc(w):
    n = len(w) // 3
    return w == 'a' * n + 'b' * n + 'c' * n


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
