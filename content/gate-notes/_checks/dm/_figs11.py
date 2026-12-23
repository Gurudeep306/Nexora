"""Chapter 11: the graphs of the lessons, and the figure files made from them.

    python3 content/gate-notes/_checks/dm/_figs11.py --write    # writes machines/dm-11-*.json

A graph is written once, here: the figures and the check scripts read the same text ("ab bc" is two edges).
Run without --write (as the checks do) it fails when a file is not what this script makes.
"""
import json
import os
import sys

from dmlib import ROOT

MACHINES = os.path.join(ROOT, "content/gate-notes/dm/machines")

# ── Graphs ──────────────────────────────────────────────────────────────────
KITE = "ab bc ca cd"
HOUSE = "ab bc cd de ea be"
BOWTIE = "ab bc ca cd de ec"
PATH4 = "ab bc cd"
C5 = "ab bc cd de ea"
C6 = "ab bc cd de ef fa"
K4 = "ab ac ad bc bd cd"
STAR3 = "oa ob oc"
SQUARE_DIAGONAL = "ab bc cd da ac"
TWO_TRIANGLES = "ab bc ca de ef fd"
PRISM = "ab bc ca de ef fd ad be cf"
K33 = "14 15 16 24 25 26 34 35 36"
ARROWS = "ab bc ca ad dc"
TOURNAMENT = "ab bc cd da ac bd"
# Same degrees 3 2 2 2 1, other shape: a triangle with a tail, a square with a tail … see the lesson.
TAILED_SQUARE = "ab bc cd da de"
LONG_TRIANGLE = "12 23 31 34 45"
# Two trees with degrees 3 2 2 1 1 1: the vertex of degree 3 has neighbours of degrees 2 2 1 in one, 2 1 1 in the other.
MIDDLE_BRANCH = "ab bc cd de cf"
END_BRANCH = "12 23 34 45 26"


FIGS = {}


def fig(name, view, title, data=None, hint=None, rest=None):
    spec = {"kind": "discrete", "view": f"graphs/{view}", "title": title}
    if hint:
        spec["hint"] = hint
    if rest:
        spec["rest"] = rest
    spec["data"] = data or {}
    assert name not in FIGS, name
    FIGS[name] = spec


# ── Lesson 1: degrees ───────────────────────────────────────────────────────
fig("degrees", "degrees", "Every edge adds two to the sum of degrees", {"tries": [KITE, C5, "ab ac ad ae af ag ah"]},
    "The number beside a vertex is its degree so far.", "last")
fig("share", "share", "How many vertices can 25 edges serve?", {"m": 25, "d": 3}, "The number in a circle is the degree of that vertex.", "last")
fig("ex-ledger", "ledger", "What is left goes to the unknown vertices", {"m": 15, "known": [[4, 2], [2, 5]], "rest": 3}, rest="last")
fig("ex-loop", "degrees", "A loop puts both ends on one vertex", {"tries": ["ab bb bc bc", "aa ab"], "loops": True}, "The number beside a vertex is its degree so far.", "last")
fig("ex-inout", "inout", "Every arrow leaves once and enters once", {"tries": [TOURNAMENT, ARROWS]}, "Beside a vertex: in-degree | out-degree.", "last")
fig("ex-regular", "regular", "Can everybody have the same degree?", {"n": 6, "d": 3}, "Try 5 vertices of degree 3, then 8 of degree 3.", "last")
fig("ex-board", "board", "Count by direction, check by degree", {"rows": 4, "cols": 4}, "The number in a cell is its number of neighbours.", "last")
fig("ex-sides", "sides", "Each side counts every edge once", {"tries": ["a1 a2 a3 b1 b2 b3", "a1 a2 b2 b3 c1 c3"]}, rest="last")
fig("parity", "parity", "Odd vertices come and go in pairs", {"tries": [HOUSE, "ab cd ac bd", STAR3]}, "A filled vertex has odd degree.")
fig("ex-odd-star", "parity", "A star with four arms", {"tries": ["oa ob oc od", STAR3]}, "A filled vertex has odd degree.")
fig("ex-part", "part", "Only edges that leave S can make the sum odd", {"tries": ["ab bc ca ad be cf"], "s": ["abc", "ab"]}, "The soft surface holds the vertices of S.", "last")
fig("ex-odd-path", "parity", "Where can a walk from an odd vertex end?", {"tries": ["ab bc de ef fd", "ab bc cd"]}, "A filled vertex has odd degree.")
fig("distinct", "distinct", "Can all degrees be different?", {"n": 5}, "Beside a vertex stands its degree.")
fig("ex-loops-differ", "degrees", "With a loop the rule breaks", {"tries": ["aa ab", "ab ab bc"], "loops": True}, "The number beside a vertex is its degree.", "last")
fig("ex-best-six", "distinct", "Six vertices, five different degrees", {"n": 6}, "Beside a vertex stands its degree.", "last")
fig("ex-party", "party", "Who came with whom?", {"couples": 4}, "A circle shows how many hands that person shook. H is the host.", "last")
fig("laid", "laid", "Serve the largest degree first", {"tries": ["4 3 3 2 2", "3 3 3 1", "5 5 4 3 2 1"]}, "Beside a vertex: how many edges it still needs.")
fig("draw", "draw", "Draw a graph with these degrees", {"degrees": [3, 3, 2, 2, 2], "answer": "a>b,a>c,a>d,b>c,b>e,d>e", "clue": "Begin with a: it needs three partners. Prefer those that need the most."})
fig("ex-laid-tree", "laid", "Four ones and a three", {"tries": ["3 2 1 1 1", "2 1 1 1 1"]}, "Beside a vertex: how many edges it still needs.")
fig("ex-laid-stuck", "laid", "An even sum is not enough", {"tries": ["4 4 4 2 2", "3 3 1 1"]}, "Beside a vertex: how many edges it still needs.")
fig("ex-laid-eight", "laid", "Eight vertices, one round at a time", {"tries": ["6 5 5 4 3 3 2 2", "6 6 5 5 3 3 1 1"]}, "Beside a vertex: how many edges it still needs.")

# ── Lesson 2: families ──────────────────────────────────────────────────────
fig("rewire", "rewire", "The same vertices, other edges", {"n": 6}, "The number in a circle is the degree of that vertex.")
fig("complete", "complete", "Every newcomer greets all who are there", {"n": 5}, rest="last")
fig("ex-split", "split", "The best split is in the middle", {"n": 9}, "Two sides; an edge always crosses.", "last")
fig("ex-wheel", "wheels", "A wheel is a rim and its spokes", {"rim": 5}, "The hub is o.", "last")
fig("ex-cubes", "cubes", "A cube is two copies of the one before", None, "Two bit strings are joined when they differ in one bit.")
fig("switches", "gallery", "Every pair is a switch", None, "Eight drawings of the same three vertices.")
fig("ex-exactly", "gallery", "Exactly one edge", {"exactly": 1}, "The filled drawings are the ones that count.", "last")
fig("ex-least", "gallery", "At least two edges: at most one missing", {"least": 2}, "The filled drawings are the ones that count.", "last")
fig("ex-rounds", "rounds", "Every cycle once", {"first": "4 4"}, "The lit edges are the cycle of this step.")
fig("ex-triangle", "gallery", "When is it a triangle?", {"cycle": True}, "The filled drawing is the triangle.", "last")
RULES = [{"name": "share exactly 2 elements", "rule": {"share": 2}}, {"name": "differ in exactly 2 elements", "rule": {"differ": 2}},
         {"name": "have nothing in common", "rule": {"share": 0}}, {"name": "share exactly 1 element", "rule": {"share": 1}}]
fig("subsets", "subsets", "Who is joined to this set?", {"n": 4, "tries": ["abc", "ab", "abcd", "a"], "rules": RULES}, "Every circle is a subset; the filled ones are the neighbours.")
fig("friends", "friends", "Tap the neighbours", {"n": 3, "of": "ab", "rule": {"share": 1}, "clue": "Choose the shared element first. Then c may be in or out."})
fig("ex-one-bit", "subsets", "Change one element", {"n": 4, "tries": ["ab", "∅"], "rules": [{"name": "differ in exactly 1 element", "rule": {"differ": 1}}]}, "The filled circles are the neighbours.")
fig("ex-disjoint", "subsets", "Nothing in common", {"n": 4, "tries": ["a", "ab", "abcd"], "rules": [RULES[2]]}, "The filled circles are the neighbours.")
fig("ex-sizes", "sizes", "Which size has the most neighbours?", {"n": 6, "share": 2}, "One row for each size of a set.", "last")

# ── Lesson 3: matrices ──────────────────────────────────────────────────────
fig("matrix", "matrix", "Every edge writes two 1s", {"tries": [KITE, C5]}, "Row and column meet at the pair of vertices.")
fig("ex-directed", "matrix", "An arrow writes one 1", {"tries": ["ab bc ca ad"], "directed": True}, "The row is where the arrow starts.")
fig("ex-incidence", "incidence", "Vertices against edges", {"tries": [KITE, PATH4]}, "A 1 says: this vertex is an end of this edge.")
fig("ex-relabel", "matrix", "The same graph, other names", {"tries": ["ac cb bd", PATH4]}, "Compare the two buttons: one path, two matrices.")
fig("square", "square", "One entry of A²", {"tries": [SQUARE_DIAGONAL, KITE], "ends": ["b d", "a a", "a b"]}, "Lit in A: the two factors of this step.")
fig("closed", "closed", "Every triangle is walked six times", {"tries": [KITE, K4, "ab bc cd da"]}, "The numbers beside the vertices give the order of the walk.")
fig("entries", "entries", "Fill in A² without multiplying", {"graph": "ab bc cd da ae", "ask": ["aa", "bd", "ac", "ce"], "clue": "Same letter: count the neighbours. Two letters: count the common neighbours."})
fig("ex-walks-path", "walks", "Walks may turn round", {"tries": [PATH4], "ends": ["a b", "a c", "a d"], "k": 3, "at": {"a": [0, 0], "b": [0.75, 0], "c": [1.5, 0], "d": [2.25, 0]}}, "The numbers beside the vertices give the order of the walk.")
fig("ex-walks-zero", "walks", "Connected, and still a zero", {"tries": ["ab bc"], "ends": ["a b", "a c"], "k": 2}, "The numbers beside the vertices give the order of the walk.")
fig("ex-common", "square", "Common neighbours", {"tries": ["ac ad ae bc bd be"], "ends": ["a b", "c d", "a c"]}, "Lit in A: the two factors of this step.")
fig("ex-trace-k4", "closed", "The triangles of K4", {"tries": [K4, BOWTIE]}, "The numbers beside the vertices give the order of the walk.")

# ── Lesson 4: isomorphism ───────────────────────────────────────────────────
fig("match", "match", "The same graph in two drawings?", {"g": [C5, "ab bc cd da be"], "h": ["13 35 52 24 41", "12 23 34 45 51"]}, "Beside a vertex: its degree, then its partner.")
fig("ex-by-counts", "match", "A square with a tail, a triangle with a tail", {"g": [TAILED_SQUARE], "h": [LONG_TRIANGLE]}, "Beside a vertex stands its degree.")
fig("ex-trees", "match", "Equal degrees, but who are the neighbours?", {"g": [MIDDLE_BRANCH], "h": [END_BRANCH]}, "Beside a vertex stands its degree.")
fig("ex-prism", "match", "Two graphs with every degree 3", {"g": [PRISM], "h": [K33]}, "Beside a vertex stands its degree.")
fig("ex-k33-hexagon", "match", "A hexagon with its long diagonals", {"g": ["ab bc cd de ef fa ad be cf"], "h": [K33]}, "Beside a vertex: its degree, then its partner.")
fig("partners", "partners", "Pair the vertices yourself", {"g": "ab bc cd db", "h": "12 13 14 34", "clue": "Which vertex has degree 3? Which has degree 1?"})
fig("complement", "complement", "What is missing becomes the graph", {"tries": [C5, PATH4, "ab bc cd da"]}, "Beside a vertex stands its degree.")
fig("ex-comp-star", "complement", "The complement of a star", {"tries": [STAR3 + " od", "ab cd"]}, "Beside a vertex stands its degree.")
fig("ex-comp-split", "complement", "Not connected, so its complement is", {"tries": ["ab bc ca de", "ab c d"]}, "Beside a vertex stands its degree.")
fig("ex-comp-bull", "complement", "Another graph that equals its complement", {"tries": ["ab bc ca ad be"]}, "Beside a vertex stands its degree.")
fig("piles", "piles", "From 8 drawings to 4 shapes", None, "Eight drawings with names, and what is left without them.")
fig("ex-shapes-four", "shapes", "Every shape on four vertices", {"n": 4}, "Row by row: 0 edges, 1 edge, 2 edges and so on.")
fig("ex-shapes-three", "shapes", "Every shape on three vertices", {"n": 3}, "0, 1, 2 and 3 edges.")
fig("line", "line", "Edges become vertices", {"tries": [KITE, C5, STAR3]}, "A new vertex carries the names of the two ends.")
fig("ex-line-path", "line", "The line graph of a path", {"tries": [PATH4 + " de", "ab bc"]}, "A new vertex carries the names of the two ends.")
fig("ex-line-star", "line", "The line graph of a star", {"tries": [STAR3 + " od", STAR3]}, "A new vertex carries the names of the two ends.")
fig("ex-line-k4", "line", "The line graph of K4", {"tries": [K4]}, "A new vertex carries the names of the two ends.")


def files():
    return {f"dm-11-{name}.json": json.dumps(spec, ensure_ascii=False, indent=2) + "\n" for name, spec in FIGS.items()}


def check():
    """The files are what this script makes, and there are no others."""
    want = files()
    have = {f for f in os.listdir(MACHINES) if f.startswith("dm-11-")}
    assert have == set(want), f"run _figs11.py --write: {sorted(have ^ set(want))}"
    for f, text in want.items():
        assert open(os.path.join(MACHINES, f), encoding="utf-8").read() == text, f"run _figs11.py --write: {f} is not up to date"


if __name__ == "__main__":
    if "--write" in sys.argv:
        for f in os.listdir(MACHINES):
            if f.startswith("dm-11-") and f not in files():
                os.remove(os.path.join(MACHINES, f))
        for f, text in files().items():
            open(os.path.join(MACHINES, f), "w", encoding="utf-8").write(text)
    check()
    print(f"{len(FIGS)} figures of chapter 11")
