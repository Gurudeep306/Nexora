"""Chapter 8: the figure files of the counting lessons. Never edit machines/dm-08-*.json by hand.

    python3 content/gate-notes/_checks/dm/_figs08.py    # writes machines/dm-08-*.json

The checks read the numbers of the figures from files(), so a figure and the text cannot drift apart.
"""
import json
import os

from dmlib import ROOT


def files():
    f = {}

    def add(name, view, title, hint="", rest=None, **data):
        f[f"dm-08-{name}"] = {"kind": "discrete", "view": f"counting/{view}", "title": title, **({"hint": hint} if hint else {}), **({"rest": rest} if rest else {}), "data": data}

    # ── Lesson 1: the rules ─────────────────────────────────────────────────
    add("choices", "choices", "A tree of choices", "Every end of the tree is one way.", "last", tries=["a b | x y z", "0 1 | 0 1 | 0 1", "− w hw | − w hw"])
    add("digits", "digits", "Which place first?", "The numbers in the cells are choices, not digits.", "last", len=3, ends="odd", repeat="no")
    add("next", "choices", "No two equal neighbours", "Two of three letters are left at every step.", "last", tries=["a b c | a b c | a b c"], rule="next")
    add("digits-even", "digits", "Even numbers with four digits", "", "last", len=4, ends="even", repeat="yes")
    add("digits-five", "digits", "Multiples of 5 with four different digits", "", "last", len=4, ends="five", repeat="no")
    add("opposite", "opposite", "Everything minus the others", "Pale strings do not have the pattern.", k=3, n=3, pattern="equal")
    add("opposite-aa", "opposite", "Binary strings with aa", "", k=2, n=5, pattern="aa")
    add("opposite-six", "opposite", "Too many to list", "The table grows one letter at a time.", k=3, n=6, pattern="equal")
    add("opposite-two", "opposite", "Only two strings escape", "", k=2, n=4, pattern="equal")
    add("parity", "parity", "Fill freely, then obey", "The last row and the last column have no choice.", "last", tries=["101 111 010", "000 000 000", "1101 0110"], want="even")
    add("weights", "weights", "Which bags are heavy?", "", "last", picks=[1, 2, 4, 8, 16], extra=22)
    add("parity-odd", "parity", "Three rows, four columns, all odd", "", "last", tries=["101 011", "10 01"], want="odd")
    add("divisors", "divisors", "Every cell is a divisor", "One axis for each prime.", "last", tries=["72", "360", "2100", "36"])
    add("layers", "layers", "Count the threes in layers", "The small numbers count the threes.", "last", n=27, p="3", most=60)
    add("zeros", "layers", "Zeros at the end of 60!", "The small numbers count the fives.", "last", n=60, p="5", most=130, zeros=True)
    add("squares", "divisors", "The square divisors of 144", "", "last", tries=["144", "3600"], which="square")
    add("layers-six", "layers", "The threes in 20!", "", "last", n=20, p="3", most=60)
    add("substrings", "substrings", "Choose a start and an end", "The cells are numbered in the order they are found.", "last", tries=["abcd", "abab", "gate26"])
    add("substrings-same", "substrings", "Places and texts", "Pale cells repeat a text.", "last", tries=["aabb", "aaaa"])
    add("pairs", "pairs", "Fold the square", "Pale cells are not counted.", "last", k=4, same="yes")
    add("dominoes", "pairs", "Dominoes with 0 to 6", "Seven numbers, called 1 to 7 here.", "last", k=7, same="yes")
    add("fill-task", "ask", "Your turn: choices for each place", ask="Numbers with 4 digits, all different, that are odd. How many choices has each place, if you fill the last place first, then the first, then the two between?",
        clue="Which digits may stand last? Which two digits are out for the first place?",
        gaps=[{"key": "last", "label": "last digit", "max": 2}, {"key": "first", "label": "first digit", "max": 2}, {"key": "second", "label": "second digit", "max": 2}, {"key": "third", "label": "third digit", "max": 2}, {"key": "all", "label": "numbers in all", "max": 5}],
        answer={"last": "5", "first": "8", "second": "8", "third": "7", "all": "2240"}, right="Right: 5 × 8 × 8 × 7 = 2240. The first digit loses 0 and the last digit, the second digit gets 0 back.", wrong="Watch the row being filled.",
        show={"view": "digits", "data": {"len": 4, "ends": "odd", "repeat": "no"}, "input": {"len": "4", "ends": "odd", "repeat": "no"}})
    # ── Lesson 2: arrangements ──────────────────────────────────────────────
    add("alike", "alike", "Marks fade, rows fall together", "Small numbers tell the copies apart.", tries=["AAB", "AABC", "BANANA", "AABB"])
    add("circle", "circle", "One circle read as rows", "The ring shows where reading starts.", tries=["ABCD", "ABC", "ABCDE"])
    add("circle-five", "circle", "Five people round a table", "", tries=["ABCDE"])
    add("necklace", "circle", "Four beads on a ring", "", tries=["ABCD", "ABCDE"], flip="yes")
    add("alike-level", "alike", "The letters of LEVEL", "", "last", tries=["LEVEL", "MISSISSIPPI"])
    add("rank", "rank", "Skip whole blocks of words", "", "last", tries=["GATE", "BANANA", "CAB"])
    add("order", "order", "Only the special ones matter", "The dots are the other elements.", n=6, tries=["a<b", "a<b<c", "a<bc"])
    add("near", "near", "Together: glue them", "", all="ABCDE", group="BC", how="together")
    add("apart", "near", "Apart: use the gaps", "", all="ABCDE", group="ACE", how="apart")
    add("separate", "order", "All of one side first", "", n=6, tries=["ab|cd", "ab<cd"])
    add("tree-order", "order", "One before two others", "", n=5, tries=["a<bc", "a<b a<c b<d"])
    add("chairs", "chairs", "Your turn: chairs round a table", n=7, k=3, answer="1,3,5")
    add("smallest", "smallest", "Everyone is equally likely", "The numbers in the circles are elements, not values.", a="1 2", b="2 3", n=4)
    add("half", "order", "a before b", "", n=6, tries=["a<b"])
    add("smallest-inside", "smallest", "A inside B", "", a="1", b="1 2 3", n=5)
    # ── Lesson 3: choosing ──────────────────────────────────────────────────
    add("subsets", "subsets", "First in order, then not", "", n=4, r=2)
    add("merge", "merge", "Choose, and sorting does the rest", "", n=7, tries=["2 5 6", "1 2", "7"])
    add("handshakes", "subsets", "Pairs out of five", "", n=5, r=2)
    add("gaps", "gaps", "Ones in the gaps", "An underscore is a gap that stays empty.", zeros=4, ones=2)
    add("gaps-length", "gaps", "Length 7 with three ones", "", zeros=4, ones=3)
    add("incidence", "incidence", "Add by rows, add by columns", "A 1 means: this element is in this set.", "last", tries=["123 124 134 25", "12 23 13"])
    add("incidence-all", "incidence", "All subsets of {1, 2, 3}", "", "last", tries=["- 1 2 3 12 13 23 123"])
    add("toggle", "toggle", "Put 1 in, or take it out", "", "last", n=3)
    add("triangle", "triangle", "Pascal's triangle", "Row n, column k holds C(n, k).", "last", n=5, k=2)
    add("stick", "triangle", "A column added up", "", "last", n=6, k=2, show="stick")
    add("expand", "choices", "Take x or y from each bracket", "Each end of the tree is one term.", "last", tries=["x y | x y | x y"], keep={"of": "x", "n": 2})
    add("paths", "paths", "How many paths reach each point?", "y grows from row to row. Close a point and watch the numbers change.", w=3, h=3, tries=["free", "close 1,2", "via 2,1", "cut 1,1-2,1"])
    add("route", "route", "One path, one string", "", tries=["XXYXY", "YYXXX"])
    add("paths-closed", "paths", "One point closed", "", w=4, h=4, tries=["close 2,2", "free"])
    add("paths-cut", "paths", "One step closed", "", w=3, h=4, tries=["cut 1,2-2,2", "close 2,2"])
    add("draw", "draw", "Your turn: draw a path", w=3, h=3, cut="1,1-2,1", answer="00>01,01>02,02>12,12>22,22>32,32>33")
    add("mirror", "mirror", "Mirror up to the first bad place", "0 climbs, 1 falls.", tries=["011001", "010011", "10", "01110010"])
    add("roots", "roots", "The root splits the keys", "", "last", n=4)
    add("chain", "chain", "Inserting to get a chain", "", tries=["1 5 2 4 3", "1 3 2 4", "3 1 2"])
    add("balanced", "balanced", "Brackets that match", "Pale strings are bad.", "last", pair=["(", ")"], n=3)
    add("roots-six", "roots", "Six keys, root by root", "", "last", n=6)
    # ── Lesson 4: boxes ─────────────────────────────────────────────────────
    add("bars", "bars", "Balls and bars", "What stands between two bars lies in one box.", tries=["2 0 3", "1 1 1 1", "4 0"])
    add("scoops", "bars", "Three scoops, four flavours", "", tries=["2 0 1 0"], what="orders")
    add("slack", "bars", "A box for what is not used", "", tries=["1 1 0 2"], names=["x", "y", "z", "unused"], what="solutions")
    add("kinds", "kinds", "Kind by kind", "", "last", tries=["3 2 4"], people=2, names=["pens", "books", "caps"])
    add("patterns", "patterns", "Sort by repeat counts", "", "last", n=5, size=3, ask="all")
    add("bounds", "bounds", "First what must be there", "", "last", n=9, tries=["1+ 2+ 0+", "0+ 0+ 0-3", "1+ 1+ 1+ 1+"])
    add("cuts", "cuts", "Cut a row of ones", "", tries=["1 3 2", "2 2", "1 1 1 3"])
    add("each-one", "bounds", "Nobody goes without", "", "last", n=7, tries=["1+ 1+ 1+"])
    add("cap", "bounds", "One box takes at most three", "", "last", n=8, tries=["0+ 0+ 0-3"])
    add("shapes", "shapes", "Six balls, three boxes", "One row for each box.", "last", n=6, k=3)
    add("groups", "groups", "Alone, or in a group", "A bar separates two groups.", "last", n=4, k=2)
    add("shapes-two", "shapes", "Two boxes", "", "last", n=5, k=2)
    add("turn", "turn", "Rows become columns", "", tries=["4 2 1", "3 3", "5 1 1"])
    add("forget", "forget", "Take the names off", "A bar is the wall between two boxes.", n=3, k=2, which="balls")
    add("stirling", "triangle", "Named things in groups", "Row n, column k holds S(n, k).", "last", of="S", n=5, k=3)
    add("serve", "serve", "Which boxes are still empty?", "", "last", n=4, k=3, need=2)
    add("serve-all", "serve", "Both boxes empty", "", "last", n=4, k=2, need=2)
    add("serve-one", "serve", "Only one box is still empty", "", "last", n=3, k=3, need=1)
    add("serve-three", "serve", "Nobody has anything yet", "", "last", n=5, k=3, need=3)
    add("models", "ask", "Your turn: which count is it?", ask="Four balls go into two boxes, and a box may stay empty. How many ways are there?",
        clue="First ask: do the balls have names? Then: do the boxes have names?",
        gaps=[{"key": "a", "label": "different balls, different boxes", "options": ["3", "5", "8", "16"]}, {"key": "b", "label": "alike balls, different boxes", "options": ["3", "5", "8", "16"]},
              {"key": "c", "label": "different balls, alike boxes", "options": ["3", "5", "8", "16"]}, {"key": "d", "label": "alike balls, alike boxes", "options": ["3", "5", "8", "16"]}],
        answer={"a": "16", "b": "5", "c": "8", "d": "3"}, right="Right: 2⁴, then 0 to 4 balls in the first box, then half of 16, then the sums 4, 3+1 and 2+2.", wrong="Watch the names being taken off.",
        show={"view": "forget", "data": {"n": 4, "k": 2, "which": "balls"}, "input": {"w": "balls", "n": "4"}})
    return f


if __name__ == "__main__":
    out = os.path.join(ROOT, "content/gate-notes/dm/machines")
    mine = files()
    for old in os.listdir(out):
        if old.startswith("dm-08-") and old[:-5] not in mine:
            os.remove(os.path.join(out, old))
    for name, v in mine.items():
        with open(os.path.join(out, name + ".json"), "w", encoding="utf-8") as h:
            h.write(json.dumps(v, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(mine)} figures written")
