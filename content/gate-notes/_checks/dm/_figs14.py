"""Chapter 14: the graphs of the lessons, and the figure files made from them.

    python3 content/gate-notes/_checks/dm/_figs14.py    # writes machines/dm-14-*.json

A graph is written once, here: the figures and the check scripts both read it.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from dmlib import ROOT
from graphlib import Graph

HOME = os.path.join(ROOT, "content/gate-notes/dm/machines")


def graph(text):
    """'ab bc d': the same reading as readGraph in discrete/graph.ts."""
    words = text.split()
    return Graph(sorted({v for w in words for v in w}), [tuple(w) for w in words if len(w) == 2])


# ── Places ──────────────────────────────────────────────────────────────────
def ring(names, r=None, turn=0.0, at=(0, 0)):
    r = r or (0.8 if len(names) < 4 else len(names) / 5)
    return {v: [round(at[0] + r * math.sin(2 * math.pi * (i + turn) / len(names)), 2), round(at[1] - r * math.cos(2 * math.pi * (i + turn) / len(names)), 2)] for i, v in enumerate(names)}


def wheel(hub, rim, r=1.1):
    return {hub: [0, 0], **ring(rim, r)}


def sides(left, right, gap=1.7, step=0.55):
    tall = max(len(left), len(right))
    return {v: [x, round(i * step + (tall - len(c)) * step / 2, 2)] for c, x in ((left, 0), (right, gap)) for i, v in enumerate(c)}


def rows(*lines, step=0.8):
    """Rows of letters; a dot leaves a gap."""
    return {v: [round(x * step, 2), round(y * step, 2)] for y, line in enumerate(lines) for x, v in enumerate(line) if v != "."}


def cycle(names):
    return " ".join(a + b for a, b in zip(names, names[1:] + names[:1]))


def path(names):
    return " ".join(a + b for a, b in zip(names, names[1:]))


def star(hub, names):
    return " ".join(hub + v for v in names)


def every(names):
    return " ".join(a + b for i, a in enumerate(names) for b in names[i + 1:])


def cross(left, right):
    return " ".join(a + b for a in left for b in right)


def d(text, at=None, **more):
    """One graph a figure offers, by its name in NAMES."""
    return {"name": NAMES[text], "graph": text, **({"at": at} if at else {}), **more}


PETERSEN = " ".join([cycle("abcde"), "af bg ch di ej", "fh gi hj if jg"])
PETERSEN_AT = {**ring("abcde", 1.45), **ring("fghij", 0.72)}

# ── Lesson 1 ────────────────────────────────────────────────────────────────
HOUSE = "ab bc cd de ea be"
W5 = f"{star('o', 'abcde')} {cycle('abcde')}"
PRISM = "ab bc ca de ef fd ad be cf"
PRISM_AT = {**ring("abc", 1.5), **ring("def", 0.62)}
OCTA = "ab bc ca de ef fd ae af bd bf cd ce"
OCTA_AT = {**ring("abc", 1.6), **ring("def", 0.5, 1.5)}
TAIL = "ab bc ca cd de"
TAIL_AT = {"a": [0, 0], "b": [0, 1], "c": [0.8, 0.5], "d": [1.6, 0.5], "e": [2.4, 0.5]}
CHORD_LONG = f"{cycle('abcdef')} ad"
CHORD_SHORT = f"{cycle('abcdef')} ac"
JOIN = f"{cycle('abcde')} {star('f', 'abcde')} {star('g', 'abcde')} fg"
JOIN_AT = {**ring("abcde", 1.35), "f": [-0.43, -0.57], "g": [0.64, 0.2]}
MOSER = "ab ac bc bd cd ae af ef eg fg dg"
MOSER_AT = {"a": [0, -1.5], "b": [-1.3, -0.5], "c": [-0.4, -0.2], "d": [-0.9, 0.9], "e": [0.4, -0.2], "f": [1.3, -0.5], "g": [0.9, 0.9]}
K5_LESS = "ac ad ae bc bd be cd ce de"
CROWN = "aq ar as bp br bs cp cq cs dp dq dr"
CROWN_AT = sides("abcd", "pqrs")
SIX = cycle("abcdef")
KITE = "ab bc ca cd"
# The tree on which first-fit wastes the most: h g f e first, a last.
WASTE = "ab ac ad be bf cg eh"
WASTE_AT = {"a": [1.2, 0], "b": [0.4, 0.75], "c": [1.35, 0.75], "d": [2.1, 0.75], "e": [0, 1.5], "f": [0.75, 1.5], "g": [1.5, 1.5], "h": [0, 2.25]}
# ── Lesson 2 ────────────────────────────────────────────────────────────────
TANGLE = "ad ae be bf cd cf ag"
ODD7 = "ab ac bd ce de ef dg"
FLAG = "ab bc cd de ef fa be cg gd"
TREE = "ab ac bd be cf cg"
CHORDS = f"{cycle('abcdefgh')} ad be"
CHORDS_BAD = f"{cycle('abcdefgh')} ad ag"
TWO_PIECES = "ab bc cd da ef fg"
CUBE = "ab bc cd da ef fg gh he ae bf cg dh"
CUBE_AT = {**dict(zip("abcd", ([-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]))), **dict(zip("efgh", ([-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5])))}
# ── Lesson 3 ────────────────────────────────────────────────────────────────
FAN = "ab ac ad ae bc de"
K33 = cross("abc", "pqr")
K5_MINUS = every("abcde").replace("ab ", "")
K23S = f"{cross('ab', 'pqr')} {star('s', 'abpqr')}"
K23S_AT = {**sides("ab", "pqr", 2.0, 0.8), "s": [0.55, 2.2]}
LESSONS = "ap aq bp br cq cr cp"
# ── Lesson 4 ────────────────────────────────────────────────────────────────
C4 = cycle("abcd")
LADDER = "ab bc de ef ad be cf"
CENTRE = "ab bc cd de cf"
CENTRE_AT = {"a": [0, 0], "b": [0.8, 0], "c": [1.6, 0], "d": [2.4, 0], "e": [3.2, 0], "f": [1.6, 0.8]}
LONG = "ab bc cd de ef"
BLOSSOM = "ab bc cd de ec ef"
BLOSSOM_AT = {"a": [0, 0.5], "b": [0.75, 0.5], "c": [1.5, 0.5], "d": [2.1, 0], "e": [2.1, 1], "f": [2.85, 1]}
FORK = "ab bc bd de ef eg"
FORK_AT = {"a": [0, 0], "b": [0.6, 0.6], "c": [0, 1.2], "d": [1.3, 0.6], "e": [2.0, 0.6], "f": [2.6, 0], "g": [2.6, 1.2]}
TASK = "ab bc cd de ef fa ad cg eh"
TASK_AT = {**ring("abcdef", 1.0), "g": [1.75, 0.95], "h": [-1.75, 0.95]}
SPOKES = "oa ob oc od oe"
THREE_TRI = "oa ob oc ad ae de bf bg fg ch ci hi"
THREE_AT = {"o": [0, 0], **{v: p for k, (x, y, z) in enumerate(("ade", "bfg", "chi")) for v, p in ((x, [round(0.8 * math.sin(2 * math.pi * k / 3), 2), round(-0.8 * math.cos(2 * math.pi * k / 3), 2)]), (y, [round(1.55 * math.sin(2 * math.pi * k / 3 - 0.3), 2), round(-1.55 * math.cos(2 * math.pi * k / 3 - 0.3), 2)]), (z, [round(1.55 * math.sin(2 * math.pi * k / 3 + 0.3), 2), round(-1.55 * math.cos(2 * math.pi * k / 3 + 0.3), 2)]))}}
# ── Lesson 5 ────────────────────────────────────────────────────────────────
NET = "ab bc cd de be bf eg"
NET_AT = {"a": [0, 0], "b": [0.8, 0], "c": [1.6, 0], "d": [2.4, 0.5], "e": [1.6, 1], "f": [0.3, 0.8], "g": [1.0, 1.5]}
HUB = "va vb vc vd cd"
HUB_AT = {"v": [1, 0.6], "a": [0, 0], "b": [0, 1.2], "c": [2, 0], "d": [2, 1.2]}
NINE = path("abcdefghi")
K34 = cross("abc", "pqrs")
SEVEN = cycle("abcdefg")


def zigzag(names, step=0.42, tall=0.5):
    return {v: [round(i * step, 2), tall if i % 2 else 0] for i, v in enumerate(names)}


NAMES = {
    W5: "Wheel", HOUSE: "House", cycle("abcde"): "Cycle of 5", CROWN: "Two sides", TAIL: "Triangle with a tail", CHORD_SHORT: "Short chord", CHORD_LONG: "Long chord",
    JOIN: "Cycle and pair", MOSER: "Spindle", KITE: "Kite", C4: "Square", path("abcde"): "Path of 5", SIX: "Cycle of 6", TANGLE: "Tangle", ODD7: "Second graph", FLAG: "Third graph",
    TREE: "Tree", CHORDS: "Chords ad, be", CHORDS_BAD: "Chords ad, ag", every("abcd"): "All of 4 joined", TWO_PIECES: "Square and path", FAN: "Fan", every("abcde"): "All of 5 joined",
    K33: "3 and 3", K23S: "2 and 3, and s", PETERSEN: "Petersen", LESSONS: "Timetable", path("abcd"): "Path of 4", LADDER: "Ladder", LONG: "Path of 6",
    "ap aq bp cq cr": "Two sides", CENTRE: "Two paths meet", BLOSSOM: "Triangle inside", FORK: "Fork", SPOKES: "Star", THREE_TRI: "Three arms", NET: "Network", HUB: "Hub",
    path("abc"): "Path of 3", every("abc"): "Triangle", NINE: "Chain of 9", SEVEN: "Cycle of 7", star("o", "abcde"): "Star", K34: "3 and 4", CUBE: "Cube",
}


def named(name, *lines):
    return {"name": name, "lines": list(lines)}


def files():
    f = {}

    def add(name, view, title, hint=None, rest=None, **data):
        f[name] = {"kind": "discrete", "view": f"colouring/{view}", "title": title, **({"hint": hint} if hint else {}), **({"rest": "last"} if rest else {}), "data": data}

    # Lesson 1
    add("chromatic", "chromatic", "A clique from below, a colouring from above", "The number beside a vertex is its colour.", 1,
        tries=[d(W5, wheel("o", "abcde")), d(HOUSE), d(cycle("abcde")), d(CROWN, CROWN_AT)])
    add("own-colouring", "paint", "Three colours, though every degree is 4", graph=OCTA, at=OCTA_AT, colours=3, answer="a=1,b=2,c=3,d=1,e=2,f=3",
        clue="Give a, b and c three colours. Each inner vertex is joined to two of them.")
    add("tail", "chromatic", "A tail costs nothing", rest=1, tries=[d(TAIL, TAIL_AT)])
    add("chord", "chromatic", "One chord, two answers", "Try the other chord.", 1, tries=[d(CHORD_SHORT), d(CHORD_LONG)])
    add("join", "chromatic", "A 5-cycle, and two vertices joined to everything", rest=1, tries=[d(JOIN, JOIN_AT)])
    add("spindle", "chromatic", "No four that are all joined, and still 4 colours", rest=1, tries=[d(MOSER, MOSER_AT)])
    add("family", "family", "The usual graphs, coloured", "χ, the largest clique and the largest degree. Change n and watch χ.", 1, kind="cycle", n=5)
    add("claims", "claims", "Test the claim on four graphs", "k is the chromatic number of the graph on the stage.", 1)
    add("wheel-six", "family", "Six vertices in all: the rim has five", rest=1, kinds=["wheel", "cycle"], kind="wheel", n=5)
    add("few-edges", "claims", "Every pair of colours needs an edge", rest=1, claims=["edges", "low"], graphs=[["complete", 5], ["wheel", 5], ["cycle", 5], ["bipartite", 4]])
    add("ways", "ways", "Count the colourings", "The number beside a vertex is its number of choices.", 1, k=3, tries=[d(KITE, {"a": [0, 0], "b": [0, 1], "c": [0.8, 0.5], "d": [1.6, 0.5]}), d(C4), d(path("abcde"))])
    add("ways-cycle", "ways", "Round a cycle the choices depend on each other", rest=1, k=3, tries=[d(cycle("abcde")), d(cycle("abcdef"))])
    add("greedy", "greedy", "The same graph in two orders", "Try the second order: the graph has only two colours.", None,
        graph=CROWN, at=CROWN_AT, orders=["a p b q c r d s", "a b c d p q r s"])
    add("greedy-complete", "greedy", "All joined: the order does not matter", graph=every("abcd"), orders=["a b c d", "d b a c"])
    add("greedy-six", "greedy", "A cycle of 6 in a bad order", graph=SIX, orders=["a d b c e f", "a b c d e f"])
    add("greedy-tree", "greedy", "A tree that gets 4 colours", graph=WASTE, at=WASTE_AT, orders=["h g f e d c b a", "a b c d e f g h"])
    add("map", "map", "From a map to a graph to four colours", "Beside a vertex and in the map: the colour of the region.", 1, tries=[named("Seven regions", "AAAB", "CDDB", "CEFB", "CGGG"), named("Five regions", "AABB", "ACCB", "DDEB"), named("Six squares", "ABC", "DEF")])
    add("map-ring", "map", "One region in the middle of a ring", rest=1, tries=[named("Ring of five", "AABB", "EFFC", "EDDC"), named("Ring of four", "AAB", "DEB", "DCC")])
    add("map-corner", "map", "Four fields, one corner", rest=1, tries=[named("Four fields", "AB", "CD")])
    add("no-k4", "chromatic", "Planar, no four all joined, and 4 colours", rest=1, tries=[d(W5, wheel("o", "abcde"))])
    # Lesson 2
    add("layers", "layers", "Two colours, layer by layer", "d2 is vertex d with colour 2. An edge inside a layer stops the colouring.", 1, tries=[d(TANGLE), d(ODD7), d(FLAG)])
    add("own-odd", "odd", "Find the odd cycle", graph=FLAG, at={**ring("abcdef", 1.1), "g": [1.75, 1.1]}, answer="c>d,c>g,d>g",
        clue="The hexagon has length 6, and the chord be cuts it into two cycles of 4. Look at g.")
    add("tree", "layers", "A tree is always bipartite", rest=1, tries=[d(TREE)])
    add("chords", "layers", "A cycle of 8 with two chords", "Try the second pair of chords.", 1, tries=[d(CHORDS), d(CHORDS_BAD)])
    add("two-bits", "layers", "Three bits, two of them changed", rest=1, tries=[d(every("abcd"), {"a": [0, 0], "b": [1.2, 0], "c": [1.2, 1.2], "d": [0, 1.2]})])
    add("sides", "sides", "The most edges with two sides", "Change the number of vertices.", 1, n=7)
    add("pieces-two", "layers", "Every piece may be turned round", rest=1, tries=[d(TWO_PIECES)])
    add("cubic-sides", "layers", "Degree 3 everywhere", rest=1, tries=[d(CUBE, CUBE_AT)])
    # Lesson 3
    add("edges", "edges", "Each colour is one matching", "The edges of one colour never meet.", 1, tries=[d(FAN), d(every("abcd")), d(every("abcde"))])
    add("own-edges", "paintedges", "Colour the edges", graph=PRISM, at=PRISM_AT, colours=3, answer="a>b=1,a>c=2,a>d=3,b>c=3,b>e=2,c>f=1,d>e=1,d>f=2,e>f=3",
        clue="At a the three edges have three colours. Then go to b and c.")
    add("edges-bipartite", "edges", "Two sides: the largest degree is enough", rest=1, tries=[d(K33, sides("abc", "pqr", 1.7, 0.8))])
    add("edges-hub", "edges", "One more vertex, joined to all", rest=1, tries=[d(K23S, K23S_AT)])
    add("edges-petersen", "edges", "Degree 3, and 4 colours", rest=1, most=10, tries=[d(PETERSEN, PETERSEN_AT)])
    add("rounds", "rounds", "Everybody plays everybody", "Change the number of players and watch who rests.", 1, n=6)
    add("rounds-odd", "rounds", "Five teams", rest=1, n=5)
    add("timetable", "edges", "Three teachers, three classes", "a, b, c are teachers; p, q, r are classes. A colour is a period.", 1, tries=[d(LESSONS, sides("abc", "pqr", 1.7, 0.8))])
    add("rounds-eight", "rounds", "Eight teams", rest=1, n=8)
    # Lesson 4
    add("path", "path", "The last vertex decides", "Change the length of the path.", 1, n=6)
    add("partners", "partners", "The first free vertex picks its partner", "Two sides: every edge goes across.", 1, kind="complete", n=3)
    add("every-square", "every", "All matchings of a square", rest=1, tries=[d(C4), d(path("abcd"), zigzag("abcd", 0.7))])
    add("every-ladder", "every", "All perfect matchings of a ladder", rest=1, perfect=True, tries=[d(LADDER, rows("abc", "def"))])
    add("augment", "augment", "Flip a path from free to free", "Thick edges are in the matching.", 1,
        tries=[d(LONG, zigzag("abcdef"), **{"from": "bc de"}), d("ap aq bp cq cr", sides("abc", "pqr", 1.7, 0.7), **{"from": "ap cq"}), d(CENTRE, CENTRE_AT, **{"from": "bc"})])
    add("own-matching", "match", "Make a largest matching", graph=TASK, at=TASK_AT, answer="a>f,b>c,d>e",
        clue="g and h have one neighbour each. Serve them first.")
    add("small-maximal", "augment", "Maximal, but not largest", rest=1, tries=[d(path("abcd"), zigzag("abcd", 0.7), **{"from": "bc"})])
    add("blossom", "augment", "Through a triangle", rest=1, tries=[d(BLOSSOM, BLOSSOM_AT, **{"from": "bc de"})])
    add("fork", "augment", "Two hubs, five others", rest=1, tries=[d(FORK, FORK_AT, **{"from": "bd"})])
    add("serve", "serve", "Everybody served, or a group with too few", "Letters pick numbers.", 1, tries=[named("Everybody served", "a1 a2 b1 c2 c3 d3 d4"), named("A group too large", "a1 a2 b1 b2 c1 c2 d2 d3 d4")])
    add("pieces", "pieces", "An even number is not enough", "The number beside a vertex is the number of its odd piece.", 1,
        tries=[d(SPOKES, wheel("o", "abcde", 1.0)), d(LADDER, rows("abc", "def"))])
    add("cubic-pieces", "pieces", "Take out the middle", rest=1, most=10, tries=[d(THREE_TRI, THREE_AT)])
    add("regular-serve", "serve", "Everybody has two neighbours", rest=1, tries=[named("Two for each", "a1 a2 b2 b3 c3 c4 d4 d1")])
    # Lesson 5
    add("cover", "cover", "The two sets fill the graph", "First the cover, then what is left.", 1, tries=[d(NET, NET_AT), d(cycle("abcde")), d(path("abcdef"), zigzag("abcdef"))])
    add("own-cover", "touch", "Touch every edge", graph=TASK, at=TASK_AT, answer="a,c,e", clue="c and e have a neighbour that nobody else touches.")
    add("forced-in", "covers", "Who is in every smallest cover?", "The number beside a vertex: how many of the covers it is in.", 1, tries=[d(HUB, HUB_AT), d(path("abc"), zigzag("abc", 0.7)), d(every("abc"))])
    add("cover-complete", "cover", "Only one may stay out", rest=1, tries=[d(every("abcde"))])
    add("cover-wheel", "cover", "Hub and rim", rest=1, tries=[d(W5, wheel("o", "abcde"))])
    add("block", "block", "Choose until nobody is left", "Filled: chosen. Dashed: blocked.", None, how="few", tries=[d(NINE, zigzag("abcdefghi", 0.36, 0.55)), d(cycle("abcdefg"))])
    add("block-star", "block", "One vertex or five", None, tries=[d(star("o", "abcde"), wheel("o", "abcde", 1.0))])
    add("block-sides", "block", "Two sides", None, tries=[d(K34, sides("abc", "pqrs"))])
    add("cells", "cells", "Cells against lines", "Filled cells are chosen. Frames are the lines of the cover.", 1, tries=[named("Lines of both kinds", "1111", "0010", "0110", "0010"), named("4 by 4", "1100", "0110", "0011", "1001"), named("Two rows alike", "1100", "1100", "0111")])
    add("cells-cross", "cells", "A full row and a full column", rest=1, tries=[named("Row and column", "1111", "1000", "1000")])
    add("cells-jobs", "cells", "Four people, four jobs", rest=1, tries=[named("Jobs", "1100", "1100", "1100", "0111")])
    return {f"dm-14-{k}": v for k, v in f.items()}


def text(v):
    return json.dumps(v, ensure_ascii=False, indent=2) + "\n"


if __name__ == "__main__":
    for name, v in files().items():
        with open(os.path.join(HOME, f"{name}.json"), "w", encoding="utf-8") as h:
            h.write(text(v))
    print(f"{len(files())} figures written")
