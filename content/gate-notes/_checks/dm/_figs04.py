"""Chapter 4: the relations of the lessons, and the figure files made from them.

    python3 content/gate-notes/_checks/dm/_figs04.py    # writes machines/dm-04-*.json

A relation is written once, here: the figures and the check scripts read the same text.
"""
import json
import os

from dmlib import ROOT

# ── Relations as pairs ("ab" is (a, b); a letter alone is an element in no pair) ─────────────────
MIXED = "aa ab ba bc"
ONLY_LOOPS = "11 22 3"
ONE_ARROW = "ab"
ALMOST = "ab ba bc ac cc"
ALMOST_FIXED = "ab bc ac cc"
TURNED = "aa ab bc ac"
TURNED_BACK = "aa ba cb ca"
EMPTY = "1 2 3"
STAIRS = "11 22 33 12 13 23"
LONELY = "aa ab ba bb c"
FULL = "aa ab ba bb cc"
CHAIN = "ab bc cd"
CYCLE = "ab bc ca"
TWO_CYCLES = "ab ba bc ca"
ORDER4 = "12 13 14 23 24 34"
JOINED = "12 32 45 6"
PATH5 = "ab bc cd de"
MEET = "ab cb"
THREE_ROUND = "ab bc ca"
ALL_OF_TWO = "aa ab ba bb c"


def files():
    f = {}

    def add(name, view, title, hint=None, rest=None, **data):
        f[f"dm-04-{name}"] = {k: v for k, v in dict(kind="discrete", view=f"relations/{view}", title=title, hint=hint, rest=rest, data=data).items() if v is not None}

    # Lesson 1: properties
    add("first", "rule", "“Divides” as arrows and as a matrix", "Row x, column y: a 1 means x R y.", tries=["x divides y"], set="1 2 3 4", props=["symmetric", "antisymmetric", "transitive"])
    add("props", "props", "Six properties, six places to look", "Pick one property to see it checked cell by cell.", tries=[MIXED, "ab bc ac", "aa bb cc ab"])
    add("rule", "rule", "The rule fills the matrix", "Look at the diagonal first, then at the mirror image.", tries=["x + y is odd", "|x - y| <= 1", "x * y is even"], set="1 2 3 4", sets=["1 2 3 4", "2 4 6"])
    add("lonely", "lonely", "The proof needs a first arrow", "Try it on your own relation: any symmetric and transitive one.", tries=[LONELY, "aa bb ab ba cc", "a b c"])
    add("ex-loops", "props", "Loops and nothing else", tries=[ONLY_LOOPS])
    add("ex-one", "props", "A single arrow", tries=[ONE_ARROW])
    add("ex-remove", "props", "Which pair spoils it?", "Pick Transitive, then compare the two relations.", tries=[ALMOST, ALMOST_FIXED])
    add("ex-turn", "props", "All arrows turned round", tries=[TURNED, TURNED_BACK])
    add("ex-odd", "rule", "Different parity", tries=["x + y is odd"], set="1 2 3 4")
    add("ex-minus", "rule", "“Divides” with negative numbers", tries=["x divides y"], set="-2 -1 1 2")
    add("ex-share", "rule", "Sets that share an element", tries=["share(x, y)"], set="a ab b ∅", domain="words")
    add("ex-both", "rule", "Both coordinates at once", tries=["a <= c and b <= d", "a < c and b < d"], set="11 12 21 22", domain="pairs")
    add("ex-empty", "props", "The empty relation", tries=[EMPTY])
    add("ex-stairs", "props", "Reflexive and transitive", tries=[STAIRS])
    add("ex-asym", "derive", "Going there and back makes a loop", cases=[dict(name="Transitive with both ways", start="ab ba", rules=["transitive"], goal="aa", say="A loop. If the relation is irreflexive, it may not be there. So the two arrows cannot both be there either: asymmetric.")])
    add("ex-block", "lonely", "One pair of partners, two loners", tries=["11 12 21 22 3 4"])
    add("try-neither", "tapPairs", "Make one that is neither", set="abc", holds=["irreflexive"], fails=["symmetric", "antisymmetric"], most=3, answer="ab,ac,ba", clue="One arrow with a way back breaks one of the two. One arrow without a way back breaks the other.")
    add("try-gap", "tapPairs", "Break Mr. X’s claim yourself", set="abc", holds=["symmetric", "transitive"], fails=["reflexive", "antisymmetric"], answer="aa,ab,ba,bb", clue="Leave one element without any arrow. Let the other two be related in every way.")

    # Lesson 2: composition, powers, closures
    people = dict(A=["1", "2", "3"], B=["p", "q", "r"], C=["x", "y"])
    add("compose", "compose", "First R, then S", "A row of the matrix is one start; a 1 is a full journey.", R=["1p 1q 2q 3r", "1p 2p 3p"], S=["px qx qy", "px py"], **people)
    add("ex-order", "compose", "The other order", R=["12 23"], S=["21 33"], A=["1", "2", "3"], B=["1", "2", "3"], C=["1", "2", "3"])
    add("ex-order-back", "compose", "S first, then R", R=["21 33"], S=["12 23"], A=["1", "2", "3"], B=["1", "2", "3"], C=["1", "2", "3"])
    add("ex-bool", "compose", "Two ways are still one pair", R=["1p 1q 2q"], S=["px qx qy"], A=["1", "2"], B=["p", "q"], C=["x", "y"])
    add("ex-inverse", "compose", "There by R, back by its inverse", R=["1p 2p 2q 3r"], S=["p1 p2 q2 r3"], A=["1", "2", "3"], B=["p", "q", "r"], C=["1", "2", "3"])
    add("ex-symsym", "compose", "Two symmetric relations", R=["12 21"], S=["23 32"], A=["1", "2", "3"], B=["1", "2", "3"], C=["1", "2", "3"])
    add("walk", "walk", "Walkers meet again after the lcm", "The letter beside a dot says who stands there.", tries=["ab bc ca de ed", "ab bc cd de ec fg gf", "ab bc ca de ef fg gd"])
    add("walk-1998", "walk", "The digraph of the question", "Only ticks at which someone is back are shown.", tries=["ab bc ca de ef fg gh hd"])
    add("ex-chain", "powers", "A chain runs out", tries=[CHAIN])
    add("ex-perm", "walk", "A permutation of five elements", tries=["12 21 34 45 53"])
    add("ex-less", "powers", "The powers of “less than”", tries=[ORDER4])
    add("ex-branch", "powers", "Two cycles that share a dot", tries=[TWO_CYCLES])
    add("closure", "closure", "Only the pairs that are forced", "Choose which property the relation must get.", tries=[CHAIN, "ab ca d"])
    add("ex-sym", "closure", "Add the ways back", tries=["11 12 23 32"], kinds=["s"])
    add("ex-cycle", "closure", "The closure of a cycle", tries=[CYCLE], kinds=["t"])
    add("ex-when", "closure", "Shortcuts first or last?", tries=[MEET], kinds=["ts", "rst"])
    add("ex-pieces", "closure", "Three separate pieces", tries=[JOINED], kinds=["rst"])
    add("ex-pass", "closure", "Pass by pass along a chain", tries=[PATH5], kinds=["p"])
    add("try-closure", "tapClosure", "Close it yourself", r="ab bc cb d", kind="t", answer="ac,bb,cc", clue="Start at a, then b, then c. Where can you get with one arrow or more?")

    # Lesson 3: equivalence relations
    add("classes", "classes", "Same remainder, same group", "Type another rule: related elements pull together only if all three properties hold.", tries=["x % 3 = y % 3"], set="1 2 3 4 5 6 7")
    add("is-it", "classes", "Do the groups close?", tries=["x - y is a multiple of 3", "|x - y| <= 1", "x divides y"], set="1 2 3 4 5 6")
    add("ex-negative", "classes", "Remainders of negative numbers", tries=["x - y is a multiple of 3"], set="-3 -2 -1 0 1 2 3")
    add("ex-squares", "classes", "Squares that differ by a multiple of 3", tries=["x * x - y * y is a multiple of 3"], set="1 2 3 4 5 6")
    add("ex-hidden", "classes", "A remainder in disguise", tries=["x + 2 * y is a multiple of 3"], set="1 2 3 4 5 6")
    add("ex-both-rules", "classes", "Two conditions at once", tries=["x + y is even and x - y is a multiple of 3"], set="1 2 3 4 5 6 7 8")
    add("fibres", "fibres", "Same output, same box", "Each box is one class; F reads the output off the box.", B=["p", "q", "r"], tries=["1p 2q 3p 4r 5q", "1p 2q 3p"])
    add("mutual", "mutual", "Both ways makes a class", "The number beside a dot is its class.", tries=["ab bc cb cd de ed", "ab bc cd"])
    add("ex-remainder-box", "fibres", "Six inputs, two outputs", B=["e", "o"], tries=["1o 2e 3o 4e 5o 6e"])
    add("ex-extreme", "fibres", "Constant, then one-to-one", B=["p", "q", "r"], tries=["1p 2p 3p", "1p 2q 3r"])
    add("ex-cycle-classes", "mutual", "How many classes?", tries=["ab bc ca cd de ed"])
    add("blocks", "blocks", "Each block is a full square", "The names change places; the relation does not.", tries=["ac|b|de", "abcd", "a|b|c|d"])
    add("ex-two-one", "blocks", "Two blocks on three elements", tries=["12|3"])
    add("ex-eleven", "blocks", "Eleven pairs on five elements", tries=["abc|d|e", "ab|cd|e"])
    add("ex-extremes", "blocks", "Five elements in two classes", tries=["abc|de", "abcd|e"])
    add("overlay", "overlay", "Two partitions on one set", "Solid lines are R, dashed lines are S.", tries=["ab|cd"], seconds=["bc|a|d", "abcd"], ops=["and", "or"])
    add("ex-nested", "overlay", "One partition inside the other", tries=["ab|cd|e"], seconds=["abcd|e"], ops=["or"])
    add("ex-cut", "overlay", "The classes of R ∩ S", tries=["abc|def"], seconds=["ad|be|cf"], ops=["and"])
    add("ex-melt", "overlay", "Classes that touch melt", tries=["ab|cd|e|f"], seconds=["bc|a|d|ef"], ops=["close"])
    add("circular", "derive", "Feed it what you have", "Choose what to prove.", cases=[
        dict(name="Reflexive and circular: the way back", start="ab", rules=["reflexive", "circular"], goal="ba"),
        dict(name="Reflexive and circular: the shortcut", start="ab bc", rules=["reflexive", "circular"], goal="ac"),
        dict(name="Symmetric and circular: every loop?", start="ab", rules=["symmetric", "circular"], goal="cc")])
    add("ex-ring", "props", "Three arrows in a ring", tries=[THREE_ROUND], props=["symmetric", "transitive", "circular"])
    add("ex-lone-c", "props", "All but reflexive", tries=[ALL_OF_TWO], props=["reflexive", "symmetric", "transitive", "circular"])
    add("ex-euclid", "derive", "Two arrows from one element", cases=[
        dict(name="The way back", start="ab", rules=["reflexive", "euclidean"], goal="ba"),
        dict(name="The shortcut", start="ab bc", rules=["reflexive", "euclidean"], goal="ac")])
    add("try-classes", "paintClasses", "Sort them into classes", rule="x * x - y * y is a multiple of 5", say="Two numbers are related when x² − y² is a multiple of 5.", set="1 2 3 4 5 6", colours=3, answer="1=1,2=2,3=2,4=1,5=3,6=1", clue="Write the last remainder of each square: 1, 4, 4, 1, 0, 1.")

    # Lesson 4: counting
    add("cells", "cells", "Count the free cells", "A number in a cell is its number of choices; = marks a mirror partner.", kinds=["any", "reflexive", "symmetric", "antisymmetric", "asymmetric"], n=3)
    add("ex-two", "cells", "Symmetric on two elements", kinds=["symmetric"], n=2)
    add("ex-both-kinds", "cells", "Two properties at once", kinds=["ref-sym", "ref-anti", "sym-anti"], n=3)
    add("ex-anti", "cells", "Antisymmetric on three elements", kinds=["antisymmetric"], n=3)
    add("ex-neither", "cells", "Take away the two extremes", kinds=["any", "reflexive", "irreflexive"], n=3)
    add("bell", "bell", "Each row starts where the last one ended", "The last number of a row counts the partitions.", n=4)
    add("grown", "grown", "Into a block, or alone", "Choose how many elements.", n=3)
    add("by-blocks", "byBlocks", "Sorted by the number of classes", n=4)
    add("ex-glue", "grown", "1 and 2 must be related", n=4, keep="together")
    add("ex-apart", "grown", "1 and 2 must not be related", n=4, keep="apart")
    add("try-count", "fillChoices", "Count them yourself", kind="ref-anti", n=4, ask="How many relations on 4 elements are reflexive and antisymmetric? First give the choices of one diagonal cell and of one mirrored pair.", answer=dict(d="1", p="3", t="729"), clue="Reflexive settles the diagonal. Of 00, 01, 10 and 11, antisymmetric forbids one.")
    return f


FOLDER = os.path.join(ROOT, "content/gate-notes/dm/machines")
text_of = lambda spec: json.dumps(spec, ensure_ascii=False, indent=1) + "\n"


def in_step():
    """The files are what is written here."""
    made = files()
    there = {n[:-5] for n in os.listdir(FOLDER) if n.startswith("dm-04-")}
    assert there == set(made), there ^ set(made)
    for name, spec in made.items():
        assert open(os.path.join(FOLDER, name + ".json"), encoding="utf-8").read() == text_of(spec), f"{name}: run _figs04.py"


if __name__ == "__main__":
    made = files()
    for old in os.listdir(FOLDER):
        if old.startswith("dm-04-") and old[:-5] not in made:
            os.remove(os.path.join(FOLDER, old))
    for name, spec in made.items():
        with open(os.path.join(FOLDER, name + ".json"), "w", encoding="utf-8") as h:
            h.write(text_of(spec))
    print(len(made), "figures")
