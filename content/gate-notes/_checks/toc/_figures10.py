"""Writes the figure files of chapter 10: python3 content/gate-notes/_checks/toc/_figures10.py

The decidability tables come from _decidability.py, so a figure can never disagree with it.
ch10_lessons.py fails when a file on disk is not what this script writes.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _decidability import FIGURE_COLUMNS, MORE_COLUMNS, WITH_REGEX, decidable, figure_rows, more_rows

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "toc", "machines")
YES, NO = 0, 1
yes = lambda v: [YES if v else NO]

FIGURES = {
    # 1. Countable and uncountable
    "diagonal": {"title": "The list of languages that misses one", "hint": "Step back to the start to see the list of strings first.", "scene": "diagonal"},
    "pairs": {"title": "All pairs of numbers in one list", "hint": "Choose a pair and see when it gets its number.", "scene": "pairs", "a": 2, "b": 1},
    "list-code": {"title": "From one number back to a list of strings", "hint": "x has code 2, y has code 3, z has code 4. Try the powers 36, 0, 8, or 5, 8, 0.", "scene": "code", "exps": [4, 108, 8]},
    "try-diagonal": {"title": "Try to put D in the list", "ask": "Set the four languages as you like. A tick means the string is in the language. Can you make one row equal to D?", "hint": "Watch the outlined cells: D is built from them.", "make": "diagonal"},
    # 2. The halting problem
    "halt": {"title": "A judge that cannot be right", "hint": "Change what H says about D. Both answers fail.", "scene": "halt", "says": "halts"},
    "turns": {"title": "Two recognisers in turns make a decider", "hint": "Change the truth about M, and the step at which its recogniser answers.", "scene": "turns", "truth": "halts", "need": 3},
    "features": {"title": "Which part of a language makes halting hard?", "hint": "Add a part to the language, or take one out.", "scene": "features", "on": ["if", "for", "call"]},
    "try-judge": {"title": "Be the judge H", "ask": "Three machines run on their own code. Say halts or loops for each, then press Check.", "make": "judge"},
    # 3. Reductions
    "reduce": {"title": "What a known fact gives you through A ≤ B", "hint": "Pick the fact you know. Four of the six tell you something.", "scene": "reduce", "fact": "A undecidable"},
    "assemble": {"title": "Building a machine whose language is the answer", "hint": "Change what M does on w and watch L(N) change.", "scene": "assemble", "m": "halts"},
    "enter-state": {"title": "Halting, dressed as “does M enter state q?”", "hint": "Compare a machine that stops with one that loops.", "scene": "enter", "run": "stops"},
    "blank": {"title": "Moving the input into the machine", "hint": "Choose another w: N gets one more state for each symbol.", "scene": "blank", "w": "10"},
    "try-order": {"title": "Build N yourself", "ask": "Put parts in order so that N accepts every x when M halts on w, and accepts nothing when M loops on w.", "make": "order"},
    # 4. Rice's theorem and the step limit
    "rice-sort": {"title": "Do machines with the same language stay together?", "hint": "Pick a property and watch the twins.", "scene": "sort", "property": "length"},
    "step-limit": {"title": "Why a step limit makes it decidable", "hint": "Change M, or the number of steps k.", "scene": "limit", "m": "one", "k": 2},
    "try-rice": {
        "title": "Sort six questions about M", "ask": "Press a cell to change its answer. “RE only” means undecidable, but a yes can be confirmed.", "make": "fill",
        "cols": ["It is"], "options": ["decidable", "RE only", "not RE"],
        "rows": [
            {"q": "M accepts the string 01", "cells": [1], "say": "Rice makes it undecidable. Run M on 01: if it accepts, you will see it."},
            {"q": "L(M) has at least 3 strings", "cells": [1], "say": "Rice makes it undecidable. Run M on all strings in turns and wait for three to be accepted."},
            {"q": "L(M) is finite", "cells": [2], "say": "Rice makes it undecidable. No run can show that no more strings will be accepted."},
            {"q": "M has an even number of states", "cells": [0], "say": "This is about the machine, not its language. Count the states."},
            {"q": "M halts on the empty tape within 50 steps", "cells": [0], "say": "Run M for 50 steps and look."},
            {"q": "M halts on the empty tape", "cells": [1], "say": "No step limit now. Run it and wait: a yes is seen, a no never is."},
        ],
    },
    # 5. The table
    "table": {"title": "Decidable or not, for the three classes GATE asks about", "hint": "Step through it to see the reason for each row.", "scene": "table", "cols": [c for _, c in FIGURE_COLUMNS], "rows": figure_rows()},
    "more": {"title": "Three machines between a PDA and a Turing machine", "hint": "An LBA may only use the cells of its input. A decider is a Turing machine that always halts.", "scene": "table", "cols": [c for _, c in MORE_COLUMNS], "rows": more_rows()},
    "try-table": {
        "title": "Fill it in from memory", "ask": "G is a context-free grammar, R a regular expression, M any Turing machine. Is there an algorithm that always answers?", "make": "fill",
        "cols": ["Decidable?"], "options": ["yes", "no"],
        "rows": [
            {"q": "Is w in L(G)?", "cells": yes(decidable("membership", "CFL")), "say": "Put G in Chomsky normal form and run CYK."},
            {"q": "Is L(G) finite?", "cells": yes(decidable("finiteness", "CFL")), "say": "Look for a cycle among the useful variables that adds letters."},
            {"q": "Is L(G₁) = L(G₂)?", "cells": yes(decidable("equality", "CFL")), "say": "If G₂ produces every string, this asks whether G₁ does too. That is undecidable."},
            {"q": "Is L(R₁) = L(R₂)?", "cells": yes(decidable("equality", "REG")), "say": "Turn both into DFAs, build the difference and test emptiness."},
            {"q": "Is L(G) ⊆ L(R)?", "cells": yes(WITH_REGEX["L(G) subset of L(R)"][0]), "say": "L(G) and the complement of L(R) meet in a CFL, and emptiness of a CFL is decidable."},
            {"q": "Is L(R) ⊆ L(G)?", "cells": yes(WITH_REGEX["L(R) subset of L(G)"][0]), "say": "R may be all strings. Then this asks whether G produces every string."},
            {"q": "Is L(M) = ∅?", "cells": yes(decidable("emptiness", "RE")), "say": "Emptiness is a property of the language, so Rice’s theorem applies."},
        ],
    },
    # 6. Post's dominoes
    "dominoes": {"title": "Lay tiles until both rows agree", "hint": "The second set can go on for ever.", "scene": "dominoes", "sets": [
        {"name": "Closes", "tiles": [["b", "bba"], ["aba", "a"], ["abb", "b"]], "seq": [0, 0, 2, 1]},
        {"name": "Never closes", "tiles": [["ab", "a"], ["bb", "b"], ["ba", "b"]], "seq": [0, 1, 2]},
    ]},
    "twin": {"title": "The same dominoes, as two grammars", "hint": "Change the order of the tiles.", "scene": "twin", "tiles": [["ab", "a"], ["b", "bb"], ["a", "ba"]], "orders": [
        {"name": "1, 2", "seq": [0, 1]}, {"name": "2, 1", "seq": [1, 0]}, {"name": "1, 2, 1, 3", "seq": [0, 1, 0, 2]},
    ]},
    "try-dominoes": {"title": "Find the match", "ask": "Press tiles to lay them. Both rows must spell the same string. Tiles can be used again.", "hint": "Only one tile can come first.", "make": "lay", "tiles": [["a", "aaa"], ["a", "bba"], ["abb", "b"]]},
}

# The folded examples: each shows its own case. Tables are worked out here, not typed.
B = "␣"
say = lambda title, text, result=None: {"title": title, "text": text, **({"result": result} if result else {})}
tm = lambda states, *moves: {"start": states[0], "states": states, "delta": {f"{q} {a}": [r, b, d] for q, a, r, b, d in moves}}
tick = lambda v: "+yes" if v else "-no"
anbn = lambda w: w == "0" * (len(w) // 2) + "1" * (len(w) // 2)
unary = [("all lengths", lambda n: True), ("even length", lambda n: n % 2 == 0), ("only a", lambda n: n == 1), ("a, aaa", lambda n: n in (1, 3))]
always = [("P₀ = 0", lambda n: 0), ("P₁ = n", lambda n: n), ("P₂ = n²", lambda n: n * n), ("P₃ = 2ⁿ", lambda n: 2**n)]
G_VERSUS_R = [("G₁: a, ab", ["a", "ab"], False), ("G₂: a, aa, …", ["a", "aa"], True), ("G₃: a", ["a"], False)]  # name, strings, infinite; R is a + ab
STOPS_AT = 3  # ex-stopwatch: M halts on w after 3 steps

EXAMPLES = {
    # 1.1
    "one-letter-languages": {"title": "The diagonal works with one letter", "scene": "flip", "words": ["", "a", "aa", "aaa"], "rows": [{"name": n, "cells": ["✓" if f(k) else "·" for k in range(4)]} for n, f in unary], "out": "D", "rule": "swap",
        "start": say("Suppose this is the start of a full list", "The columns are the strings over one letter, by length. A tick means that the string is in the language."),
        "end": say("D is missing from the list", "D differs from every language in the list at one string. One letter was enough.", "The languages over {a} are uncountable.")},
    "subsets-of-regular": {"title": "One subset of 0*1*, choice by choice", "scene": "choices", "places": ["", "0", "1", "00", "01"], "options": 2, "endless": True,
        "start": say("One subset is a row of yes or no", "For each string of 0*1* you may take it or leave it."),
        "end": say("The row never ends", "0*1* has infinitely many strings, so the choices never come to an end.", "All subsets of 0*1*: uncountable.")},
    "length-bound": {"title": "All languages with strings of length at most 1", "scene": "choices", "places": ["", "0", "1"], "options": 2, "endless": False,
        "start": say("Take n = 1", "Only three strings are allowed: ε, 0 and 1. A language takes or leaves each."),
        "end": say("Finitely many languages for this n", "The same holds for every n. U joins these finite sets one after another, so it can be listed.", "8 languages for n = 1.")},
    # 1.2
    "pair-number": {"title": "Walking to the pair (3, 2)", "scene": "pairs", "a": 3, "b": 2},
    "three-functions": {"title": "Functions from {1, 2, 3} to {0, 1}", "scene": "choices", "places": ["1", "2", "3"], "options": 2, "endless": False,
        "start": say("One function is three choices", "It sends 1, 2 and 3 each to 0 or to 1."), "end": say("The row ends", "With numbers in place of 0 and 1 each place has endlessly many ways, but there are still only three places.", "8 functions.")},
    "sequences": {"title": "One endless row of bits", "scene": "choices", "places": ["0", "1", "2", "3", "4"], "options": 2, "endless": True,
        "start": say("One sequence is a bit for each place", "Place 0, place 1, place 2, and so on for ever."), "end": say("Free choices without end", "In (i) and (ii) the choices stop: from some place on everything is fixed. In (iii) they never do.", "Only (iii) is uncountable.")},
    # 1.3
    "encode": {"title": "Read the answer back", "hint": "Unpack the number to check your answer.", "scene": "code", "exps": [16, 4, 0]},
    "broken-code": {"title": "Three powers, one of them broken", "scene": "code", "exps": [8, 6, 4]},
    "small-lists": {"title": "The smallest list of two strings", "hint": "2⁴·3⁴ = 1296, already over 1000.", "scene": "code", "exps": [4, 4, 0]},
    # 2
    "copycat": {"title": "A machine that obeys the judge", "hint": "Both answers fit.", "scene": "halt", "says": "loops", "mode": "copy"},
    "hello": {"title": "The same proof, for printing", "hint": "Both answers fail.", "scene": "halt", "says": "halts", "mode": "print"},
    "never-prints": {"title": "Two recognisers for one question", "scene": "turns", "truth": "loops", "need": 2, "event": ["prints 1", "never prints 1"]},
    "loop-in-8": {"title": "A repeated configuration", "hint": "A smaller machine than in the question, with the same proof.", "scene": "run", "machine": tm(["s", "t"], ("s", "1", "s", "1", "R"), ("s", B, "t", B, "L"), ("t", "1", "t", "1", "L"), ("t", B, "s", B, "R")), "input": "1", "from": -1, "cells": 3, "steps": 4, "watch": "configuration",
        "start": say("A machine that stays in 3 cells", "Write down the state and the place of the head after every step. The tape must be compared too."),
        "end": say("Seen before", "The same state, the same place and the same tape as at the start. So the next steps will be the same as well.", "It loops, and we can say so.")},
    "loop-variable": {"title": "The value of i, round by round", "scene": "sheet", "cols": ["Before the body", "After i = i − 1", "In the next round"], "rows": [{"name": f"Round {k}", "cells": ["1", "0", "*1"], "title": f"Round {k}", "text": "The body takes 1 away, and the loop adds 1. Nothing has moved."} for k in (1, 2, 3)],
        "start": say("for i = 1 to 10 { i = i − 1 }", "The loop ends when i passes 10. Follow i.")},
    "total-language": {"title": "A function that no program in the list computes", "scene": "flip", "words": ["0", "1", "2", "3"], "rows": [{"name": n, "cells": [str(f(k)) for k in range(4)]} for n, f in always], "out": "f", "rule": "next",
        "start": say("The programs of S in a list", "Each row is a program that always ends. The columns are its inputs, the entries its answers."),
        "end": say("f is not in the list", "f is easy to compute: find program number n, run it on n, add 1. Yet no program of S does it.", "S misses a function that always answers.")},
    # 3
    "chain": {"title": "One fact along two arrows", "scene": "chain", "names": ["A", "B", "C"], "known": 2, "fact": "RE"},
    "both-halts": {"title": "The first arrow, with both sides complemented", "scene": "chain", "names": ["loops on w", "P̅"], "known": 0, "fact": "not RE"},
    "regular-does-not": {"title": "The function does all the work", "scene": "sheet", "cols": ["f(w)", "w is 0ⁿ1ⁿ", "f(w) is in {1}"], "rows": [{"name": w, "cells": ["1" if anbn(w) else "0", tick(anbn(w)), tick(anbn(w))], "title": f"w = {w}", "text": "f reads the whole string and counts. The two answers agree."} for w in ("01", "010", "0011", "0111")],
        "start": say("Compare the two questions", "The left one is hard for a finite automaton. The right one is not."), "end": say("The two columns always agree", "So 0ⁿ1ⁿ ≤ {1}. The right side is regular and the left is not.", "Regular does not come back.")},
    "one-string": {"title": "An N that always accepts 1", "hint": "Change what M does on w.", "scene": "assemble", "m": "loops", "gate": {"first": "1", "halts": "every string", "loops": "{1}", "end": say("", "M halts: every string. M loops: only 1. “Empty?” gets no both times. “Exactly one string?” gets no, then yes.", "“Exactly one string?” is undecidable.")}},
    "from-empty": {"title": "One question turned into the other", "scene": "sheet", "cols": ["L(M₁)", "L(M₂)", "Equal?"], "rows": [{"name": f"L(M) = {n}", "cells": [n, "∅", tick(n == "∅")], "title": f"Say L(M) = {n}", "text": "M₁ is M itself, and M₂ rejects everything. " + ("The two languages are equal." if n == "∅" else "The two languages are different.")} for n in ("∅", "{0}", "Σ*")],
        "start": say("M₁ = M, and M₂ rejects everything", "We only write the two machines down. Nothing is run."), "end": say("Equal exactly when L(M) is empty", "A decider for equality would answer the emptiness question.", "Emptiness ≤ equality.")},
    "stopwatch": {"title": "The length of x is the time given to M", "scene": "sheet", "cols": ["M loops on w", f"M halts at step {STOPS_AT}"], "rows": [{"name": f"|x| = {n}", "cells": ["+N halts", "+N halts" if n < STOPS_AT else "-N loops"], "title": f"An input of length {n}", "text": f"N runs M on w for {n} step{'' if n == 1 else 's'}. " + ("In both cases M is still running." if n < STOPS_AT else "In the second case M has halted by now, so N loops.")} for n in (1, 2, 3, 4)],
        "start": say("N on x: run M on w for |x| steps", "If M has halted by then, N loops for ever. If not, N halts."), "end": say("Read the columns", "Left: N halts on every input. Right: N loops on every long input.", "N halts on every input exactly when M loops on w.")},
    "first-change": {"title": "No change, and then a repeat", "scene": "run", "machine": tm(["s", "t"], ("s", "1", "s", "1", "R"), ("s", "0", "t", "0", "L"), ("t", "1", "s", "1", "R")), "input": "10", "from": 0, "cells": 3, "steps": 3, "watch": "configuration",
        "start": say("Does this M ever change a symbol?", "Run it, and note the state and the place after every step."), "end": say("A repeat, and nothing has changed", "State and place came back, and the tape is still the input. So M goes round for ever.", "It never changes a symbol.")},
    "moves-left": {"title": "Only right moves, and then a repeat", "scene": "run", "machine": tm(["s", "a", "b"], ("s", "1", "s", "1", "R"), ("s", "0", "s", "0", "R"), ("s", B, "a", B, "R"), ("a", B, "b", B, "R"), ("b", B, "a", B, "R")), "input": "10", "from": 0, "cells": 6, "steps": 5, "watch": "state",
        "start": say("Does this M ever move left on 10?", "It has 3 states. Watch the state once the head is past the input."), "end": say("State a, on a blank, for the second time", "Only blanks lie ahead, and M reads the first of them in the same state again. It goes on like this for ever.", "It never moves left.")},
    "count-states": {"title": "N at work: write 011, go back, start M", "scene": "run", "machine": tm(["w₁", "w₂", "w₃", "back", "s"], ("w₁", B, "w₂", "0", "R"), ("w₂", B, "w₃", "1", "R"), ("w₃", B, "back", "1", "L"), ("back", "0", "back", "0", "L"), ("back", "1", "back", "1", "L"), ("back", B, "s", B, "R")), "input": "", "from": -1, "cells": 5, "steps": 6, "watch": "stop",
        "start": say("A blank tape, and N in its first state", "Three states write 011. One state goes back. Then comes s, the start state of M."), "end": say("Now N is M on 011", "The head is on the first symbol and the state is s. Four states were added.", "3 + 1 states, and those of M.")},
    "no-writing": {"title": "Only blanks to read", "scene": "run", "machine": tm(["a", "b", "c", "d", "e"], ("a", B, "b", B, "R"), ("b", B, "c", B, "R"), ("c", B, "d", B, "L"), ("d", B, "e", B, "R"), ("e", B, "c", B, "R")), "input": "", "from": 0, "cells": 5, "steps": 5, "watch": "state",
        "start": say("5 states, and no writing", "Every cell is blank and stays blank. Only the state can tell two moments apart."), "end": say("6 moments, 5 states", "State c came twice. From here the machine repeats itself.", "Still running after 5 steps: it never stops.")},
    # 4
    "exactly": {"title": "A yes that is lost again", "scene": "grow", "strings": ["01", "110"], "test": "exactly", "only": "01", "end": say("No answer was ever safe", "The yes was lost when one more string came. Before 01 came, the no was not safe either.", "Neither the set nor its complement is RE.")},
    "at-most": {"title": "At most 3 strings?", "scene": "grow", "strings": ["1", "00", "010", "11"], "test": "at most", "n": 3, "end": say("Now the no is final", "More strings can never bring the yes back. So the no can be seen, and the yes cannot.", "“At least 4” is RE. “At most 3” is not.")},
    "three-cells": {"title": "A machine that writes and stays inside", "scene": "run", "machine": None, "input": "", "from": 0, "cells": 3, "steps": 0, "watch": "configuration",
        "start": say("Three cells, all blank", "This M does write. So compare the whole configuration: state, place and tape."), "end": say("The same configuration again", "State, place and tape are as they were before. M will stay inside these cells for ever.", "Yes: it stays inside.")},
    "some-k": {"title": "Steps before the machine halts", "scene": "sheet", "cols": ["N₁", "N₂"], "rows": [{"name": w or "ε", "cells": ["+3", str(len(w) + 1)], "title": f"Input {w or 'ε'}", "text": f"N₁ ignores the input and always takes 3 steps. N₂ reads to the first blank: {len(w) + 1}."} for w in ("", "0", "00", "000")],
        "start": say("Two machines that halt on every input", "Is there one number of steps that is enough for all inputs?"), "end": say("One number for N₁, none for N₂", "N₁ has k = 3. For N₂ a longer input always needs more. Both halt on every input, and (b) tells them apart.", "(b) is yes for N₁ and no for N₂.")},
    # 5
    "longer-than": {"title": "Cutting a CFL with a regular language", "scene": "sheet", "cols": ["In L(G)", "Longer than 100", "In both"], "rows": [{"name": f"length {n}", "cells": [tick(n % 2 == 0), tick(n > 100), "*yes" if n % 2 == 0 and n > 100 else "no"], "title": f"Strings of length {n}", "text": "Here L(G) is aⁿbⁿ, so it has one string of each even length."} for n in (99, 100, 101, 102)],
        "start": say("Say L(G) = aⁿbⁿ", "The cut keeps the strings that are in both languages."), "end": say("The cut is a CFL, and it is not empty", "A PDA can follow G on its stack and count to 101 in its states. Then test emptiness.", "Decidable for every G.")},
    "hidden-rows": {"title": "Translate, then look it up", "scene": "sheet", "cols": ["It asks", "Decidable?"], "rows": [
        {"name": "(a) Is the complement empty?", "cells": ["Is it Σ*?", tick(decidable("universality", "CFL"))], "title": "Nothing outside means everything inside", "text": "The complement is empty exactly when G generates every string."},
        {"name": "(b) Is L ∪ Lᴿ empty?", "cells": ["Is it ∅?", tick(decidable("emptiness", "CFL"))], "title": "A union is empty when both parts are", "text": "Reversing changes the strings, not their number. So both parts are empty together."},
        {"name": "(c) Is a string missing?", "cells": ["Is it not Σ*?", tick(decidable("universality", "CFL"))], "title": "The opposite of (a)", "text": "Swapping yes and no does not make a problem easier to decide."}],
        "start": say("Three questions about L = L(G)", "None of them uses the words of the table.")},
    "lba-count": {"title": "An LBA that goes round", "scene": "run", "machine": tm(["p", "q", "r"], ("p", "0", "p", "0", "R"), ("p", "1", "q", "1", "R"), ("q", "1", "p", "1", "L"), ("q", "0", "r", "0", "R")), "input": "0110", "from": 0, "cells": 4, "steps": 3, "watch": "configuration",
        "start": say("3 states, 4 cells, input 0110", "The machine may use only the cells of its input."), "end": say("Seen before, after 3 steps", "This one repeats early. Whatever the LBA does, 192 steps are enough to find a repeat.", "It loops, so 0110 is not accepted.")},
    "finite-regex": {"title": "Three grammars against R = a + ab", "scene": "sheet", "cols": ["L(G) finite?", "Equal?"], "rows": [{"name": n, "cells": [tick(not inf), tick(not inf and set(ws) == {"a", "ab"})], "title": n, "text": "Infinite, and L(R) is not. So they differ, and no list is needed." if inf else "Finite. List its strings and compare them with a and ab."} for n, ws, inf in G_VERSUS_R],
        "start": say("L(R) has two strings", "First ask if L(G) is finite: decidable for a CFG."), "end": say("Every case ends", "Either the first test says no, or two finite lists are compared.", "Decidable when L(R) is finite.")},
    # 6
    "longer-match": {"title": "Five tiles to close", "scene": "dominoes", "sets": [{"name": "Tiles", "tiles": [["a", "ab"], ["b", "ca"], ["ca", "a"], ["abc", "c"]], "seq": [0, 1, 2, 0, 3]}]},
    "never-ends": {"title": "Stuck after one tile", "scene": "dominoes", "sets": [{"name": "Tiles", "tiles": [["a", "ab"], ["ab", "b"]], "seq": [0], "why": "The next top must begin with b, and both tops begin with a. No tile fits."}]},
    "write-string": {"title": "One match, one common string", "scene": "twin", "tiles": [["ba", "b"], ["a", "aa"]], "orders": [{"name": "1, 2", "seq": [0, 1]}]},
    "finite-common": {"title": "A match laid twice", "scene": "twin", "tiles": [["b", "ba"], ["ab", "b"]], "orders": [{"name": "1, 2", "seq": [0, 1]}, {"name": "1, 2, 1, 2", "seq": [0, 1, 0, 1]}]},
}
# A machine with two states that writes and still comes back: the first one in the search order.
from _lib10 import tiny_machines  # noqa: E402


def writer_that_stays():
    """Two states, blank and 1, on 3 blank cells: writes at least twice and repeats after exactly 6 steps."""
    for m in tiny_machines(["a", "b"], ["_", "1"]):
        t = m.trace("", 6)
        conf = [(q, h, tuple(sorted(p for p, c in tape.items() if c == "1"))) for q, tape, h in t]
        if len(t) == 7 and len(set(conf)) == 6 and conf[-1] in conf[:-1] and all(0 <= h <= 2 for _, _, h in t) and len({c[2] for c in conf}) >= 4:
            return m
    raise AssertionError("no such machine")


_m = writer_that_stays()
_b = lambda c: B if c == "_" else c
EXAMPLES["three-cells"].update(steps=6, machine={"start": "a", "states": ["a", "b"], "delta": {f"{q} {_b(a)}": [r, _b(b), d] for (q, a), (r, b, d) in _m.delta.items()}})
FIGURES.update({f"ex-{k}": v for k, v in EXAMPLES.items()})


def text(name):
    return json.dumps({"kind": "decide", **FIGURES[name]}, ensure_ascii=False, indent=2) + "\n"


def stale():
    """Names of the files on disk that this script would write differently."""
    out = []
    for name in FIGURES:
        path = os.path.join(OUT, f"toc-10-{name}.json")
        if not os.path.exists(path) or open(path, encoding="utf-8").read() != text(name):
            out.append(name)
    known = {f"toc-10-{n}.json" for n in FIGURES}
    return out + [f for f in os.listdir(OUT) if f.startswith("toc-10-") and f not in known]


if __name__ == "__main__":
    for name in FIGURES:
        with open(os.path.join(OUT, f"toc-10-{name}.json"), "w", encoding="utf-8") as f:
            f.write(text(name))
    print(f"{len(FIGURES)} figure files written")
