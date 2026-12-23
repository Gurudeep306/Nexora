"""Chapter 6: writes its figure files (machines/dm-06-*.json). Edit a figure here, never in the JSON:

    python3 content/gate-notes/_checks/dm/_figs06.py --write

Without --write it only checks that the files are as written here (ch06_lessons.py does that too).
"""
import json
import os
import sys

from dmlib import ROOT

DIR = os.path.join(ROOT, "content/gate-notes/dm/machines")
F = {}


def fig(name, view, title, hint=None, rest=None, **data):
    f = {"kind": "discrete", "view": f"posets/{view}", "title": title}
    if hint:
        f["hint"] = hint
    if rest:
        f["rest"] = "last"
    f["data"] = data
    assert name not in F, name
    F[name] = f


CROSSED = "0<a<c<1 0<b<d<1 a<d b<c"
PENTAGON = "0<a<b<1 0<c<1"
DIAMOND = "0<a<1 0<b<1 0<c<1"
SQUARE = "0<a<1 0<b<1"
CUBE = "∅ a b c ab ac bc abc"
D12 = "1 2 3 4 6 12"
D36 = "1 2 3 4 6 9 12 18 36"
CROSS_AT = {"0": [0, 0], "a": [-0.55, -0.7], "b": [0.55, -0.7], "c": [-0.55, -1.7], "d": [0.55, -1.7], "1": [0, -2.4]}
PENTA_AT = {"0": [0, 0], "a": [-0.6, -0.7], "b": [-0.6, -1.5], "c": [0.6, -1.1], "1": [0, -2.2]}

# ── Lesson 1 ────────────────────────────────────────────────────────────────
fig("path", "path", "Can the two be compared?", "Only rising paths count.", kind="divides", tries=[D12], pairs=["2 12", "4 6", "12 3", "3 4"])
fig("test", "test", "Three tests, one witness", "aa is the loop (a, a), and ab is the pair (a, b).", tries=["aa bb cc ab bc ac", "aa bb ab bc", "aa bb cc ab bc", "aa bb cc ab ba", "aa bb cc dd ab ac bd cd ad"])
fig("ex-test-missing", "test", "One shortcut is missing", named=[["As given", "11 22 33 12 23"], ["With (1, 3)", "11 22 33 12 23 13"]])
fig("ex-test-minus", "test", "Two numbers that divide each other", named=[["−2, −1, 1, 2", "mm nn pp qq nm nq np pn pm pq mq qm"], ["Only 1 and 2", "pp qq pq"]], labels={"m": "−2", "n": "−1", "p": "1", "q": "2"})
fig("ex-collapse", "collapse", "Towns that reach each other become one class", "An arrow is a one-way road.", tries=["ab ba bc cd dc be", "ab bc ca cd", "ab bc ac"])
fig("ex-union", "test", "Each is an order; the two together are not", named=[["R", "aa bb cc ab ac"], ["S", "aa bb cc ba bc"], ["R ∪ S", "aa bb cc ab ac ba bc"], ["R ∩ S", "aa bb cc"]])
fig("hasse", "hasse", "From every pair to the Hasse diagram", "An edge goes when a path through another number already tells it.", True, tries=["1 2 3 6", "1 2 3 4 6 12", "2 4 5 10 12 20 25"])
fig("ex-hasse-chain", "hasse", "Powers of two stand in one line", rest=True, tries=["1 2 4 8", "1 2 4 8 16"])
fig("ex-hasse-back", "path", "From a and b everything above is reached", kind="pairs", tries=["ac bc cd ce"], pairs=["a d", "b e", "d e", "a b"])
fig("ex-hasse-sets", "hasse", "Subsets of a set with 2 and 3 members", "ab stands for {a, b}.", True, kind="subset", tries=["∅ a b ab", CUBE])
fig("ex-hasse-most", "hasse", "Three below three: nine edges", rest=True, kind="pairs", tries=["ad ae af bd be bf cd ce cf", "ab bc ac"])
fig("ex-hasse-shapes", "hasse", "Three elements, five drawings", rest=True, kind="pairs", tries=["a b c", "ab c", "ab ac", "ac bc", "ab bc"])
fig("keep", "keep", "Keep only what is needed", order="1 2 3 6 12", clue="Start at 1: which numbers above it are not reached over another one?")
fig("product", "product", "Compare in both parts, or the first part first", "12 stands for the pair (1, 2).", tries=["11", "02", "00"])
fig("ex-digits", "places", "Digit by digit, from the last place", by="all", tries=["145 265", "145 1000", "2413 1999"])
fig("ex-pairs", "product", "The dictionary order is one line", tries=["11", "20"], by="first")
fig("ex-refine", "hasse", "Finer partitions stand lower", "ab|c is the partition with the blocks {a, b} and {c}.", True, kind="refine", tries=["a|b|c ab|c ac|b a|bc abc", "a|b|c|d ab|c|d ab|cd abc|d abcd"])

# ── Lesson 2 ────────────────────────────────────────────────────────────────
fig("ends", "ends", "Minimal is a matter of edges, least of everything", kind="divides", tries=["2 3 4 6 12 18", "1 2 3 4 6 12", "2 3 6"])
fig("flow", "flow", "One true element, one false element", "T flows to everything above, F to everything below.", order="ac bc bd ce de", tries=["a=T b=F", "b=T", "c=F d=T", "e=F"])
fig("ex-ends-primes", "ends", "From 2 to 10 under “divides”", kind="divides", tries=["2 3 4 5 6 7 8 9 10"])
fig("ex-ends-proper", "ends", "Subsets without ∅ and without the whole set", "ab stands for {a, b}.", kind="subset", tries=["a b c ab ac bc", CUBE])
fig("ex-ends-difference", "places", "The first difference decides", "The places stand for 3, 2 and 1.", by="first", tries=["011 100", "110 101", "010 011"], heads=["U", "V"], why="A 1 means: this number is in the set. The largest number in only one of the two sets is the first place where the rows differ.")
fig("ex-flow-count", "flow", "What does one value force?", order="ac bc bd", tries=["b=T", "b=F a=T", "b=F a=F"])
fig("cut", "cut", "Levels, and a longest chain through them", "Each level is one antichain. Switch to chains to cut the other way.", kind="divides", tries=["1 2 3 4 5 6 7 8", D12, "2 3 5 7"])
fig("ex-chain-edges", "cut", "Five levels for 36", kind="divides", tries=[D36])
fig("ex-chain-cover", "cut", "Five chains, five numbers that never compare", kind="divides", tries=["1 2 3 4 5 6 7 8 9 10"], by="chains")
fig("ex-chain-sets", "cut", "Sets of one size form a level", "ab stands for {a, b}.", kind="subset", tries=[CUBE])
fig("ex-chain-pigeon", "cut", "Ten tasks on three levels", tries=["ae af bf bg cg eh fi gj d"], by="slices")
fig("antichain", "pick", "Find a largest antichain", want="antichain", kind="divides", order="1 2 3 4 6 8 9 12", clue="Try numbers of one level first, then see if a mixed choice is larger.")
fig("orders", "orders", "Every path down the tree is one total order", rest=True, tries=["ab ac cd", "ac bc cd", "ac bc bd"])
fig("ways", "ways", "Count without listing", "A number counts the ways to get there.", tries=["ac bc bd", "ab cd", "sa sb sc at bt ct"])
fig("ex-orders-two", "orders", "Two chains, six ways to shuffle them", rest=True, tries=["ab cd"])
fig("ex-orders-tree", "sizes", "5040 divided by 63", tries=["ra rb ac ad be bf", "ab ac cd"])
fig("ex-orders-ends", "ways", "The ends are fixed, the middle is free", tries=["sa sb sc at bt ct", "sa ab sc bt ct"])
fig("ex-orders-grid", "ways", "Five ways from 1 to 12", "a, b, c, d, e, f stand for 1, 2, 3, 4, 6, 12.", tries=["ab ac bd be ce df ef"])

# ── Lesson 3 ────────────────────────────────────────────────────────────────
fig("bounds", "bounds", "Light the bounds, then take the closest", kind="divides", tries=[D36], sets=["4 6", "2 9", "4 12", "12 18"])
fig("two-lowest", "bounds", "Two lowest bounds, so no join", kind="divides", tries=["1 2 3 12 18 36"], sets=["2 3", "12 18", "2 12"])
fig("ex-bounds-divisors", "bounds", "In the divisors of 30", kind="divides", tries=["1 2 3 5 6 10 15 30"], sets=["6 10", "5 30", "2 15"])
fig("ex-bounds-three", "bounds", "Three elements at once", kind="divides", tries=[D36], sets=["4 6 9", "4 6", "9 12"])
fig("ex-bounds-partitions", "bounds", "Blocks that touch are merged", "ab|c|d has the blocks {a, b}, {c} and {d}.", kind="refine", tries=["a|b|c|d ab|c|d a|bc|d abc|d ab|cd abcd"], sets=["ab|c|d a|bc|d", "ab|cd abc|d"])
fig("pairs", "pairs", "One bad pair is enough", tries=[CROSSED, PENTAGON, "0<a<c 0<b<c", "0<a 0<b"])
fig("ex-lattice-small", "pairs", "Three small sets of numbers", kind="divides", tries=["1 2 3 6", "1 2 3", "2 4 8"])
fig("ex-lattice-middle", "pairs", "The middle element is the missing join", tries=["0<a<x<c<1 0<b<x<d<1"])
fig("ex-lattice-sub", "pairs", "Without 6, the join of 2 and 3 moves up", kind="divides", tries=["1 2 3 12", D12])
fig("ex-lattice-five", "pairs", "Five elements, five lattices", tries=["0<a<b<c<1", PENTAGON, "0<a<b<1 a<c<1", "0<a<c<1 0<b<c", DIAMOND])
fig("ex-lattice-pairs", "pairs", "Before and after adding c < d", tries=[CROSSED, "0<a<c<d<1 0<b<c"])
fig("nojoin", "pick", "Find the pair that fails", want="nojoin", order="0<a<c<e<1 0<b<c b<d<e a<d", clue="Look for a crossed square.")
fig("complete", "complete", "A new set only when a pair asks", "ab stands for {a, b}.", kind="subset", tries=["a b abc", "ab bc abd abcd", "a b"])
fig("ex-complete-meet", "complete", "One set under both", kind="subset", tries=["ab bc abc", "∅ ab bc abc"])
fig("ex-complete-numbers", "complete", "A top, a bottom and a middle", kind="divides", tries=["2 3 12 18", "4 6"])
fig("ex-complete-sets", "complete", "∅ is not enough here", "123 stands for {1, 2, 3}.", kind="subset", tries=["1 2 123 124 1234"])
L = {"The pentagon": {"order": PENTAGON, "at": PENTA_AT}, "The diamond": {"order": DIAMOND}, "Subsets of three": {"kind": "subset", "order": CUBE}, "Divisors of 12": {"kind": "divides", "order": D12}}


def lattices(*names):
    return [{"name": n, **L[n]} for n in names or L]


fig("law", "law", "Try a law on a small lattice", "The small letters show where x, y and z stand.", laws=["x ∨ (x ∧ y) = x", "x ∧ (y ∨ z) = (x ∧ y) ∨ z", "(x ∨ y) ∨ z = x ∨ (y ∨ z)"], lattices=lattices())
fig("ex-law-absorb", "law", "x swallows the rest", laws=["x ∧ (x ∨ (y ∧ z)) = x", "x ∨ (y ∧ x) = x"], lattices=lattices("The diamond", "The pentagon"))
fig("ex-law-half", "law", "One side is always below the other", laws=["(x ∧ y) ∨ (x ∧ z) ≤ x ∧ (y ∨ z)"], lattices=lattices("The diamond", "The pentagon", "Subsets of three"))
fig("ex-law-modular", "law", "x ∧ z stands for an element below z", "Writing x ∧ z for x makes sure that it is below z.", laws=["(x ∧ z) ∨ (y ∧ z) = ((x ∧ z) ∨ y) ∧ z"], lattices=lattices("The pentagon", "The diamond"), pick="a c b")

# ── Lesson 4 ────────────────────────────────────────────────────────────────
DIST = "x ∧ (y ∨ z) = (x ∧ y) ∨ (x ∧ z)"
DUAL = "x ∨ (y ∧ z) = (x ∨ y) ∧ (x ∨ z)"
fig("both", "law", "Both sides of the distributive law", laws=[DIST, DUAL], lattices=lattices("The diamond", "The pentagon", "Subsets of three", "Divisors of 12"))
fig("twins", "twins", "Do two partners look the same?", tries=["0<a<b<d<1 0<c<d", DIAMOND, "0<a<c<1 0<b<c", "0<a<c<1 0<b<d<1 a<d"])
fig("ex-dist-line", "twins", "No two partners look the same", tries=["0<a<b<1", SQUARE])
fig("ex-dist-count", "law", "The pentagon fails for two choices", laws=[DIST], lattices=lattices("The pentagon", "The diamond"))
fig("ex-dist-cube", "bounds", "{a} and {c} join in ac, outside the five", "The five are ∅, a, ab, c and abc. Here ab stands for {a, b}.", kind="subset", tries=[CUBE], sets=["a c", "ab c"])
fig("ex-dist-numbers", "twins", "Five numbers, one diamond", kind="divides", tries=["1 2 3 5 30", "1 2 3 5 6 10 15 30"])
fig("five", "pick", "Find the five", want="five", order="0<a<b<e<1 0<c<e 0<d<1", clue="Pick an element with two partners that have the same meet and the same join.")
fig("partners", "partners", "Try every partner", tries=["0<a<b<1 0<c<1 0<d<1"], of=["a", "c", "0"])
fig("ex-comp-line", "partners", "A line of four", kind="divides", tries=["1 2 4 8"], of=["2", "1"])
fig("ex-comp-twelve", "partners", "Divisors of 12", kind="divides", tries=[D12], of=["4", "2", "3", "6"])
fig("ex-comp-two", "partners", "Two complements, one above the other", tries=[PENTAGON], at=PENTA_AT, of=["c", "a", "b"])
fig("complements", "pick", "Find all complements", want="complements", order="0<a<c<1 0<b<c 0<d<e<1 0<f<1", of=["a"], clue="Drop what compares with a. Then ask for the join and the meet.")
fig("cube", "cube", "One lattice, three names", "The dots stay; only the names change.")
fig("divisors", "divisors", "Is a prime there twice?", tries=["30", "12", "42", "36"])
fig("ex-bool-six", "divisors", "6 and 8", tries=["6", "8"])
fig("ex-bool-bits", "cube", "Bit strings are subsets")
fig("ex-bool-count", "divisors", "24 and 30: the same number of divisors", tries=["24", "30"])


def files():
    return {f"dm-06-{k}.json": json.dumps(v, ensure_ascii=False, indent=2) + "\n" for k, v in F.items()}


if __name__ == "__main__":
    for name, text in files().items():
        path = os.path.join(DIR, name)
        if "--write" in sys.argv:
            open(path, "w", encoding="utf-8").write(text)
        assert open(path, encoding="utf-8").read() == text, f"{name}: run _figs06.py --write"
    print(f"{len(F)} figure files")
