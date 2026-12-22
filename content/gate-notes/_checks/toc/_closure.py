"""The closure table of the Theory of Computation course, one reason per cell.

One place for the whole subject: chapter 9 draws its tables and checks its past
questions from here, and the revision lesson reads the same cells. A cell is
True (always stays inside the class) or False (it can leave it), with a reason:
a construction for a yes, a witness for a no.
"""

CLASSES = ['REG', 'DCFL', 'CFL', 'CSL', 'REC', 'RE']
NAMES = {
    'REG': 'Regular', 'DCFL': 'Deterministic context-free', 'CFL': 'Context-free',
    'CSL': 'Context-sensitive', 'REC': 'Recursive', 'RE': 'Recursively enumerable',
}
OPS = ['union', 'intersection', 'complement', 'difference', 'concatenation', 'star',
       'reversal', 'with_regular', 'homomorphism', 'inverse_homomorphism', 'subset']
OP_NAMES = {
    'union': 'Union', 'intersection': 'Intersection', 'complement': 'Complement',
    'difference': 'Difference', 'concatenation': 'Concatenation', 'star': 'Star',
    'reversal': 'Reversal', 'with_regular': 'Intersection with a regular language',
    'homomorphism': 'Homomorphism', 'inverse_homomorphism': 'Inverse homomorphism',
    'subset': 'Every subset',
}

Y, N = True, False
_WIT = 'aⁿbⁿcⁿ = {aⁿbⁿcᵐ} ∩ {aᵐbⁿcⁿ}, and both of those are deterministic context-free'
TABLE = {
    'REG': {
        'union': (Y, 'product automaton: accept if either accepts'),
        'intersection': (Y, 'product automaton: accept if both accept'),
        'complement': (Y, 'swap accepting and other states of a complete DFA'),
        'difference': (Y, 'A − B = A ∩ B̄'),
        'concatenation': (Y, 'ε-moves from the accepting states of the first NFA to the second'),
        'star': (Y, 'ε-moves from the accepting states back to the start'),
        'reversal': (Y, 'reverse every arrow, swap start and accept'),
        'with_regular': (Y, 'it is an intersection of two regular languages'),
        'homomorphism': (Y, 'replace each letter by its image in the expression'),
        'inverse_homomorphism': (Y, 'the DFA reads h(a) in one jump'),
        'subset': (N, 'aⁿbⁿ is a subset of a*b*'),
    },
    'DCFL': {
        'union': (N, '{aⁱbʲcᵏ : i ≠ j} ∪ {aⁱbʲcᵏ : j ≠ k}; a deterministic result would make aⁿbⁿcⁿ context-free'),
        'intersection': (N, _WIT),
        'complement': (Y, 'a deterministic PDA that always reads its whole input can swap its answers'),
        'difference': (N, 'A ∩ B = A − B̄, and B̄ is deterministic, so this would give intersection'),
        'concatenation': (N, 'the machine cannot tell where the first part ends'),
        'star': (N, 'the machine cannot tell where a block ends'),
        'reversal': (N, 'a marker that says which rule to use may come last'),
        'with_regular': (Y, 'run a DFA beside the stack machine'),
        'homomorphism': (N, 'erasing the marker brings back the guess'),
        'inverse_homomorphism': (Y, 'feed h(a) to the machine from a buffer'),
        'subset': (N, 'aⁿbⁿcⁿ is a subset of a*b*c*'),
    },
    'CFL': {
        'union': (Y, 'S → S₁ | S₂'),
        'intersection': (N, _WIT),
        'complement': (N, 'with union it would give intersection, by De Morgan'),
        'difference': (N, 'Σ* − L is the complement'),
        'concatenation': (Y, 'S → S₁S₂'),
        'star': (Y, 'S → S₁S | ε'),
        'reversal': (Y, 'reverse the right side of every rule'),
        'with_regular': (Y, 'run a DFA beside the PDA'),
        'homomorphism': (Y, 'replace each terminal by its image'),
        'inverse_homomorphism': (Y, 'feed h(a) to the PDA from a buffer'),
        'subset': (N, 'aⁿbⁿcⁿ is a subset of a*b*c*'),
    },
    'CSL': {
        'union': (Y, 'guess which machine to run in the same space'),
        'intersection': (Y, 'run one, clean the tape, run the other'),
        'complement': (Y, 'the Immerman–Szelepcsényi theorem: count the reachable configurations'),
        'difference': (Y, 'A − B = A ∩ B̄'),
        'concatenation': (Y, 'guess the cut'),
        'star': (Y, 'guess the cuts'),
        'reversal': (Y, 'reverse the tape first'),
        'with_regular': (Y, 'every regular language is context-sensitive'),
        'homomorphism': (N, 'erasing padding turns any RE language into the image of a context-sensitive one'),
        'inverse_homomorphism': (Y, 'h(w) is at most a constant times longer than w'),
        'subset': (N, 'Σ* has subsets that are not even RE'),
    },
    'REC': {
        'union': (Y, 'run both, both halt, say yes if either did'),
        'intersection': (Y, 'run both, both halt, say yes if both did'),
        'complement': (Y, 'swap yes and no'),
        'difference': (Y, 'A − B = A ∩ B̄'),
        'concatenation': (Y, 'try all |w| + 1 cuts; every test halts'),
        'star': (Y, 'try every way to cut w; there are finitely many'),
        'reversal': (Y, 'reverse the input, then decide'),
        'with_regular': (Y, 'every regular language is recursive'),
        'homomorphism': (N, 'erasing the step count turns {⟨M,w⟩#1ᵗ : M halts on w within t steps} into the halting problem'),
        'inverse_homomorphism': (Y, 'compute h(w), then decide'),
        'subset': (N, 'Σ* has subsets that are not even RE'),
    },
    'RE': {
        'union': (Y, 'run both in turns, say yes when either does'),
        'intersection': (Y, 'run one, then the other; say yes when both have'),
        'complement': (N, 'the halting problem is RE and its complement is not'),
        'difference': (N, 'Σ* − L is the complement'),
        'concatenation': (Y, 'try all cuts in turns'),
        'star': (Y, 'try all ways to cut w in turns'),
        'reversal': (Y, 'reverse the input, then run'),
        'with_regular': (Y, 'every regular language is RE'),
        'homomorphism': (Y, 'list the language and print each image'),
        'inverse_homomorphism': (Y, 'compute h(w), then run'),
        'subset': (N, 'Σ* has subsets that are not even RE'),
    },
}


def closed(cls, op):
    return TABLE[cls][op][0]


def why(cls, op):
    return TABLE[cls][op][1]


def rank(cls):
    return CLASSES.index(cls)


def smallest(op, *operands):
    """The smallest class that is certain to hold the result, or None when even RE is not certain.

    Climb from the largest operand to the first class that is closed under the
    operation. Meeting a regular language keeps the other operand's class.
    An operand None (nothing is known) gives None.
    """
    if any(o is None for o in operands):
        return None
    top = max(operands, key=rank)
    if op == 'intersection' and 'REG' in operands:
        return top                      # with_regular is a yes in every row
    if op == 'union' and 'REG' in operands and top == 'DCFL':
        return 'DCFL'                   # A ∪ R = complement of (Ā ∩ R̄)
    if op == 'difference' and operands[1] == 'REG':
        return operands[0]              # A − R = A ∩ R̄
    if op == 'difference' and operands[1] != 'RE':
        # A − B = A ∩ B̄, and B̄ has a class of its own
        return smallest('intersection', operands[0], smallest('complement', operands[1]))
    for cls in CLASSES[rank(top):]:
        if closed(cls, op):
            return cls
    return None


def within(result, claim):
    """Is a result of this class certain to be in `claim`?"""
    return result is not None and rank(result) <= rank(claim)


def as_typescript():
    """The same table for the figures (client/src/motion/turing/closureTable.ts)."""
    q = lambda s: "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"
    rows = ['  %s: {\n%s  },\n' % (c, ''.join(f"    {op}: [{'true' if ok else 'false'}, {q(w)}],\n" for op, (ok, w) in TABLE[c].items())) for c in CLASSES]
    return ('/* Written by content/gate-notes/_checks/toc/_closure.py --write. Do not edit by hand. */\n'
            'export const CLOSURE: Record<string, Record<string, [boolean, string]>> = {\n' + ''.join(rows) + '}\n')


if __name__ == '__main__':
    import pathlib
    import sys
    path = pathlib.Path(__file__).resolve().parents[4] / 'client/src/motion/turing/closureTable.ts'
    if '--write' in sys.argv:
        path.write_text(as_typescript(), encoding='utf-8')
