"""Chapter 3: every figure file is written from this one list, never by hand.

    python3 -B content/gate-notes/_checks/cd/_figs03.py        # writes machines/cd-03-*.json
    from _figs03 import FIGS                                   # the checks read the grammars the figures draw
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from cdlib import ROOT

DIR = os.path.join(ROOT, "content/gate-notes/cd/machines")
FIGS = {}


def fig(name, view, title, data, hint=None, rest=None):
    assert name not in FIGS, name
    FIGS[name] = {"kind": "compiler", "view": view if "/" in view else f"repair/{view}", "title": title, **({"hint": hint} if hint else {}), **({"rest": rest} if rest else {}), "data": data}


def G(name, *rules):
    return {"name": name, "rules": list(rules)}


def T(name, *table):
    return {"name": name, "table": list(table)}


FOLD = "Each node is one rule, written by the tokens it adds. Its children are its variables."

# ── Lesson 1: ambiguity ─────────────────────────────────────────────────────
fig("two-values", "two-trees", "Two trees, two values", {"grammars": [G("Minus", "E → E - E | 9 | 4 | 2")], "tries": ["9 - 4 - 2", "9 - 4"]}, FOLD)
fig("two-trees", "two-trees", "Grow both trees at once", {"grammars": [G("Equal a and b", "S → a S b S | b S a S | ε"), G("Repaired", "S → a B S | b A S | ε", "A → a | b A A", "B → b | a B B")], "tries": ["b a b a", "a b b a", "a a b b"]}, FOLD)
fig("ex-count-cuts", "two-trees", "Both trees of ab", {"grammars": [G("Grammar", "S → a S | S b | ε")], "tries": ["a b", "a", "a a b"]}, FOLD)
fig("ex-first-token", "two-trees", "One tree, every time", {"grammars": [G("Grammar", "S → a S b S | c")], "tries": ["a a c b c b c", "a c b c"]}, FOLD)
fig("ex-second-home", "two-trees", "Which a owns the b?", {"grammars": [G("Grammar", "S → a S | a S b S | c")], "tries": ["a a c b c", "a c b c"]}, FOLD)
fig("ex-index", "two-trees", "What does the index belong to?", {"grammars": [G("Grammar", "E → E + E | E [ E ] | id")], "tries": ["id + id [ id ]", "id [ id ] [ id ]"]}, FOLD)
fig("ex-arguments", "two-trees", "Two of the five trees", {"grammars": [G("Grammar", "L → L , L | id")], "tries": ["id , id , id , id", "id , id , id"]}, FOLD)
fig("find-two", "find", "Find a string with two trees", {"rules": ["S → S a | b S | c"], "ask": "S → S a | b S | c. Type a string with two parse trees.", "clue": "One rule adds an a at the end, the other a b at the start. Use both once.", "answer": "b c a"})

fig("signs", "signs", "The sign, then the proof", {"grammars": [G("Two rules", "S → a S | S b | c"), G("Both ends", "S → S + S | id"), G("No sign", "S → a S b S | c"), G("Useless", "S → a | A", "A → A b A")]}, "Try your own grammar: it looks for the sign and for the shortest string with two trees.")
fig("ex-across-rules", "signs", "Left in one rule, right in another", {"grammars": [G("Grammar", "S → 0 S | S 1 | 0 1")]})
fig("ex-useless-sign", "signs", "A sign that proves nothing", {"grammars": [G("As given", "S → b S | a | A", "A → A c A"), G("With an ending", "S → b S | a | A", "A → A c A | d")]})
fig("ex-no-sign", "signs", "No sign, two trees", {"grammars": [G("Grammar", "S → A B", "A → a | a b", "B → b c | c")]})
fig("ex-spread-sign", "signs", "The sign spread over two variables", {"grammars": [G("Grammar", "E → T + E | T", "T → T * E | id")]})

fig("else", "else", "Whose else is it?", {"tries": ["if if x else x", "if x else x", "if if x else x else x", "if if if x else x"]}, "x stands for any simple statement. The conditions are left out.")
fig("ex-else-if", "else", "An else-if chain", {"tries": ["if x else if x else x", "if x else if x"]})
fig("ex-three-ifs", "else", "One else, three homes", {"tries": ["if if if x else x"]})
fig("ex-end-if", "two-trees", "An end marker closes the if", {"grammars": [G("With fi", "S → if S fi | if S else S fi | x")], "tries": ["if if x else x fi fi", "if if x fi else x fi"]}, FOLD)
fig("ex-while-between", "two-trees", "A while does not close anything", {"grammars": [G("Grammar", "S → while S | if S | if S else S | x")], "tries": ["if while if x else x"]}, FOLD)
fig("write-unmatched", "write", "Finish the repair", {"ask": "M makes statements in which every if has its else. Write U: statements in which at least one if has none.", "clue": "Either the first if has no else, or it has one and the open if stands behind that else.", "lines": ["S → M | U", "M → if M else M | x", "U → ?"], "answer": {"U": "if S | if M else U"}, "same": ["S → if S | if S else S | x"], "also": ["one tree"]})

fig("same-strings", "same", "The strings stay, the trees go", {"from": G("Given", "E → E - E | id"), "to": [G("From the left", "E → E - id | id"), G("From the right", "E → id - E | id"), G("Too short", "E → id - id | id")], "rows": 4}, None, "last")
fig("ex-lost-empty", "same", "One string is lost", {"from": G("Given", "S → S S | a | ε"), "to": [G("Student", "S → a S | a"), G("Correct", "S → a S | ε")], "rows": 4}, None, "last")
fig("ex-two-repairs", "two-trees", "Two repairs, two meanings", {"grammars": [G("From the left", "E → E - N | N", "N → 7 | 3 | 1"), G("From the right", "E → N - E | N", "N → 7 | 3 | 1")], "tries": ["7 - 3 - 1"]}, FOLD)
fig("ex-nested-pairs", "same", "Pairs, repaired", {"from": G("Given", "S → S S | a S b | ε"), "to": [G("Repaired", "S → a S b S | ε")], "rows": 5}, None, "last")

# ── Lesson 2: precedence ────────────────────────────────────────────────────
fig("lower-first", "two-trees", "Lower in the tree, earlier in time", {"grammars": [G("Usual", "E → E + T | T", "T → T * F | F", "F → id")], "tries": ["id + id * id", "id * id + id", "id + id + id"]}, FOLD)
fig("ladder", "ladder", "Read the levels", {"grammars": [G("Usual", "E → E + T | T", "T → T * F | F", "F → ( E ) | id"), G("Unusual", "E → T ^ E | T", "T → T + F | F", "F → F * G | G", "G → id"), G("No levels", "E → E + E | E * E | id")]}, "Steps count how far a variable is from the start without going through a bracket.")
fig("ex-writer", "ladder", "Three operators, three writers", {"grammars": [G("Grammar", "S → S # A | A", "A → B @ A | B", "B → B ! | id")]})
fig("ex-power", "ladder", "A power groups from the right", {"grammars": [G("Grammar", "T → F ^ T | F", "F → id")]})
fig("ex-shared-level", "two-trees", "One level, one side", {"grammars": [G("Grammar", "E → E + T | E - T | T", "T → id")], "tries": ["id - id + id", "id + id - id"]}, FOLD)
fig("ex-sign", "ladder", "A minus in front", {"grammars": [G("Grammar", "F → - F | P", "P → id ^ F | id")]})
fig("ex-two-sides", "two-trees", "Two sides on one level", {"grammars": [G("Grammar", "E → E + T | T - E | T", "T → id")], "tries": ["id - id + id", "id + id - id"]}, FOLD)

fig("from-tree", "from-tree", "What the tree tells", {"tables": [T("& before |", "& left", "| right"), T("| before &", "| left", "& right")], "tries": ["a & b & c | d", "a | b | c", "a | b & c"]}, "Change the table, and the tree of the same line changes.")
fig("ex-draw-tree", "evaluate", "The tree from the table", {"tables": [T("Table", "^ right", "+ left")], "tries": ["a ^ b ^ c + d"], "tree": True})
fig("ex-root", "from-tree", "The last weak operator is the root", {"tables": [T("Table", "* left", "- left")], "tries": ["a - b * c - d"]})
fig("ex-bracket-tree", "from-tree", "Lower because of a bracket", {"tables": [T("Table", "* left", "+ left")], "tries": ["( a + b ) * c", "a + b * c"]})
fig("ex-silent-tree", "from-tree", "What this tree cannot say", {"tables": [T("Table", "@ left", "# right")], "tries": ["a # b @ c # d"]})

fig("evaluate", "evaluate", "The strongest operator goes first", {"tables": [T("Strange", "- right", "+ left", "* left"), T("School", "* / left", "+ - left")], "tries": ["2 * 9 - 4 - 3", "8 - 3 + 2 * 2", "9 - ( 4 - 3 )"], "tree": True}, "Change the table or the line. The value follows.")
fig("ex-two-levels", "evaluate", "+ before *", {"tables": [T("Table", "+ left", "* left")], "tries": ["2 * 3 + 1 * 2"], "tree": True})
fig("ex-swap", "evaluate", "The minus goes first", {"tables": [T("Table", "- left", "+ right")], "tries": ["6 - 2 + 5 - 1"], "tree": True})
fig("ex-divide-right", "evaluate", "Division from the right", {"tables": [T("From the right", "/ right", "- left"), T("From the left", "/ left", "- left")], "tries": ["24 / 6 / 2 - 1"], "tree": True})
fig("ex-four-levels", "evaluate", "Four levels", {"tables": [T("Table", "- right", "+ left", "/ right", "* right")], "tries": ["2 * 4 + 9 - 4 - 1 / 8 / 4"]})
fig("ex-find-table", "evaluate", "Four tables, one line", {"tables": [T("I", "* left", "- left"), T("II", "* left", "- right"), T("III", "- left", "* left"), T("IV", "- right", "* left")], "tries": ["9 - 4 - 1 * 2"], "tree": True})

fig("levels", "levels", "From a table to a grammar", {"tables": [T("+ and *", "* left", "+ left"), T("Four operators", "* / left", "+ - left"), T("With a power", "^ right", "* left", "+ left")]}, "Write your own table. Each level gets its own variable.")
fig("ex-other-way", "levels", "* from the right, below +", {"tables": [T("Table", "* right", "+ left")]})
fig("ex-brackets-in", "two-trees", "The bracket is an operand", {"grammars": [G("Grammar", "E → E + T | T", "T → T * F | F", "F → ( E ) | id")], "tries": ["( id + id ) * id", "id + id * id"]}, FOLD)
fig("ex-share", "levels", "Two operators on one level", {"tables": [T("Table", "^ right", "* / left", "+ - left")]})
fig("ex-compare", "two-trees", "A comparison takes two sides, once", {"grammars": [G("Grammar", "C → E < E | E", "E → E + T | T", "T → id")], "tries": ["id + id < id", "id < id < id"]}, FOLD)
fig("write-levels", "write", "Write the levels yourself", {"ask": "^ is stronger than - . - groups from the left and ^ from the right. Write the rules of E and T.", "clue": "E writes the weaker operator and comes back on the left. T writes ^ and comes back on the right.", "lines": ["E → ?", "T → ?", "F → id"], "answer": {"E": "E - T | T", "T": "F ^ T | F"}, "also": ["one tree", "same meaning"]})

# ── Lesson 3: left recursion and left factoring ─────────────────────────────
fig("one-token", "ll/run", "What we want: the next token decides", {"rules": ["E → T E'", "E' → - T E' | ε", "T → id"], "tries": ["id - id", "id"]}, "This grammar is E → E - T | T, T → id after its repair.")
fig("first-graph", "first-graph", "Who can stand first?", {"grammars": [G("Through another", "S → A a | b", "A → B c | d", "B → S e | f"), G("Direct", "E → E - T | T", "T → id"), G("Hidden by ε", "S → A S b | c", "A → a | ε"), G("Free", "S → a S | A b", "A → c A | d")]}, "Write your own grammar. A way back to a node is left recursion.")
fig("ex-way-back", "first-graph", "Follow the first symbols", {"grammars": [G("Grammar", "S → A b | c", "A → B a", "B → S d | e")]})
fig("ex-right-side", "first-graph", "Recursion at the other end", {"grammars": [G("Grammar", "S → a S | b")]})
fig("ex-hidden", "first-graph", "Two that can vanish", {"grammars": [G("Grammar", "S → A B S c | d", "A → a | ε", "B → b | ε")]})
fig("ex-which-free", "first-graph", "Three grammars", {"grammars": [G("I", "S → A S | b", "A → a S"), G("II", "S → A c | b", "A → S | a"), G("III", "S → A c | b", "A → A' a", "A' → ε | S")]})

fig("lean", "lean", "The ending comes first", {"grammars": [G("One tail", "L → L - id | id"), G("With T", "E → E - T | T", "T → id"), G("Two tails", "E → E - id | E + id | id")], "tries": ["id - id - id", "id - id"]}, FOLD)
fig("ex-tails", "repair", "Two tails and two ends", {"how": "recursion", "grammars": [G("Grammar", "S → S a b | S c | d | e")]}, None, "last")
fig("ex-args-list", "lean", "A list of parameters", {"grammars": [G("Grammar", "P → P ; id | id")], "tries": ["id ; id ; id"]}, FOLD)
fig("ex-empty-end", "repair", "When the end is ε", {"how": "recursion", "grammars": [G("Grammar", "A → A a | ε")]}, None, "last")
fig("ex-count-rules", "repair", "Count the new rules", {"how": "recursion", "grammars": [G("Grammar", "E → E + T | E - T | T", "T → T * F | F", "F → ( E ) | id")]}, None, "last")
fig("ex-still-two", "two-trees", "Not left recursive, still two trees", {"grammars": [G("Before", "E → E + E | id"), G("After", "E → id E'", "E' → + E E' | ε")], "tries": ["id + id + id"]}, FOLD)
fig("write-prime", "write", "Remove it yourself", {"ask": "E → E * T | E / T | T is left recursive. Write E and E' without left recursion.", "clue": "The end is T. The tails are * T and / T.", "lines": ["E → ?", "E' → ?", "T → id"], "answer": {"E": "T E'", "E'": "* T E' | / T E' | ε"}, "same": ["E → E * T | E / T | T", "T → id"], "also": ["not left recursive"]})

fig("indirect", "repair", "Put one into the other, then solve", {"how": "recursion", "grammars": [G("Two variables", "S → B a | c", "B → S b | d"), G("Three", "S → A a | b", "A → B c | d", "B → S e | f"), G("Direct as well", "S → A a | b", "A → A c | S d | e")]}, "Write your own grammar. Each change is one step.")
fig("ex-put-in", "repair", "One substitution", {"how": "recursion", "grammars": [G("Grammar", "S → A x | y", "A → S z | w")]})
fig("ex-two-cycle", "repair", "A loop of two", {"how": "recursion", "grammars": [G("Grammar", "S → A 0 | 1", "A → S 1")]})
fig("ex-three-cycle", "repair", "A loop of three", {"how": "recursion", "grammars": [G("Grammar", "S → A a | d", "A → B b", "B → S c")]})
fig("ex-both-kinds", "repair", "Direct and indirect together", {"how": "recursion", "grammars": [G("Grammar", "X → Y p | q", "Y → Y r | X s | t")]})
fig("ex-uncover", "repair", "First uncover it", {"how": "recursion", "grammars": [G("Grammar", "S → A S b | c", "A → a | ε")]})

fig("factor", "factor", "Write the common start once", {"grammars": [G("Assign or call", "S → id = id | id ( id )"), G("Two rounds", "S → id = id | id ( ) | id ( id )")], "tries": ["id = id", "id ( id )"]}, "Write your own rules, and a string for them.")
fig("ex-factor-list", "repair", "One start, three endings", {"how": "factor", "grammars": [G("Grammar", "S → a b | a c S | a")]}, None, "last")
fig("ex-factor-if", "factor", "The if statement", {"grammars": [G("Grammar", "S → if S | if S else S | x")], "tries": ["if x else x", "if x"]}, FOLD)
fig("ex-factor-eps", "repair", "One rule ends inside another", {"how": "factor", "grammars": [G("Grammar", "T → id | id [ num ] | id [ num ] [ num ]")]})
fig("ex-factor-hidden", "repair", "The start is hidden in a variable", {"how": "factor", "grammars": [G("After putting A in", "S → a c b | d b | a e"), G("As given", "S → A b | a e", "A → a c | d")]})
fig("ex-factor-still", "promise", "Factored, and still ambiguous", {"grammars": [G("If and else", "S → if S | if S else S | x")], "how": "factor"})

fig("promise", "promise", "What does a repair promise?", {"grammars": [G("E → E + E", "E → E + E | id"), G("List", "L → L , id | id"), G("With ε", "S → a S b | ε"), G("Unit", "S → A | b", "A → a A | c")], "how": "recursion"}, "Choose a repair and a grammar, or write your own.")
fig("ex-claims-three", "promise", "Six questions before and after", {"grammars": [G("Grammar", "S → A S | b", "A → a | ε")], "how": "eps"})
fig("ex-empty-left", "promise", "ε cannot be thrown away", {"grammars": [G("Grammar", "S → a S b | ε")], "how": "eps"})
fig("ex-units-gone", "repair", "Unit rules removed", {"how": "unit", "grammars": [G("Grammar", "E → E + T | T", "T → T * F | F", "F → id")]}, None, "last")
fig("ex-not-enough", "promise", "All repairs done, still not enough", {"grammars": [G("Grammar", "S → a S a | b | ε")], "how": "factor"})

# ── Lesson 4: writing a grammar ─────────────────────────────────────────────
fig("lists", "both", "A list grows at one end", {"left": G("Left", "L → L , id | id"), "right": G("Right", "L → id , L | id"), "tries": ["id , id , id", "id"]})
fig("both", "both", "One declaration, two grammars", {"left": G("G1", "D → int L ;", "L → id , L | id"), "right": G("G2", "D → int id R ;", "R → , id | ε"), "tries": ["int id , id ;", "int id , id , id ;", "int id ;", "int ;"]}, "Try the smallest declaration, then a longer one.")
fig("ex-init", "both", "An optional value", {"left": G("G1", "D → int id V ;", "V → = num | ε"), "right": G("G2", "D → int id = V ;", "V → num | ε"), "tries": ["int id ;", "int id = num ;", "int id = ;"]})
fig("ex-stars", "both", "Stars in front", {"left": G("G1", "D → int P ;", "P → * P | id"), "right": G("G2", "D → int P ;", "P → P * | id"), "tries": ["int * * id ;", "int id * ;"]})
fig("ex-call", "both", "A call with or without arguments", {"left": G("G1", "C → id ( A )", "A → L | ε", "L → L , id | id"), "right": G("G2", "C → id ( A )", "A → A , id | ε"), "tries": ["id ( id , id )", "id ( )", "id ( , id )"]})
fig("ex-first-open", "both", "The first size may be missing", {"left": G("G1", "D → int id F R ;", "F → [ ] | [ num ]", "R → [ num ] R | ε"), "right": G("G2", "D → int id R ;", "R → [ num ] R | [ ] R | ε"), "tries": ["int id [ ] [ num ] ;", "int id [ num ] [ ] ;", "int id ;"]})

STAGES = [
    {"title": "The simplest statement", "why": "Start with what contains nothing else. e stands for any expression.", "rules": ["S → id = e ;"]},
    {"title": "A list of statements", "why": "One variable for the list. It comes back on one side only.", "rules": ["S → id = e ; | { L }", "L → L S | S"]},
    {"title": "The loop", "why": "The body is one statement. A block is a statement too, so it needs no rule of its own.", "rules": ["S → id = e ; | { L } | while e S"]},
]
fig("assemble", "assemble", "A small language, rule by rule", {"stages": STAGES, "tries": ["while e { id = e ; id = e ; }", "{ id = e ; }", "while e while e id = e ;", "{ }"]}, "Type your own program with id = e ; { } while.")
fig("ex-semicolons", "both", "Between, or after each", {"left": G("Between", "B → { L }", "L → L ; s | s"), "right": G("After each", "B → { L }", "L → L s ; | s ;"), "tries": ["{ s ; s }", "{ s ; s ; }", "{ s }"]})
fig("ex-repeat", "assemble", "repeat and until", {"stages": [
    {"title": "One statement", "why": "s stands for a simple statement.", "rules": ["S → s"]},
    {"title": "The loop holds a list", "why": "repeat and until already work as brackets, so the list needs no begin and end.", "rules": ["S → s | repeat L until e", "L → L ; S | S"]}], "tries": ["repeat s ; s until e", "repeat repeat s until e until e"]})
fig("ex-loose-list", "two-trees", "A list with two trees", {"grammars": [G("Loose", "L → L ; L | s"), G("Repaired", "L → L ; s | s")], "tries": ["s ; s ; s"]}, FOLD)
fig("ex-condition", "assemble", "Conditions inside statements", {"stages": [
    {"title": "Statements", "why": "C is a condition and E an expression. Give each its own variable.", "rules": ["S → id = E | if C S", "C → id", "E → id"]},
    {"title": "Sums", "why": "+ groups from the left.", "rules": ["E → E + id | id"]},
    {"title": "One comparison", "why": "< is weaker than +, so it stands above E. It cannot be repeated, because C never comes back.", "rules": ["C → E < E"]}], "tries": ["if id + id < id id = id", "if id < id < id id = id"]})

fig("write-declaration", "write", "Write the declaration yourself", {"ask": "A declaration is int, one or more items with commas between them, and a semicolon. An item is id or id [ num ]. Write L and I.", "clue": "I has two rules. L is a list of I, and it comes back on one side only.", "lines": ["D → int L ;", "L → ?", "I → ?"], "answer": {"L": "L , I | I", "I": "id | id [ num ]"}, "also": ["one tree"]})

fig("brackets", "brackets", "Does this bracket change anything?", {"tables": [T("School", "* / left", "+ - left"), T("- from the right", "* left", "- right")], "tries": ["( a * b ) - ( c - d )", "( a - b ) - c", "a * ( b + ( c * d ) )"]}, "Try your own expression and your own table.")
fig("ex-inside-weaker", "brackets", "Pair by pair", {"tables": [T("Table", "* left", "+ left")], "tries": ["( a + b ) * ( c * d )"]})
fig("ex-same-side", "brackets", "The same operator on both sides", {"tables": [T("From the left", "- left"), T("From the right", "- right")], "tries": ["( a - b ) - ( c - d )"]})
fig("ex-around-all", "brackets", "Brackets around everything", {"tables": [T("Table", "* left", "+ left")], "tries": ["( ( a * b ) + c )"]})
fig("ex-need-only", "both", "A grammar that refuses needless brackets", {"left": G("Any", "E → E + T | T", "T → T * F | F", "F → ( E ) | id"), "right": G("Needed", "E → E + T | T * F | id", "T → T * F | ( E + T ) | id", "F → ( E + T ) | ( T * F ) | id"), "tries": ["( id + id ) * id", "id + ( id * id )", "( id )"]})


def write():
    os.makedirs(DIR, exist_ok=True)
    for f in os.listdir(DIR):
        if f.startswith("cd-03-") and f[6:-5] not in FIGS:
            os.remove(os.path.join(DIR, f))
    for name, spec in FIGS.items():
        with open(os.path.join(DIR, f"cd-03-{name}.json"), "w", encoding="utf-8") as f:
            f.write(json.dumps(spec, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    write()
    print(f"{len(FIGS)} figures")
