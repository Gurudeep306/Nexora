"""Chapter 11 (revision): small tools for the mixed tests, and the facts no short run can show.

Everything a program can decide is worked out from the words of the question. The rest is a
theorem: it stands in FACTS with its reason, and the closure and decidability answers come
from the course's two tables (_closure.py, _decidability.py).
"""
import re
from collections import Counter

from toclib import words


def language(rules, start, n):
    """Every string of length up to n of a grammar: rules = {"S": ["aSb", ""]}, one letter per variable."""
    now = {v: set() for v in rules}
    while True:
        new = {v: set(ws) for v, ws in now.items()}
        for v, rights in rules.items():
            for right in rights:
                made = {""}
                for c in right:
                    made = {a + b for a in made for b in (now[c] if c in rules else {c}) if len(a + b) <= n}
                new[v] |= made
        if new == now:
            return now[start]
        now = new


def trees(rules, start, n):
    """How many parse trees each string of length up to n has. No rule may be empty or a single variable."""
    memo = {}

    def of(sym, k):
        if sym not in rules:
            return Counter({sym: 1}) if k == 1 else Counter()
        if (sym, k) not in memo:
            memo[sym, k] = sum((run(right, k) for right in rules[sym]), Counter())
        return memo[sym, k]

    def run(right, k):
        if not right:
            return Counter({"": 1}) if k == 0 else Counter()
        out = Counter()
        for first in range(1, k - len(right) + 2):
            rest = run(right[1:], k - first)
            for a, x in of(right[0], first).items():
                for b, y in rest.items():
                    out[a + b] += x * y
        return out

    return sum((of(start, k) for k in range(1, n + 1)), Counter())


def cyk(rules, w):
    """The CYK triangle of a CNF grammar: {(first, length): the variables that make that piece}."""
    cell = {}
    for k in range(1, len(w) + 1):
        for i in range(len(w) - k + 1):
            cell[i, k] = {v for v, rights in rules.items() for r in rights
                          if (k == 1 and r == w[i]) or (len(r) == 2 and any(r[0] in cell[i, m] and r[1] in cell[i + m, k - m] for m in range(1, k)))}
    return cell


def turing(table, start, tape, most=10_000):
    """Run a one-tape machine. table[state][symbol] = (state, write, 'L' or 'R'); no entry halts. Returns (moves, tape, state)."""
    cells, at, state, moves = dict(enumerate(tape)), 0, start, 0
    while (move := table[state].get(cells.get(at, "_"))) is not None:
        assert moves < most, "still running"
        state, cells[at], way = move
        at += 1 if way == "R" else -1
        moves += 1
    return moves, "".join(cells[i] for i in sorted(cells)).strip("_"), state


def matches(regex, alphabet, n):
    """The strings of length up to n that a regular expression (Python spelling) describes."""
    return {w for w in words(alphabet, n) if re.fullmatch(regex, w)}


# id → option → (true or false, why)
FACTS = {
    "q07": {
        "A": (False, "intersect with the regular set of strings longer than 100, then test emptiness"),
        "B": (False, "finitely many strings; run CYK on each"),
        "C": (True, "_decidability: disjoint, CFL"),
        "D": (False, "membership"),
    },
    "q11": {
        "A": (True, "complement of a^n b^n inside a*b*; DCFLs are closed under complement and meeting a regular set"),
        "B": (False, "the machine cannot see the middle; this language is not deterministic"),
        "C": (True, "a DFA is a DPDA that ignores its stack"),
        "D": (True, "a DPDA has one run per string; its grammar gives one tree per string"),
    },
    "q13": {
        "A": (True, "run M on all strings in turns; stop when three have been accepted"),
        "B": (False, "the complement is A with 4 strings, which is RE and not recursive"),
        "C": (True, "even decidable: on two cells there are finitely many configurations"),
        "D": (False, "Rice; no finite number of accepted strings proves it"),
    },
    "q15": {
        "A": (True, "A ≤ B gives A is RE; A ≤ B̄ gives Ā ≤ B, so Ā is RE; both RE means recursive"),
        "B": (False, "it is certain to be recursive"),
        "C": (False, "A ≤ B and B is RE"),
        "D": (False, "both facts together settle it"),
    },
    "q22": {
        "A": (False, "every infinite RE language has an infinite recursive subset: list it, keep each string longer than the last kept"),
        "B": (True, "every finite language is recursive"),
        "C": (True, "L and its complement both RE would make L recursive"),
        "D": (True, "the union is every string"),
    },
    "q24": {
        "A": (False, "each has a DFA, a finite description"),
        "B": (True, "one for every set of lengths; the diagonal argument"),
        "C": (False, "each has a finite description"),
        "D": (False, "each is a finite list"),
    },
    "q27": {
        "A": (True, "inherently ambiguous languages exist: a^i b^j c^k with i = j or j = k"),
        "B": (True, "the right linear grammar of a DFA has one derivation per string"),
        "C": (False, "some languages have no unambiguous grammar at all"),
        "D": (True, "a leftmost derivation is a parse tree, so two of them are two trees"),
    },
    "q28": {
        "A": (False, "contained in the class below"),
        "B": (False, "the pairs (S → x, x) force a copy, as in ww"),
        "C": (True, "convert to CNF and run CYK: always halts"),
        "D": (False, "it is recursive"),
    },
    "q32": {
        "A": (False, "make M print the new symbol only just before it halts: this is halting"),
        "B": (True, "until its first left move the head only goes right; past the input it repeats a state within |Q| moves"),
        "C": (True, "until it writes, the tape stays blank; only the state counts, so |Q| moves decide"),
        "D": (False, "with D for all strings this asks whether L(G) = Σ*"),
    },
}


def facts(q):
    return [o for o, (true, _) in FACTS[q].items() if true]
