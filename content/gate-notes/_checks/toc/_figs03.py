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


def text(spec):
    return json.dumps(spec, ensure_ascii=False, indent=1) + "\n"


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name, spec in F.items():
        with open(os.path.join(OUT, f"{name}.json"), "w", encoding="utf-8") as f:
            f.write(text(spec))
    print(f"{len(F)} figures written")
