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
