"""Chapter 4: writes its figure files (machines/cd-04-*.json). Edit a figure here, never in the JSON:

    python3 content/gate-notes/_checks/cd/_figs04.py --write

Without --write it only checks that the files are as written here (ch04_lessons.py does that too).
"""
import json
import os
import sys

from cdlib import ROOT

DIR = os.path.join(ROOT, "content/gate-notes/cd/machines")
F = {}

EXPR = ["E → T E'", "E' → + T E' | ε", "T → F T'", "T' → * F T' | ε", "F → ( E ) | id"]
SMALL = ["E → T E'", "E' → + T E' | ε", "T → id | ( E )"]
LISTS = ["S → ( L ) | a", "L → S R", "R → ; S R | ε"]
ELSE = ["S → i S R | a", "R → e S | ε"]


def fig(name, view, title, hint=None, rest=None, **data):
    f = {"kind": "compiler", "view": f"ll/{view}", "title": title}
    if hint:
        f["hint"] = hint
    if rest:
        f["rest"] = "last"
    f["data"] = data
    assert name not in F, name
    F[name] = f


def tries(**named):
    return [{"name": k.replace("_", " "), "lines": v} for k, v in named.items()]


def own(name, view, title, lines, hint=None):
    """A figure about one grammar, which the reader may still change."""
    fig(name, view, title, hint, True, tries=[{"name": "This grammar", "lines": lines}])


# ── Lesson 1: FIRST and FOLLOW ──────────────────────────────────────────────
fig("first", "first", "FIRST, one variable at a time", "Each row is one set. A new symbol is lit in the step that adds it.", True,
    tries=tries(Expressions=EXPR, All_vanish=["S → A B c", "A → a | ε", "B → b | ε"], Left_recursive=["E → E + T | T", "T → id"]))
own("ex-first-tokens", "first", "Every rule starts with a token", ["S → a S b | c d | ε"])
own("ex-first-chain", "first", "The token at the end of a chain", ["S → A x", "A → B", "B → C y | z", "C → w"])
own("ex-first-loop", "first", "A left-recursive list", ["L → L ; S | S", "S → id | ( L )"])
own("ex-first-round-two", "first", "Two variables that start with each other", ["S → A a | b", "A → S c | d"])
own("ex-first-all-vanish", "first", "Three variables, all can vanish", ["S → A B C", "A → a A | ε", "B → b B | ε", "C → c | A"])

fig("follow", "follow", "FOLLOW, one place at a time", "On the rule: the variable we ask about, then what stands after it.", True,
    tries=tries(Sums=SMALL, Vanishing_middle=["S → A B C d", "A → a", "B → b | ε", "C → c | ε"], Lists=LISTS, Expressions=EXPR))
own("ex-follow-inside", "follow", "The start symbol inside its own rule", ["S → a S b | c"])
own("ex-follow-vanish", "follow", "Two symbols that may vanish", ["S → A B C d", "A → a", "B → b | ε", "C → c | ε"])
own("ex-follow-twice", "follow", "One variable at two places", ["S → A a A b", "A → c | ε"])
own("ex-follow-levels", "follow", "Lower levels are followed by more", ["E → E + T | T", "T → T * F | F", "F → ( E ) | id"])
own("ex-follow-no-end", "follow", "A FOLLOW set without $", ["S → B A x", "A → B y | ε", "B → b | ε"])
fig("try-sets", "quiz", "Find the two sets", rules=["S → A B d", "A → a S | ε", "B → b | ε"], sets=["FIRST(S)", "FOLLOW(A)"])

fig("claims", "claims", "Test a claim on small grammars", "A false claim stops at the grammar that breaks it.",
    claims=[
        {"name": "ε can be in FIRST", "test": "eps-in-first", "grammars": [["S → A b", "A → a | ε"]], "why": "FIRST holds ε exactly when the variable can vanish."},
        {"name": "ε can be in FOLLOW", "test": "eps-in-follow", "grammars": [["S → A b", "A → a | ε"]], "why": "FOLLOW holds tokens and $, and nothing else."},
        {"name": "$ can be in FIRST", "test": "end-in-first", "grammars": [["S → A b", "A → a | ε"]], "why": "$ is added after the input. No variable makes it."},
        {"name": "A → …B: FOLLOW(A) goes into FOLLOW(B)", "test": "follow-down", "grammars": [["S → A c", "A → b B", "B → d"], ["S → A", "A → b B", "B → d"]], "why": "Where A ends, B ends too. So whatever stands after A stands after B."},
        {"name": "A → …B: FOLLOW(B) goes into FOLLOW(A)", "test": "follow-up", "grammars": [["S → A c", "A → b B", "B → d"], ["S → A c | B", "A → b B", "B → d"]], "why": "B may also stand somewhere else. Symbols flow from the left side of a rule to its last variable, not back."},
        {"name": "S → AB: FIRST(S) = FIRST(A)", "test": "first-is-first", "grammars": [["S → A B", "A → a", "B → b"], ["S → A B", "A → a | ε", "B → b"]], "why": "It holds only while A cannot vanish."},
    ])
own("ex-claim-empty", "first", "A grammar that makes only ε", ["S → A B", "A → ε", "B → ε"])
fig("ex-claim-forms", "forms", "What stands after A, in each order", "Switch the order and compare what is found.", rules=["S → A A b", "A → a"], of="A", order="left")
fig("ex-claim-share", "claims", "May FIRST(A) and FOLLOW(A) share a symbol?", claims=[
    {"name": "FIRST(A) and FOLLOW(A) never share", "test": "first-off-follow", "grammars": [["S → A b", "A → a"], ["S → A a", "A → a | b"]], "why": "They may share. It harms an LL(1) parser only when A can also vanish."}])

FIT = ["S → a A | (1)", "A → b S | (2)", "B → d A | (3)"]
FITSETS = [["FIRST(S)", "a c d"], ["FIRST(A)", "b ε"], ["FIRST(B)", "d ε"], ["FOLLOW(B)", "c"]]
fig("fit", "fit", "Four options, four sets", "Red marks the first set that comes out wrong.", rules=FIT, sets=FITSETS,
    options={"A": ["c B", "ε", "ε"], "B": ["B c", "d A", "ε"], "C": ["B c", "ε", "c B"], "D": ["B c", "ε", "ε"]})
fig("ex-hole-one", "fit", "One hole, three candidates", rules=["S → a S | (1)"], sets=[["FIRST(S)", "a b"], ["FOLLOW(S)", "$"]], options={"A": ["c"], "B": ["b S c"], "C": ["b"]})
fig("ex-hole-follow", "fit", "Equal FIRST sets, different FOLLOW sets", rules=["S → (1)", "A → a | ε"], sets=[["FIRST(S)", "a b"], ["FIRST(A)", "a ε"], ["FOLLOW(A)", "b"]], options={"A": ["b A | a"], "B": ["A b"]})
fig("ex-hole-two", "fit", "Two holes at once", rules=["S → (1) | c", "A → a A | (2)"], sets=[["FIRST(S)", "a b c"], ["FIRST(A)", "a b"], ["FOLLOW(A)", "$ c"]], options={"A": ["A S", "ε"], "B": ["A c", "b"], "C": ["A | A c", "b"]})
fig("try-holes", "holes", "Fill the holes", rules=["S → a S | (1)", "B → b B | (2)"], sets=[["FIRST(S)", "a b c"], ["FIRST(B)", "b ε"], ["FOLLOW(B)", "c"]],
    ask="FIRST(S) = {a, b, c}, FIRST(B) = {b, ε}, FOLLOW(B) = {c}. The rules are S → a S | (1) and B → b B | (2). Fill the holes.",
    clue="Which set has ε, and which rule can bring both b and c into FIRST(S)?",
    holes=[{"options": ["c B", "B c", "B"], "right": 1}, {"options": ["ε", "c", "c B"], "right": 0}])

# ── Lesson 2: the LL(1) table ───────────────────────────────────────────────
fig("table", "table", "The table fills rule by rule", "A cell holds the number of a rule. An empty cell is an error.", True,
    tries=tries(Sums=SMALL, A_cell_with_two_rules=ELSE, Lists=LISTS, Expressions=EXPR))
own("ex-table-no-eps", "table", "No ε, so no FOLLOW", ["S → a S | b A", "A → c | d A"])
own("ex-table-unit", "table", "A rule that vanishes without ε in it", ["S → A d", "A → B C", "B → b | ε", "C → c | ε"])
own("ex-table-words", "table", "A declaration", ["D → int L", "L → id R", "R → ; id R | ε"])
own("ex-table-count", "table", "Count the filled cells", LISTS)

ASK = ["S → A a | b B", "A → c A | ε", "B → d S | ε"]
fig("ask", "ask", "Ask one cell only", "Choose a cell, or type a variable and a token.", True, rules=ASK, cells=["S c", "S a", "A a", "B $", "B a"])
fig("ex-cell-blank", "ask", "A token nobody wants", rest=True, rules=["S → a A b", "A → a A | ε"], cells=["A $", "A b"])
fig("ex-cell-through", "ask", "The token comes from the third symbol", rest=True, rules=["S → A B c | d", "A → a | ε", "B → b | ε"], cells=["S c", "S d"])
fig("ex-cell-two", "ask", "Two rules want one cell", rest=True, rules=["S → a S A | ε", "A → a | b"], cells=["S a", "S b"])
own("ex-cell-four", "table", "The whole table, to compare", ["S → x A y | B", "A → z A | ε", "B → w S | ε"])
fig("ex-run-error", "run", "Where the error shows", rules=["S → a S b | c"], tries=["a b", "a c c"])
fig("ex-run-stack", "run", "The stack after two matches", rules=["S → a S b | c"], tries=["a a c b b"], tree=False)
fig("ex-run-height", "run", "How high does the stack get?", rules=["S → a S b S | ε"], tries=["a b a b", "a a b b"], tree=False)
fig("ex-run-moves", "run", "Count the moves", rules=["S → a S | b"], tries=["a a a b", "a b"])

# ── Lesson 3: is it LL(1)? ──────────────────────────────────────────────────
fig("pairs", "pairs", "The choices, side by side", "Filled cells come from the start of a choice, outlined cells from FOLLOW.", True,
    tries=tries(Sums=SMALL, Same_first_symbol=["S → A x | B y", "A → a", "B → a | b"], Clash_with_FOLLOW=["S → A a", "A → a b | ε"]))
own("ex-pair-distinct", "pairs", "Each choice has its own token", ["S → a S A | b | c A", "A → d A | e"])
own("ex-pair-mirror", "pairs", "One letter decides", ["S → a S a | ε"])
own("ex-pair-hidden", "pairs", "The same token, two steps away", ["S → A x | B y", "A → a A | c", "B → b B | c"])
own("ex-pair-two-vanish", "pairs", "Two choices that can both vanish", ["S → A | B", "A → a A | ε", "B → b B | ε"])
fig("reason", "reason", "Four checks", "Try each grammar: the last check always decides.", True,
    tries=tries(Left_recursive=["S → S a | b"], Common_start=["S → a b | a c"], Dangling_else=ELSE, Only_the_table_sees_it=["S → A a b", "A → a | ε"]))
own("ex-why-hidden-loop", "reason", "Left recursion behind a vanishing variable", ["S → B S a | b", "B → d | ε"])
own("ex-why-right", "reason", "Right recursion does no harm", ["S → a S | b S | c"])
own("ex-why-circle", "reason", "A circle of two variables", ["S → A a | b", "A → S c | d"])
own("ex-why-factored", "reason", "Factored, and still not LL(1)", ["S → a S R | c", "R → b S | ε"])
own("ex-why-two-starts", "reason", "Two ways to make c", ["S → A | B", "A → a | c", "B → b | c"])
fig("try-sort", "sort", "Name the first thing you see", grammars=[
    ["A → A b | c", ["A → A b | c"]], ["S → a S | a", ["S → a S | a"]], ["S → a S b | ε", ["S → a S b | ε"]], ["S → A b, A → b A | ε", ["S → A b", "A → b A | ε"]]])

CHAIN = ["S → a A | b B", "A → C c | D d", "B → C d | D c", "C → F E", "D → F H", "E → ε", "F → ε", "H → ε"]
fig("family", "family", "True or false?", "One grammar that breaks a claim is enough. No list of examples proves one.",
    claims=[
        {"name": "No left recursion and factored: LL(1)", "if": ["both"], "then": "ll1", "grammars": [["a S b | ε", ["S → a S b | ε"]], ["S → A a", ["S → A a", "A → a b | ε"]]], "why": "Both are needed, and together they are still not enough. A choice that vanishes can clash with FOLLOW."},
        {"name": "Regular: LL(1)", "if": ["regular"], "then": "ll1", "grammars": [["a S | b", ["S → a S | b"]], ["a S | a", ["S → a S | a"]]], "why": "The grammar matters, not the language: S → a R, R → S | ε makes the same strings and is LL(1)."},
        {"name": "LL(1): only one tree", "if": ["ll1"], "then": "one", "grammars": [["a S b | ε", ["S → a S b | ε"]], ["a S | b", ["S → a S | b"]], ["a S a | b", ["S → a S a | b"]]], "why": "One token fixes every rule, so there is only one leftmost derivation. The proof is in the lesson."},
        {"name": "Only one tree: LL(1)", "if": ["one"], "then": "ll1", "grammars": [["a S b | ε", ["S → a S b | ε"]], ["S a | b", ["S → S a | b"]]], "why": "Left recursion can give one tree for every string and still fail LL(1)."},
    ])
fig("ex-claim-lr", "family", "Is every LL(1) grammar SLR(1)?", claims=[
    {"name": "LL(1): SLR(1)", "if": ["ll1"], "then": "slr", "grammars": [["a S b | ε", ["S → a S b | ε"]], ["Aa | Bb", ["S → A a A b | B b B a", "A → ε", "B → ε"]]], "why": "LL(1) and SLR(1) overlap. Neither contains the other."},
    {"name": "LL(1): LALR(1)", "if": ["ll1"], "then": "lalr", "grammars": [["a S b | ε", ["S → a S b | ε"]], ["Aa | Bb", ["S → A a A b | B b B a", "A → ε", "B → ε"]], ["8 rules", CHAIN]], "why": "Many books say yes. This grammar is LL(1) and is not LALR(1)."},
    {"name": "LL(1): LR(1)", "if": ["ll1"], "then": "lr1", "grammars": [["a S b | ε", ["S → a S b | ε"]], ["Aa | Bb", ["S → A a A b | B b B a", "A → ε", "B → ε"]], ["8 rules", CHAIN]], "why": "This one is a theorem: an LR(1) parser decides later, with more to look at."}])
fig("ex-claim-need", "family", "Which way does the arrow point?", claims=[
    {"name": "LL(1): left factored", "if": ["ll1"], "then": "factored", "grammars": [["a S b | ε", ["S → a S b | ε"]], ["a S | b", ["S → a S | b"]]], "why": "Two rules with the same first token would share a cell, so an LL(1) grammar is always left factored."},
    {"name": "Left factored: LL(1)", "if": ["factored"], "then": "ll1", "grammars": [["a S b | ε", ["S → a S b | ε"]], ["S a | b", ["S → S a | b"]]], "why": "Factoring removes one trouble only. Here left recursion is still there."}])

# ── Lesson 4: recursive descent ─────────────────────────────────────────────
fig("functions", "functions", "The functions call each other", "The stack of open calls is the way from the root to where you are in the tree.", rules=["S → a A b", "A → c A | d"], tries=["a d b", "a c d b", "a d"])
fig("ex-rd-loop", "functions", "A function that calls itself first", rules=["E → E + T | T", "T → id"], tries=["id + id", "id"])
fig("ex-rd-eps", "functions", "A function that returns at once", rules=["S → A b", "A → a A | ε"], tries=["a b", "b"])
fig("ex-rd-depth", "functions", "One more call for every a", rules=["L → a L | b"], tries=["a a a b", "b"])
fig("ex-rd-first-line", "functions", "The first line wins", rules=["S → a b | a c"], tries=["a b", "a c"])
fig("ex-rd-circle", "functions", "Two functions in a circle", rules=["A → B a", "B → A b | c"], tries=["c a"], tree=False)
fig("try-depth", "depth", "Count without running", rules=["S → a S | B", "B → b B | c"], word="a a b c")
fig("order", "order", "One tree, two orders", "The small number in a node shows when it is made.", rules=["S → A B", "A → a A | b", "B → c"], tries=["a b c", "b c"])
fig("ex-order-third", "order", "Which rule comes second?", rules=["S → a S B | c", "B → b"], tries=["a c b"])
fig("ex-order-same", "order", "One long line", rules=["S → a S | b"], tries=["a a b"])
fig("ex-order-list", "order", "A list of rules in some order", rules=["S → A S | b", "A → a"], tries=["a a b", "a b"])


def files():
    return {f"cd-04-{k}.json": json.dumps(v, ensure_ascii=False, indent=2) + "\n" for k, v in F.items()}


if __name__ == "__main__":
    for name, text in files().items():
        path = os.path.join(DIR, name)
        if "--write" in sys.argv:
            open(path, "w", encoding="utf-8").write(text)
        else:
            assert open(path, encoding="utf-8").read() == text, f"{name}: run _figs04.py --write"
    print(f"{len(F)} figures")
