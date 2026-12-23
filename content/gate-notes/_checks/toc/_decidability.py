"""The decidability table: the one source for every lesson, figure and check that shows it.

CELLS[question][given] = (answer, reason). answer: "D" decidable, "RE" undecidable but RE,
"coRE" undecidable and the "no" side is RE, "N" neither side is RE.
Given: REG (DFA, NFA, regular expression or regular grammar), DCFL (a deterministic PDA), CFL (a CFG
or PDA), CSL (an LBA or context-sensitive grammar), REC (a machine promised to halt on every input),
RE (any Turing machine or unrestricted grammar).
Reasons name an algorithm for D and a reduction for the rest. Sources: Sipser chapters 4 and 5;
Hopcroft, Motwani and Ullman chapters 4, 7, 9; Senizergues (1997) for equality of DPDAs; Stearns
(1967) for regularity of a DPDA's language.
"""
GIVEN = ("REG", "DCFL", "CFL", "CSL", "REC", "RE")

D, RE, CO, N = "D", "RE", "coRE", "N"
CELLS = {
    "membership": {
        "REG": (D, "run the DFA on w"),
        "DCFL": (D, "run the DPDA on w"),
        "CFL": (D, "CYK on a CNF grammar"),
        "CSL": (D, "an LBA has finitely many configurations on w; stop when one repeats"),
        "REC": (D, "run the machine: it always halts"),
        "RE": (RE, "this is the acceptance problem; it reduces from halting. Run M and wait for yes"),
    },
    "emptiness": {
        "REG": (D, "can an accepting state be reached?"),
        "DCFL": (D, "as for a CFG"),
        "CFL": (D, "mark the variables that can produce a string of terminals; look at S"),
        "CSL": (CO, "an LBA can check a list of steps of any Turing machine, so its language is empty exactly when that machine does not accept"),
        "REC": (CO, "a decider for: M halts on w within |x| steps"),
        "RE": (CO, "Rice; a no is seen by running M on all strings in turns"),
    },
    "finiteness": {
        "REG": (D, "is there a loop on a road from the start to an accepting state?"),
        "DCFL": (D, "as for a CFG"),
        "CFL": (D, "is there a cycle among the useful variables that adds letters?"),
        "CSL": (N, "an LBA can check the accepting runs of any Turing machine; there are finitely many exactly when that machine accepts finitely many strings"),
        "REC": (N, "contains the LBA case"),
        "RE": (N, "Rice; and no finite set of accepted strings proves either side"),
    },
    "universality": {
        "REG": (D, "swap the accepting states, then test emptiness"),
        "DCFL": (D, "the complement is a DCFL again; test emptiness"),
        "CFL": (CO, "a PDA can accept every string that is not a halting run of M; it accepts all strings exactly when M does not halt"),
        "CSL": (CO, "contains the CFG case"),
        "REC": (CO, "complement of emptiness for deciders"),
        "RE": (N, "Rice; M must be seen to accept infinitely many strings"),
    },
    "equality": {
        "REG": (D, "build the DFA of the difference and test emptiness"),
        "DCFL": (D, "Senizergues, 1997"),
        "CFL": (CO, "take the second grammar to be one for all strings: this is universality"),
        "CSL": (CO, "contains the CFG case; a difference is seen by testing strings in turn"),
        "REC": (CO, "a difference is seen by testing strings in turn"),
        "RE": (N, "take the second machine to accept nothing, or everything"),
    },
    "disjoint": {
        "REG": (D, "build the product and test emptiness"),
        "DCFL": (CO, "from Post's correspondence problem: both grammars of the reduction are deterministic"),
        "CFL": (CO, "from Post's correspondence problem"),
        "CSL": (CO, "contains the CFG case"),
        "REC": (CO, "contains the CFG case; a common string is seen by testing strings in turn"),
        "RE": (CO, "take the second machine to accept everything: this is emptiness"),
    },
    "regular": {
        "REG": (D, "the answer is always yes"),
        "DCFL": (D, "Stearns, 1967"),
        "CFL": (N, "a CFG can produce every string that is not an accepting run of M; that language is regular exactly when M accepts finitely many strings"),
        "CSL": (N, "contains the CFG case"),
        "REC": (N, "contains the CFG case"),
        "RE": (N, "Rice: being regular is a property of the language, true for some and false for others"),
    },
}
# Questions about grammars alone.
AMBIGUITY = {"CFL": (RE, "from Post's correspondence problem; two parse trees of one string prove yes")}
# One grammar against one regular expression R.
WITH_REGEX = {
    "L(G) = L(R)": (False, "R may be all strings: this is universality"),
    "L(R) subset of L(G)": (False, "R may be all strings: this is universality"),
    "L(G) subset of L(R)": (True, "L(G) and the complement of L(R) meet in a CFL; test emptiness"),
    "L(G) and L(R) disjoint": (True, "a CFL and a regular language meet in a CFL; test emptiness"),
}

# The figure: three columns, and one sentence of reasons for each row.
FIGURE_COLUMNS = [("REG", "DFA, NFA, regex"), ("CFL", "CFG, PDA"), ("RE", "Any TM")]
FIGURE_ROWS = [
    ("membership", "Is w in L?", "Run the DFA. For a grammar, use CYK. A Turing machine may loop on w, so waiting for its answer may never end."),
    ("emptiness", "Is L empty?", "DFA: can an accepting state be reached? CFG: can S produce any string of terminals? For Turing machines, Rice makes it undecidable."),
    ("finiteness", "Is L finite?", "DFA: look for a loop on a road to an accepting state. CFG: look for a cycle of useful variables that adds letters. For Turing machines, Rice again."),
    ("universality", "Is L = Σ*?", "DFA: swap the accepting states and test emptiness. CFLs are not closed under complement, so that road is closed, and there is no other."),
    ("equality", "Is L₁ = L₂?", "DFA: build the difference and test emptiness. For CFGs, let the second grammar produce every string. Then this is the row above, so it is just as hard."),
    ("disjoint", "Is L₁ ∩ L₂ = ∅?", "DFA: build the product and test emptiness. The intersection of two CFLs need not be a CFL, and Post’s dominoes make this question undecidable."),
    ("regular", "Is L regular?", "For a DFA the answer is always yes. For a CFG it is undecidable. For a Turing machine it is a property of the language, so Rice makes it undecidable."),
]

# The second figure: the machines between a PDA and a Turing machine.
MORE_COLUMNS = [("DCFL", "DPDA"), ("CSL", "LBA"), ("REC", "Decider")]
MORE_ROWS = [
    ("membership", "Is w in L?", "Run it. The first and the last always stop. An LBA has finitely many configurations on w, so if one repeats, it loops."),
    ("emptiness", "Is L empty?", "Deterministic PDA: as for a CFG. An LBA or a decider can check a written run of any Turing machine, so “is anything accepted?” is that machine’s halting."),
    ("finiteness", "Is L finite?", "Deterministic PDA: as for a CFG. The other two are undecidable: L can be all inputs that are too short for M to have halted."),
    ("universality", "Is L = Σ*?", "Deterministic PDAs are closed under complement. So swap, then test emptiness. The other two are closed as well, but their emptiness is undecidable."),
    ("equality", "Is L₁ = L₂?", "For deterministic PDAs it is decidable, a famous result of 1997. For the other two, let the second machine accept nothing. Then it is emptiness."),
    ("disjoint", "Is L₁ ∩ L₂ = ∅?", "This one fails for deterministic PDAs too. Each of the two checks one half of a written run, and a common string is a whole run."),
    ("regular", "Is L regular?", "Decidable for a deterministic PDA. For the other two it is undecidable, as it already was for a CFG."),
]


def decidable(q, given):
    return CELLS[q][given][0] == D


def _rows(rows, columns):
    return [{"q": label, "cells": [decidable(q, g) for g, _ in columns], "say": say} for q, label, say in rows]


def figure_rows():
    return _rows(FIGURE_ROWS, FIGURE_COLUMNS)


def more_rows():
    return _rows(MORE_ROWS, MORE_COLUMNS)
