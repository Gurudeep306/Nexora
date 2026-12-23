"""Writes the figure files of chapter 3 (toc/machines/toc-03-*.json) from the short tables below.

    python3 content/gate-notes/_checks/toc/_figs03.py

ch03_lessons.py checks that every machine here accepts what its lesson says, and that the
files on disk are the ones this script writes.
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "toc", "machines")


def fsm(alphabet, accept, rows, at, dead=""):
    """rows: "p a>p,q b>p ε>r | q b>r": the first state named is the start."""
    delta, order = {}, []
    for row in rows.split("|"):
        q, *arrows = row.split()
        order.append(q)
        delta[q] = {}
        for a in arrows:
            c, to = a.split(">")
            to = to.split(",")
            delta[q][c] = to if len(to) > 1 else to[0]
    places = dict(zip(order, at))
    assert len(places) == len(order) == len(at), rows
    return {
        "alphabet": list(alphabet),
        "start": order[0],
        "accept": accept.split(),
        "states": [{"id": q, "at": list(places[q]), **({"dead": True} if q in dead.split() else {})} for q in order],
        "delta": delta,
    }


def line(n, gap=1.3):
    return [(round(i * gap, 2), 0) for i in range(n)]


def writer(rows, at):
    """rows: "A 0>B/1 1>A/0 | …"."""
    nxt, out, order = {}, {}, []
    for row in rows.split("|"):
        q, *arrows = row.split()
        order.append(q)
        nxt[q], out[q] = {}, {}
        for a in arrows:
            c, to = a.split(">")
            nxt[q][c], out[q][c] = to.split("/")
    return {"alphabet": list("01"), "start": order[0], "states": [{"id": q, "at": list(p)} for q, p in zip(order, at)], "next": nxt, "out": out}


def named(name, machine, **more):
    return {"name": name, "machine": machine, **more}


TRI = [(0, 0), (1.5, 0), (0.75, 1.25)]
SQUARE = [(0, 0), (1.4, 0), (0, 1.35), (1.4, 1.35)]

ends01 = fsm("01", "r", "p 0>p,q 1>p | q 1>r | r", line(3))
two_from_end = fsm("ab", "r", "p a>p,q b>p | q a>r b>r | r", line(3))
ends_aba = fsm("ab", "s", "p a>p,q b>p | q b>r | r a>s | s", line(4))
eps_abc = fsm("ab", "r", "p a>p ε>q | q b>q ε>r | r a>r", line(3))
even_a = fsm("ab", "e", "e a>o b>e | o a>e b>o", line(2, 1.6))
ends_b = fsm("ab", "y", "x a>x b>y | y a>x b>y", line(2, 1.6))
has_ab = fsm("ab", "2", "0 a>1 b>0 | 1 a>1 b>2 | 2 a>2 b>2", line(3))
end_ab = fsm("ab", "z", "x a>y b>x | y a>y b>z | z a>y b>x", line(3))

PAIRS = fsm("ab", "E", "A a>D b>B | B a>D b>A | C a>E b>B | D a>D b>C | E a>A b>C", [(0, 0.65), (1.4, 0), (1.4, 1.35), (2.8, 0), (2.8, 1.35)])

F = {}

# ── Lesson 1 ──
F["toc-03-runs"] = dict(kind="tree", title="Every run at once", hint="Filled: alive now. Dashed: stuck, so dead. Green: the run that accepts.", tries=["1001", "0110", "01", "111"], machines=[named("Ends with 01", ends01)])
F["toc-03-live-sets"] = dict(kind="sets", title="Replace the whole set, symbol by symbol", hint="Every filled state is live. The table is what you write in the exam.", tries=["bab", "aab", "baa", "bbb"], machines=[named("NFA", fsm("ab", "s", "p a>q b>p,q | q a>r b>q | r b>s | s a>s", [(0, 0.6), (1.4, 0), (1.4, 1.3), (2.8, 0.6)]))])
F["toc-03-guess"] = dict(kind="guess", title="Wait, guess, check", hint="Change the question or the pattern. The plan stays the same three moves.", alphabet=["0", "1"], guess={"goal": "ends", "w": "011"})
F["toc-03-same-language"] = dict(kind="versus", title="An NFA and a DFA on one string", hint="Braces hold the live states. A DFA always has exactly one.", tries=["bab", "abb", "ba"], machines=[named("NFA M", two_from_end), named("DFA N", fsm("ab", "B D", "A a>C b>A | B a>C b>A | C a>D b>B | D a>D b>B", [(0, 0), (0, 1.35), (1.4, 0), (1.4, 1.35)]))])
F["toc-03-swap"] = dict(kind="swap", title="Swap the rings of an NFA", hint="Same arrows, other rings. Look for a string that gets the same answer twice.", tries=["01", "10", "1"], machines=[named("NFA", ends01), named("DFA", fsm("01", "r", "p 0>q 1>p | q 0>q 1>r | r 0>q 1>p", line(3)))])
F["toc-03-substrings"] = dict(kind="substrings", title="All substrings of one string", hint="Type your own w, up to four symbols.", alphabet=["0", "1"], w="0110")
F["toc-03-try-nfa"] = dict(kind="make-nfa", title="Build it yourself", ask="Build an NFA over {a, b} for all strings that contain aa or end with b. Four states are enough.", hint="One start state can wait and make both guesses.", most=5, machines=[named("answer", fsm("ab", "r s", "p a>p,q b>p,s | q a>r | r a>r b>r | s", [(0, 0), (1.3, 0), (2.6, 0), (0.65, 1.3)]))])

# ── Lesson 2 ──
F["toc-03-free-moves"] = dict(kind="sets", title="An arrow that reads nothing", hint="ε moves happen before the first symbol and after every symbol.", tries=["aba", "ba", "", "bab"], machines=[named("a*b*a*", eps_abc)])
F["toc-03-closure"] = dict(kind="sets", title="Close, move, close", hint="Two kinds of step: read a symbol, then follow every ε-arrow.", tries=["ab", "ba", "bb"], machines=[named("NFA", fsm("ab", "s", "p a>q ε>r | q b>q ε>s | r b>r,s | s a>p", SQUARE))])
F["toc-03-list"] = dict(
    kind="list",
    title="Shortest strings first",
    hint="Walk the ε-arrows once, then test short strings until the pattern shows.",
    machines=[
        named("ε-ring", fsm("a", "q", "p a>q | q a>r | r ε>p", TRI), words=["", "a", "aa", "aaa", "aaaa", "aaaaa", "aaaaaa"], says="lengths 1, 3, 5 and so on", others="even lengths"),
        named("Two letters", fsm("ab", "r", "p a>p ε>q | q b>r | r ε>q", line(3)), words=["", "a", "b", "aa", "ab", "ba", "bb"], says="a*b⁺, so some a’s and then at least one b", others="ε, every string that ends in a, and every string that contains ba"),
    ],
)
F["toc-03-join"] = dict(kind="join", title="Snap two machines together", hint="Only ε-arrows are added. The old arrows never change.", op="union", tries=["", "b", "ba", "ab", "baa", "aaba"], machines=[named("b*a", fsm("ab", "q", "p b>p a>q | q", line(2, 1.5))), named("ab*", fsm("ab", "u", "t a>u | u b>u", line(2, 1.5)))])
F["toc-03-try-eps"] = dict(kind="make-nfa", title="Build it yourself", ask="Build an ε-NFA over {a, b} for a*(ab)*: some a’s, then any number of ab’s. Three states are enough.", hint="One loop for the a’s, then a free move into a ring that reads ab.", most=4, eps=True, machines=[named("answer", fsm("ab", "q", "p a>p ε>q | q a>r | r b>q", line(3)))])

# ── Lesson 3 ──
F["toc-03-sets-repeat"] = dict(kind="sets", title="The sets come back", hint="Try long strings. How many different sets can you find?", tries=["01101", "0001", "110110"], machines=[named("Ends with 01", ends01)])
F["toc-03-subset"] = dict(
    kind="subset",
    title="The subset construction",
    hint="One row per set. A set is written without braces: pq means {p, q}.",
    machines=[
        named("Ends with aba", ends_aba),
        named("With ε", fsm("ab", "r", "p a>p ε>q | q b>r | r b>r", line(3))),
        named("With a dead state", fsm("ab", "r", "p a>p,q | q b>r | r b>r", line(3))),
    ],
)
F["toc-03-window"] = dict(kind="window", title="A guess against a window", hint="The DFA state is the last k symbols. The NFA only has to guess.", alphabet=["a", "b"], sym="a", k=2, tries=["bbab", "abba", "aab"])

# ── Lesson 4 ──
F["toc-03-together"] = dict(kind="together", title="Two fingers, one pair", hint="Even number of a’s, and ends in b. Change the condition under the same run.", op="and", tries=["abab", "ab", "baa"], machines=[named("Even a’s", even_a), named("Ends in b", ends_b)])
F["toc-03-product"] = dict(kind="product", title="Build the product", hint="And, Or, But not: the arrows never change, only the double rings.", op="and", machines=[named("Even a’s", even_a), named("Contains ab", has_ab)])
F["toc-03-complement"] = dict(kind="complement", title="Complete, then swap", hint="The table compares each answer before and after.", tries=["ab", "aab", "b", "aba"], deadAt=[1.3, 1.3], says={"yes": "some a’s, then one b", "no": "every other string"}, machines=[named("a⁺b", fsm("ab", "r", "p a>q | q a>q b>r | r", line(3)))])
F["toc-03-inside"] = dict(kind="inside", title="Hunt for one bad pair", hint="Bad: the first machine accepts and the second does not.", machines=[named("Ends with ab", end_ab), named("Contains ab", has_ab)])

# ── Lesson 5 ──
twins = fsm("ab", "C E", "A a>B b>D | B a>C b>B | C a>C b>E | D a>E b>D | E a>E b>C", [(0, 0.65), (1.4, 0), (2.8, 0), (1.4, 1.35), (2.8, 1.35)])
F["toc-03-same-future"] = dict(kind="pair", title="Do two states have the same future?", hint="Two tokens, one string. Pick any two states.", pair=["B", "D"], machines=[named("DFA", twins)])
F["toc-03-minimise"] = dict(
    kind="minimise",
    title="Split until nothing splits",
    hint="The number beside a state is its group. Groups only ever split, never join.",
    machines=[
        named("Six states", fsm("ab", "D E", "A a>B b>C | B a>B b>D | C a>B b>E | D a>D b>D | E a>D b>E | F a>C b>D", [(0, 0), (1.4, 0), (0, 1.35), (2.8, 0), (1.4, 1.35), (2.8, 1.35)])),
        named("A chain", fsm("01", "C", "A 0>B 1>D | B 0>B 1>C | C 0>B 1>D | D 0>E 1>D | E 0>E 1>C", [(0, 0), (1.4, 0), (2.8, 0), (0, 1.35), (1.4, 1.35)])),
    ],
)
F["toc-03-tokens"] = dict(kind="pair", title="Two tokens, one string", hint="Read until exactly one token accepts, or until no new pair appears.", pair=["1", "3"], machines=[named("DFA", fsm("01", "0", "0 0>1 1>2 | 1 0>2 1>3 | 2 0>4 1>0 | 3 0>1 1>2 | 4 0>3 1>4", [(0, 0.65), (1.4, 0), (1.4, 1.35), (2.8, 0), (2.8, 1.35)]))])
F["toc-03-change"] = dict(kind="change", title="Change the language, count again", hint="Only the complement keeps the number of states for every language.", how="complement", w="ab", machines=[named("even length", fsm("ab", "0", "0 a>1 b>1 | 1 a>0 b>0", line(2, 1.5))), named("only ab", fsm("ab", "2", "0 a>1 b>x | 1 a>x b>2 | 2 a>x b>x | x a>x b>x", SQUARE, "x")), named("contains an a", fsm("ab", "1", "0 a>1 b>0 | 1 a>1 b>1", line(2, 1.5)))])
F["toc-03-minimise-writer"] = {"kind": "minimise-writer", "title": "Outputs make the first split", "hint": "0/1 on an arrow: read 0, write 1. Then refine as before.", "writer": writer("A 0>D/0 1>B/0 | B 0>A/0 1>C/0 | C 0>A/0 1>E/1 | D 0>A/0 1>B/0 | E 0>D/0 1>C/1", [(0, 0), (1.5, 0.75), (3, 0), (0, 1.5), (3, 1.5)])}

# ── Lesson 6 ──
F["toc-03-adder"] = dict(kind="adder", title="Add with one bit of memory", hint="An arrow 10/1 means: read digits 1 and 0, write 1.", a="0111", b="0101")
F["toc-03-tokens-merge"] = dict(kind="merge", title="Bring every token together", hint="Tokens that meet stay together for ever.", tries=["0", "11", "010"], machines=[named("Unknown start", fsm("01", "", "A 0>B 1>A | B 0>C 1>A | C 0>C 1>D | D 0>B 1>D", [(0, 0), (1.4, 0), (2.8, 0), (1.4, 1.35)]))])
F["toc-03-convert"] = dict(kind="convert", title="Move the output", hint="Mealy writes on the arrow. Moore writes in the state, so it also writes at the start.", tries=["0110", "1111", "10"], writer=writer("p 0>p/0 1>q/0 | q 0>p/0 1>q/1", line(2, 1.7)))
F["toc-03-try-writer"] = dict(kind="make-writer", title="Build it yourself", ask="Build a Mealy machine that writes 1 exactly when this bit differs from the bit before it. For the first bit it writes 0.", hint="Z remembers a 0, O remembers a 1, and S has read nothing.", writer=writer("S 0>Z/0 1>O/0 | Z 0>Z/0 1>O/1 | O 0>Z/1 1>O/0", [(0, 0.65), (1.5, 0), (1.5, 1.35)]))

# ── Second pass: ε removed, a machine reversed, equality, the pair table, reading a writer ──
F["toc-03-remove-eps"] = dict(kind="remove-eps", title="Take the ε-arrows out", hint="Same states before and after. Each row says where one symbol can lead.", machines=[named("One free move", fsm("ab", "r", "p a>q | q b>q ε>r | r b>p", TRI)), named("a*b*", fsm("ab", "q", "p a>p ε>q | q b>q", line(2, 1.5)))])
F["toc-03-reverse"] = dict(
    kind="reverse",
    title="Read the machine backwards",
    hint="Every arrow turns round. Watch how many states the reverse needs.",
    tries=["aba", "bba", "aab", "b"],
    machines=[
        named("third symbol is a", fsm("ab", "3", "0 a>1 b>1 | 1 a>2 b>2 | 2 a>3 | 3 a>3 b>3", line(4))),
        named("starts with ab", fsm("ab", "2", "0 a>1 | 1 b>2 | 2 a>2 b>2", line(3))),
        named("a⁺ or one b", fsm("ab", "q r", "p a>q b>r | q a>q | r", [(0, 0.65), (1.4, 0), (1.4, 1.35)])),
    ],
)
F["toc-03-equal"] = dict(kind="equal", title="Same language or not?", hint="Pairs, shortest string first. One pair with different answers settles it.", machines=[named("M", even_a), named("N1", fsm("ab", "0 2", "0 a>1 b>0 | 1 a>2 b>1 | 2 a>1 b>2", line(3))), named("N2", fsm("ab", "0 2", "0 a>1 b>0 | 1 a>2 b>1 | 2 a>0 b>2", TRI))])
F["toc-03-pair-table"] = dict(kind="pair-table", title="Mark the pairs that differ", hint="The number in a box is the round that marked it. Boxes left empty merge.", machines=[named("DFA", PAIRS)])
F["toc-03-writes"] = {
    "kind": "writes",
    "title": "What is this machine for?",
    "hint": "An arrow 1/0 means: read 1, write 0. Follow one string and name the memory of each state.",
    "tries": ["0011", "10101", "0110"],
    "writers": [
        {"name": "A number, last bit first", "writer": writer("B 0>B/1 1>D/0 | D 0>D/0 1>D/1", line(2, 1.7)), "says": "B turns 0 into 1 until it meets the first 1, which becomes 0. From then on D copies. That is how you subtract 1: B means “still borrowing”.", "number": True},
        {"name": "A pattern", "writer": writer("S 0>S/0 1>A/0 | A 0>B/0 1>A/0 | B 0>S/0 1>A/1", TRI), "says": "It writes 1 exactly when the last three bits are 101. A means “seen 1” and B “seen 10”. After a match it goes to A, so two matches may share a 1."},
        {"name": "A memory", "writer": writer("Z 0>Z/0 1>O/0 | O 0>Z/1 1>O/1", line(2, 1.7)), "says": "The state is the last bit read, and every arrow writes that bit. So the machine repeats its input one step late."},
    ],
}

# The two table challenges use the DFA chapter's own figure.
F["toc-03-try-product"] = dict(title="Build it yourself", tabs=[], machine=fsm("ab", "eb", "e a>o b>eb | o a>e b>ob | eb a>o b>eb | ob a>e b>ob", SQUARE), challenge=dict(ask="Build the smallest DFA over {a, b} for: an even number of a’s and the last symbol is b.", hint="Remember two things at once: even or odd, and whether the last symbol was b."))
F["toc-03-try-subset"] = dict(title="Build it yourself", tabs=[], family=dict(kind="from-end", k=2, sym="b", alphabet=["a", "b"]), challenge=dict(ask="Build the smallest DFA over {a, b} for: the second symbol from the end is b.", hint="Keep the last two symbols. Before two are read, treat the missing ones as a."))
F["toc-03-try-minimise"] = dict(title="Build it yourself", tabs=[], machine=fsm("ab", "C", "A a>B b>B | B a>C b>B | C a>C b>C", line(3)), challenge=dict(ask="In the first figure, B and D behave alike, and so do C and E. Build the smallest DFA for that machine.", hint="Name each group once. Send every arrow to the group of its old target."))


def witnesses():
    """For every m from 1 to 8, a 3-state NFA over {a, b} whose smallest DFA has m states (found once, checked by ch03_lessons.py)."""
    at = TRI
    rows = {
        1: ("p", "p a>p b>p,r | q | r a>p,q"),
        2: ("p", "p b>q,r | q | r"),
        3: ("p", "p b>q,r | q | r b>p"),
        4: ("q", "p b>r | q | r b>q,r"),
        5: ("q", "p b>q | q a>r | r a>p,q"),
        6: ("r", "p a>q | q a>p,r | r a>p"),
        7: ("p r", "p b>q | q a>p,r | r a>q,r b>p"),
        8: ("r", "p a>p,r | q a>p b>q,r | r a>q b>r"),
    }
    return [named(f"m = {m}", fsm("ab", acc, r, at)) for m, (acc, r) in rows.items()]


F["toc-03-sizes"] = dict(kind="sizes", title="One NFA size, many DFA sizes", hint="Every NFA here has three states. Move m and watch the claims.", machines=witnesses())

# ── Folded examples: one figure for each, machine and all ──
F["toc-03-ex-start-stays"] = dict(kind="sets", title="The start stays live", hint="Every row holds p. Only the rest changes.", tries=["abab", "aab", "ba"], machines=[named("NFA", fsm("ab", "r", "p a>p,q b>p | q b>r | r", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-count-live"] = dict(kind="sets", title="When is r live?", hint="Try strings of length 4 and watch the last row.", tries=["bbab", "abba", "aaaa", "abbb"], machines=[named("NFA", fsm("ab", "r", "p a>p,q b>p | q a>r b>r | r", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-starts-ab"] = dict(kind="tree", title="No guess, one run", hint="A string that starts badly is stuck at once.", tries=["abb", "ba", "aab", "ab"], machines=[named("Starts with ab", fsm("ab", "u", "s a>t | t b>u | u a>u b>u", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-first-last"] = dict(kind="tree", title="Guess the last symbol", hint="A wrong guess stands in F too early and dies.", tries=["aba", "ab", "bb", "a"], machines=[named("First = last", fsm("ab", "F", "s a>A,F b>B,F | A a>A,F b>A | B a>B b>B,F | F", [(0, 0), (1.3, 0), (0, 1.3), (1.3, 1.3)]))])
F["toc-03-ex-gap"] = dict(kind="sets", title="Let one symbol pass", hint="q moves on any symbol: that is the gap.", tries=["aab", "abab", "aba", "bab"], machines=[named("a, gap, b", fsm("ab", "s", "p a>p,q b>p | q a>r b>r | r b>s | s a>s b>s", [(0, 0), (1.3, 0), (0, 1.3), (1.3, 1.3)]))])
F["toc-03-ex-loops-stars"] = dict(kind="sets", title="Loop, arrow, loop", hint="The set dies when an a comes after a b.", tries=["aab", "aba", "bb", "aa"], machines=[named("a*b⁺", fsm("ab", "t", "s a>s b>t | t b>t", line(2, 1.6)))])
F["toc-03-ex-two-rings"] = dict(kind="sets", title="One ring at a time", hint="No arrow leads from p to q, so the letters cannot mix.", tries=["aaa", "bb", "ab", ""], machines=[named("Two rings", fsm("ab", "p q", "s a>p b>q | p a>p | q b>q", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-next-or-later"] = dict(kind="versus", title="The same language over {a, b}", hint="Press “Find a difference”. There is none.", tries=["aab", "bba", "abba"], machines=[named("M: contains ab", fsm("ab", "2", "0 a>0,1 b>0 | 1 b>2 | 2 a>2 b>2", [(0, 0), (1.3, -0.6), (1.3, 0.6)])), named("N: an a, later a b", fsm("ab", "2", "0 a>0,1 b>0 | 1 a>1 b>1,2 | 2 a>2 b>2", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-all-ring"] = dict(kind="sets", title="Stuck is the only “no”", hint="Look for the symbol that empties the set.", tries=["abab", "abb", "b", "aba"], machines=[named("All accept", fsm("ab", "p q", "p a>q | q b>p", line(2, 1.6)))])
F["toc-03-ex-both-sides"] = dict(kind="swap", title="Accepted twice", hint="Each string that ends with 1 has a run in p and a run in q.", tries=["01", "10", "11"], machines=[named("Ends with 1", fsm("01", "q", "p 0>p 1>p,q | q", line(2, 1.6)))])
F["toc-03-ex-swap-empty"] = dict(kind="swap", title="ε on both sides", hint="Try the empty string first.", tries=["", "a", "b"], machines=[named("a*b*", fsm("ab", "q", "p a>p ε>q | q b>q", line(2, 1.6)))])
F["toc-03-ex-only-ab"] = dict(kind="subset", title="The empty set becomes the dead state", hint="∅ is a row like the others, and the DFA has to draw it.", machines=[named("only ab", fsm("ab", "r", "p a>q | q b>r | r", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-exact-or-multiple"] = dict(kind="versus", title="A chain and a ring", hint="They part when the chain has ended and the ring goes on.", tries=["aaa", "aa", "aaaa", ""], machines=[named("Chain", fsm("a", "3", "0 a>1 | 1 a>2 | 2 a>3 | 3", [(0, 0), (1.3, 0), (0, 1.3), (1.3, 1.3)])), named("Ring", fsm("a", "0", "0 a>1 | 1 a>2 | 2 a>0", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-aa-or-bb"] = dict(kind="sets", title="Wait, saw a, saw b, done", hint="Every state is needed at one of the four cuts.", tries=["abba", "abab", "aab"], machines=[named("aa or bb", fsm("ab", "t", "p a>p,q b>p,r | q a>t | r b>t | t a>t b>t", [(0, 0), (1.3, 0), (0, 1.3), (1.3, 1.3)]))])
F["toc-03-ex-one-way"] = dict(kind="sets", title="Forwards only", hint="After the first a, p and q are gone for good.", tries=["a", "", "aa"], machines=[named("Chain of ε", fsm("a", "r", "p ε>q | q ε>r | r a>r", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-longer-is-shorter"] = dict(kind="sets", title="Two ways to s", hint="Read a, then look at what is already live.", tries=["a", "ab", "b"], machines=[named("Two ways", fsm("ab", "s", "p ε>q a>t | q ε>r | r a>s | t b>s | s", [(0, 0), (1.3, 0), (2.6, 0), (0, 1.3), (1.3, 1.3)]))])
F["toc-03-ex-survivors"] = dict(kind="sets", title="The set that empties", hint="One a after a b ends every run.", tries=["aabb", "aaba", "bbbb", "baaa"], machines=[named("a*b*", fsm("ab", "q", "p a>p ε>q | q b>q", line(2, 1.6)))])
F["toc-03-ex-three-loops"] = dict(kind="sets", title="0*1*2*", hint="Letters may be missing, but they may not come back.", tries=["0022", "10", "012"], machines=[named("0*1*2*", fsm("012", "r", "p 0>p ε>q | q 1>q ε>r | r 2>r", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-ring-moves"] = dict(kind="list", title="The same ring, two choices", hint="The two lists differ in one string.", machines=[named("r accepts", fsm("ab", "r", "p a>q | q b>r | r ε>p", [(0, 0), (1.3, -0.6), (1.3, 0.6)]), words=["", "a", "ab", "ba", "aba", "abab"], says="(ab)⁺, one or more rounds", others="ε, and everything that is not ab repeated"), named("p accepts", fsm("ab", "p", "p a>q | q b>r | r ε>p", [(0, 0), (1.3, -0.6), (1.3, 0.6)]), words=["", "a", "ab", "ba", "aba", "abab"], says="(ab)*, any number of rounds", others="everything that is not ab repeated")])
F["toc-03-ex-two-and-three"] = dict(kind="list", title="Lengths made of 2’s and 3’s", hint="Only one string is left out.", machines=[named("Rounds of 2 and 3", fsm("a", "p", "p a>q | q a>p ε>r | r a>t | t a>p", [(0, 0), (1.3, 0), (2.6, 0), (1.3, 1.3)]), words=["", "a", "aa", "aaa", "aaaa", "aaaaa", "aaaaaa"], says="every length except 1", others="only a")])
F["toc-03-ex-tail-slide"] = dict(kind="remove-eps", title="The ring moves back", hint="q takes over the ring of r.", machines=[named("a, then a slide", fsm("ab", "r", "p a>q | q ε>r | r", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-double-slide"] = dict(kind="remove-eps", title="Slide twice, then read", hint="Compare the three rows when it is done.", machines=[named("Two slides", fsm("ab", "s", "p ε>q | q ε>r | r a>r b>s | s", [(0, 0), (1.3, 0), (0, 1.3), (1.3, 1.3)]))])
F["toc-03-ex-count-arrows"] = dict(kind="remove-eps", title="Five arrows become nine", hint="Fewer kinds of move, more arrows.", machines=[named("a*b*a*", fsm("ab", "r", "p a>p ε>q | q b>q ε>r | r a>r", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-union-count"] = dict(kind="join", title="One start, two choices", hint="The choice is made before the first symbol.", op="union", tries=["aa", "bb", "", "aab"], machines=[named("aa", fsm("ab", "r", "p a>q | q a>r | r", [(0, 0), (1.3, -0.6), (1.3, 0.6)])), named("b*", fsm("ab", "t", "t b>t", line(1)))])
F["toc-03-ex-two-bridges"] = dict(kind="join", title="One bridge from every ring", hint="Test a string that starts with b.", op="concat", tries=["a", "b", "abb", "ba"], machines=[named("a or b", fsm("ab", "q r", "p a>q b>r | q | r", [(0, 0), (1.3, -0.6), (1.3, 0.6)])), named("b*", fsm("ab", "t", "t b>t", line(1)))])
F["toc-03-ex-plus-star"] = dict(kind="join", title="Where the star gets its ε", hint="Test the empty string.", op="star", tries=["", "ab", "abab", "aba"], machines=[named("ab", fsm("ab", "r", "p a>q | q b>r | r", [(0, 0), (1.3, -0.6), (1.3, 0.6)])), named("b*", fsm("ab", "t", "t b>t", line(1)))])
F["toc-03-ex-no-gap"] = dict(kind="subset", title="Two rows", hint="Both rows go to the same places.", machines=[named("Ends with a", fsm("ab", "q", "p a>p,q b>p | q", line(2, 1.6)))])
F["toc-03-ex-first-row"] = dict(kind="subset", title="Close before the first row", hint="The first row has two states and a ring.", machines=[named("a*b*", fsm("ab", "q", "p a>p ε>q | q b>q", line(2, 1.6)))])
F["toc-03-ex-all-four"] = dict(kind="subset", title="Every set appears", hint="Three arrows are enough to reach all four sets.", machines=[named("Two states", fsm("ab", "q", "p a>q | q b>p,q", line(2, 1.6)))])
F["toc-03-ex-front-to-end"] = dict(kind="reverse", title="Turn “starts with a” round", hint="The loops now stand at the start: a guess.", tries=["ab", "ba", "aab"], machines=[named("starts with a", fsm("ab", "1", "0 a>1 | 1 a>1 b>1", line(2, 1.6)))])
F["toc-03-ex-own-reverse"] = dict(kind="reverse", title="Nothing changes", hint="Compare the two pictures.", tries=["aab", "aba", "ab"], machines=[named("even number of a’s", fsm("ab", "e", "e a>o b>e | o a>e b>o", line(2, 1.6)))])
F["toc-03-ex-three-backwards"] = dict(kind="reverse", title="A machine that looks the same both ways", hint="6 is 110, and backwards 011 is 3.", tries=["110", "1001", "10"], machines=[named("divisible by 3", fsm("01", "0", "0 0>0 1>1 | 1 0>2 1>0 | 2 0>1 1>2", line(3)))])
F["toc-03-ex-rest-fixed"] = dict(kind="subset", title="Ends with ab: three rows", hint="The set pqr never appears.", machines=[named("Ends with ab", fsm("ab", "r", "p a>p,q b>p | q b>r | r", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-among-three"] = dict(kind="minimise", title="Count the steps since the last a", hint="Each round needs one symbol more to tell two distances apart.", machines=[named("Steps since the last a", fsm("ab", "0 1 2", "3 a>0 b>3 | 0 a>0 b>1 | 1 a>0 b>2 | 2 a>0 b>3", [(0, 0), (1.3, 1.3), (0, 1.3), (1.3, 0)]))])
F["toc-03-ex-both-ends"] = dict(kind="sets", title="A first check, then a guess", hint="A first b empties the set for good.", tries=["aab", "abab", "bab", "ab"], machines=[named("Both ends", fsm("ab", "r", "s a>p,q | p a>p,q b>p | q a>r b>r | r", [(0, 0), (1.3, 0), (0, 1.3), (1.3, 1.3)]))])
F["toc-03-ex-wasteful"] = dict(kind="sizes", title="Three states, one answer", hint="Every row accepts, so all rows merge.", machines=[named("Accepts everything", fsm("ab", "p", "p a>p,q b>p | q b>r | r", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-dfa-is-nfa"] = dict(kind="subset", title="One state in every set", hint="The braces hold one name each.", machines=[named("Contains ab", fsm("ab", "2", "0 a>1 b>0 | 1 a>1 b>2 | 2 a>2 b>2", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-no-gaps"] = dict(kind="sizes", title="Seven sets, and no ∅", hint="One extra arrow is enough to reach every non-empty set.", machines=[named("No gaps", fsm("ab", "r", "p a>p,r b>q | q a>q b>r | r a>r b>p", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-one-table-three"] = dict(kind="product", title="Three of four accept", hint="Switch between And, Or and But not.", op="or", machines=[named("Even a’s", fsm("ab", "e", "e a>o b>e | o a>e b>o", line(2, 1.6))), named("Ends in b", fsm("ab", "y", "x a>x b>y | y a>x b>y", line(2, 1.6)))])
F["toc-03-ex-never-meet"] = dict(kind="product", title="Four pairs of eight", hint="Press And: no ring at all.", op="and", machines=[named("Ring of 2", fsm("a", "0", "0 a>1 | 1 a>0", line(2, 1.6))), named("Ring of 4", fsm("a", "3", "0 a>1 | 1 a>2 | 2 a>3 | 3 a>0", [(0, 0), (1.3, 0), (2.6, 0), (1.3, 1.3)]))])
F["toc-03-ex-but-not"] = dict(kind="product", title="A pair that is never reached", hint="The table stops at three rows.", op="minus", machines=[named("Contains a", fsm("ab", "y", "n a>y b>n | y a>y b>y", line(2, 1.6))), named("Ends in a", fsm("ab", "z", "x a>z b>x | z a>z b>x", line(2, 1.6)))])
F["toc-03-ex-no-ab"] = dict(kind="swap", title="Every string changes its answer", hint="Press the button: no string gets the same answer twice.", tries=["bba", "ab", "", "aab"], machines=[named("Contains ab", fsm("ab", "2", "0 a>1 b>0 | 1 a>1 b>2 | 2 a>2 b>2", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-not-both"] = dict(kind="product", title="At least one fails", hint="Both small machines are already swapped here. Press Or.", op="or", machines=[named("Odd number of a’s", fsm("ab", "o", "e a>o b>e | o a>e b>o", line(2, 1.6))), named("Does not end in b", fsm("ab", "x", "x a>x b>y | y a>x b>y", line(2, 1.6)))])
F["toc-03-ex-count-rest"] = dict(kind="complement", title="Complete, then swap", hint="The dead state becomes an accepting trap.", tries=["abb", "ba", "aab", ""], says={"yes": "strings that start with ab", "no": "every other string"}, deadAt=[1.3, 1.3], machines=[named("starts with ab", fsm("ab", "2", "0 a>1 | 1 b>2 | 2 a>2 b>2", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-longer-pattern"] = dict(kind="inside", title="No bad pair", hint="Then switch the direction and find ab.", machines=[named("Contains aab", fsm("ab", "3", "0 a>1 b>0 | 1 a>2 b>0 | 2 a>2 b>3 | 3 a>3 b>3", [(0, 0), (1.3, 0), (0, 1.3), (1.3, 1.3)])), named("Contains ab", fsm("ab", "2", "0 a>1 b>0 | 1 a>1 b>2 | 2 a>2 b>2", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-even-trap"] = dict(kind="inside", title="A bad pair in each direction", hint="The first bad pair comes after one symbol.", machines=[named("Even a’s", fsm("ab", "e", "e a>o b>e | o a>e b>o", line(2, 1.6))), named("Even length", fsm("ab", "0", "0 a>1 b>1 | 1 a>0 b>0", line(2, 1.6)))])
F["toc-03-ex-changes"] = dict(kind="inside", title="First and last symbol decide", hint="The second direction fails at once, on ε.", machines=[named("Starts and ends with a", fsm("ab", "A", "s a>A b>x | A a>A b>B | B a>A b>B | x a>x b>x", [(0, 0), (1.3, 0), (2.6, 0), (1.3, 1.3)])), named("As many ab as ba", fsm("ab", "s A Y", "s a>A b>Y | A a>A b>B | B a>A b>B | Y a>X b>Y | X a>X b>Y", [(0, 0), (1.3, 0), (2.6, 0), (0.65, 1.3), (1.95, 1.3)]))])
F["toc-03-ex-try-empty"] = dict(kind="equal", title="They differ at once", hint="The first pair already disagrees.", machines=[named("a*", fsm("a", "0", "0 a>0", line(1))), named("a⁺", fsm("a", "1", "0 a>1 | 1 a>1", line(2, 1.6)))])
F["toc-03-ex-useless-copy"] = dict(kind="equal", title="Three pairs, no difference", hint="y in M is paired with y and with z.", machines=[named("Ends in b", fsm("ab", "y", "x a>x b>y | y a>x b>y", line(2, 1.6))), named("With a copy", fsm("ab", "y z", "x a>x b>y | y a>x b>z | z a>x b>y", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-late-witness"] = dict(kind="equal", title="Three pairs agree, the fourth does not", hint="Do not stop before no new pair appears.", machines=[named("At least 3", fsm("a", "3", "0 a>1 | 1 a>2 | 2 a>3 | 3 a>3", [(0, 0), (1.3, 0), (0, 1.3), (1.3, 1.3)])), named("At least 4", fsm("a", "4", "0 a>1 | 1 a>2 | 2 a>3 | 3 a>4 | 4 a>4", [(0, 0), (1.3, 0), (2.6, 0), (0.65, 1.3), (1.95, 1.3)]))])
F["toc-03-ex-everything"] = dict(kind="minimise", title="Nothing to split", hint="One group from the start to the end.", machines=[named("All accept", fsm("ab", "p q r", "p a>q b>r | q a>q b>r | r a>p b>q", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-one-per-round"] = dict(kind="minimise", title="The news travels backwards", hint="One state leaves the group in every round.", machines=[named("At least three a’s", fsm("a", "3", "0 a>1 | 1 a>2 | 2 a>3 | 3 a>3", [(0, 0), (1.3, 0), (0, 1.3), (1.3, 1.3)]))])
F["toc-03-ex-mod-four"] = dict(kind="minimise", title="Remainders 1 and 3 merge", hint="The rows of 0 and 2 are equal, but their answers are not.", machines=[named("Divisible by 4", fsm("01", "0", "0 0>0 1>1 | 1 0>2 1>3 | 2 0>0 1>1 | 3 0>2 1>3", [(0, 0.65), (1.3, 0), (1.3, 1.3), (2.6, 0.65)]))])
F["toc-03-ex-half-marked"] = dict(kind="pair-table", title="Two boxes stay empty", hint="The two empty boxes only lead to each other.", machines=[named("Ring of 4", fsm("a", "0 2", "0 a>1 | 1 a>2 | 2 a>3 | 3 a>0", [(0, 0), (1.3, 0), (2.6, 0), (1.3, 1.3)]))])
F["toc-03-ex-waiting-box"] = dict(kind="pair-table", title="Marked one after another", hint="Read the number in the box 01.", machines=[named("At least three a’s", fsm("a", "3", "0 a>1 | 1 a>2 | 2 a>3 | 3 a>3", [(0, 0), (1.3, 0), (0, 1.3), (1.3, 1.3)]))])
F["toc-03-ex-wrong-table"] = dict(kind="pair-table", title="A full group of three", hint="AB, AC and BC are empty together.", machines=[named("Three equal states", fsm("ab", "D", "A a>B b>D | B a>C b>D | C a>A b>D | D a>D b>D", [(0, 0), (1.3, 0), (0, 1.3), (1.3, 1.3)]))])
F["toc-03-ex-at-once"] = dict(kind="pair-table", title="Marked before any symbol", hint="The 0 in the box xz means: told apart by the empty string.", machines=[named("Ends with ab", fsm("ab", "z", "x a>y b>x | y a>y b>z | z a>y b>x", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-which-string"] = dict(kind="pair", title="Tokens that meet stay together", hint="Follow the symbol that keeps the tokens apart.", pair=["x", "y"], machines=[named("Ends with ab", fsm("ab", "z", "x a>y b>x | y a>y b>z | z a>y b>x", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-mod-six"] = dict(kind="pair", title="Equal rows, equal answers", hint="The tokens meet after one symbol, whichever it is.", pair=["1", "4"], machines=[named("Divisible by 6", fsm("01", "0", "0 0>0 1>1 | 1 0>2 1>3 | 2 0>4 1>5 | 3 0>0 1>1 | 4 0>2 1>3 | 5 0>4 1>5", [(0, 0), (1.3, 0), (2.6, 0), (0, 1.3), (1.3, 1.3), (2.6, 1.3)]))])
F["toc-03-ex-longest-string"] = dict(kind="change", title="Take the longest string away", hint="Without aab only {b} is left: 3 states.", how="remove", w="aab", machines=[named("b or aab", fsm("ab", "3", "0 a>1 b>3 | 1 a>2 b>x | 2 a>x b>3 | 3 a>x b>x | x a>x b>x", [(0, 0), (1.3, 0), (2.6, 0), (1.3, 1.3), (2.6, 1.3)]))])
F["toc-03-ex-one-hole"] = dict(kind="change", title="Cut a hole", hint="Remove the string a and compare the two machines.", how="remove", w="a", machines=[named("a*", fsm("a", "0", "0 a>0", line(1)))])
F["toc-03-ex-twice"] = dict(kind="change", title="Twice the language", hint="Switch between the two languages.", how="twice", w="a", machines=[named("a⁺", fsm("a", "1", "0 a>1 | 1 a>1", line(2, 1.6))), named("even length", fsm("a", "0", "0 a>1 | 1 a>0", line(2, 1.6)))])
F["toc-03-ex-equal-rows"] = dict(kind="minimise-writer", title="B and C are one", hint="The first split is already the last one.", writer=writer("A 0>B/0 1>C/0 | B 0>A/1 1>C/0 | C 0>A/1 1>C/0", [(0, 0), (1.3, 0), (0.65, 1.3)]))
F["toc-03-ex-trade-places"] = dict(kind="minimise-writer", title="One group, for ever", hint="Different rows, the same output for every input.", writer=writer("A 0>B/0 1>A/1 | B 0>A/0 1>B/1", line(2, 1.6)))
F["toc-03-ex-three-rounds"] = dict(kind="minimise-writer", title="Two more splits", hint="Watch when A and C part.", writer=writer("A 0>C/0 1>E/0 | B 0>D/1 1>A/0 | C 0>C/0 1>C/0 | D 0>B/1 1>A/0 | E 0>D/0 1>D/0", [(0, 0), (1.3, 0), (2.6, 0), (0, 1.3), (1.3, 1.3)]))
F["toc-03-ex-flip"] = dict(kind="writes", title="No memory", hint="Every bit is turned over on its own.", tries=["0110", "111", "0"], writers=[dict(name="Turn every bit", writer=writer("S 0>S/1 1>S/0", line(1)), says="One state remembers nothing, so each bit is changed on its own: 0 becomes 1 and 1 becomes 0. This is the 1’s complement.")])
F["toc-03-ex-share-or-not"] = dict(kind="writes", title="Overlap or not", hint="Switch between the two machines on the same string.", tries=["1111", "0110", "11011"], writers=[dict(name="Matches may overlap", writer=writer("Z 0>Z/0 1>O/0 | O 0>Z/0 1>O/1", line(2, 1.6)), says="O means “the last bit was 1”. After a match the machine stays in O, so one 1 can belong to two matches."), dict(name="Matches are separate", writer=writer("Z 0>Z/0 1>O/0 | O 0>Z/0 1>Z/1", line(2, 1.6)), says="O means “one 1 that is not used yet”. After a match the machine goes back to Z, so every 1 is used once.")])
F["toc-03-ex-every-second"] = dict(kind="writes", title="Every second 1", hint="The zeros between the ones do not matter.", tries=["11011", "1001", "111"], writers=[dict(name="Every second 1", writer=writer("E 0>E/0 1>O/0 | O 0>O/0 1>E/1", line(2, 1.6)), says="E: an even number of 1’s so far. O: an odd number. The machine writes 1 only when it goes from O back to E, at every second 1.")])
F["toc-03-ex-last-carry"] = dict(kind="adder", title="One pair of zeros more", hint="The last step only empties the carry.", a="011", b="001")
F["toc-03-ex-times-three"] = dict(kind="writes", title="The carry is the state", hint="Give the number two extra zeros on the left, so that the carry can come out.", tries=["10100", "11000", "0100"], writers=[dict(name="Times 3", writer=writer("0 0>0/0 1>1/1 | 1 0>0/1 1>2/0 | 2 0>1/0 1>2/1", line(3)), says="The state is the carry: 0, 1 or 2. For a bit b the machine works out 3b + carry, writes its last bit and keeps the rest.", number=True)])
F["toc-03-ex-divide-three"] = dict(kind="writes", title="Long division", hint="The state after the last bit is the remainder.", tries=["1001", "1110", "0111"], writers=[dict(name="Divide by 3", writer=writer("0 0>0/0 1>1/0 | 1 0>2/0 1>0/1 | 2 0>1/1 1>2/1", line(3)), says="The state is the remainder so far. The machine works out 2 · remainder + bit, writes how often 3 goes into it, and keeps what is left.")])
F["toc-03-ex-reset"] = dict(kind="merge", title="All tokens jump to A", hint="Compare 1 with 0.", tries=["1", "0", "01"], machines=[named("With a reset", fsm("01", "", "A 0>B 1>A | B 0>C 1>A | C 0>A 1>A", [(0, 0), (1.3, 0), (0.65, 1.3)]))])
F["toc-03-ex-no-merge"] = dict(kind="merge", title="Always three tokens", hint="Press “Find the shortest”: there is none.", tries=["01", "110", "0011"], machines=[named("Only rearranges", fsm("01", "", "A 0>B 1>A | B 0>C 1>C | C 0>A 1>B", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-slow-merge"] = dict(kind="merge", title="Merge, turn, turn, merge", hint="Only 1 merges, and only from C.", tries=["1001", "11", "100"], machines=[named("Slow ring", fsm("01", "", "A 0>B 1>A | B 0>C 1>B | C 0>A 1>A", [(0, 0), (1.3, -0.6), (1.3, 0.6)]))])
F["toc-03-ex-same-length"] = dict(kind="convert", title="One symbol more", hint="The Moore output starts before the input does.", tries=["110", "011", "1"], writer=writer("E 0>E/0 1>O/1 | O 0>O/1 1>E/0", line(2, 1.6)))
F["toc-03-ex-nothing-splits"] = dict(kind="convert", title="The output moves into the state", hint="Each state has one output, so nothing splits.", tries=["0110", "10", "111"], writer=writer("Z 0>Z/0 1>O/1 | O 0>Z/0 1>O/1", line(2, 1.6)))
F["toc-03-ex-full-split"] = dict(kind="convert", title="Two states become four", hint="Every state is entered with both outputs.", tries=["0110", "11", "010"], writer=writer("P 0>P/0 1>Q/1 | Q 0>P/1 1>Q/0", line(2, 1.6)))


def text(spec):
    return json.dumps(spec, ensure_ascii=False, indent=1) + "\n"


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name, spec in F.items():
        with open(os.path.join(OUT, f"{name}.json"), "w", encoding="utf-8") as f:
            f.write(text(spec))
    print(f"{len(F)} figures written")
