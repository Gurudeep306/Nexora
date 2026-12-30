"""The solutions of the PYQs of dm/08-graph-theory/08-matching-covers: those of the bank, opened with the concept that is tested,
and with the pitfalls that were missing. Every key is re-derived in l8_08_matching.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-2003-cs-36": revise("cse-2003-cs-36", "count perfect matchings by asking one vertex", pitfalls=[
        "Counting ordered pairs of partners: $\\binom62\\binom42\\binom22 = 90$ counts every matching $3! = 6$ times.", "Mixing up with Hamiltonian cycles of $K_6$, of which there are 60."]),
    "cse-2004-cs-76": revise("cse-2004-cs-76", "independent entries and covering lines"),
    "cse-2005-cs-11": revise("cse-2005-cs-11", "independent set and vertex cover add up to n"),
    "it-2008-it-4": revise("it-2008-it-4", "the smallest maximal independent set"),
    "cse-2026-1-cs-37": revise("cse-2026-1-cs-37", "a vertex with more neighbours than the cover has vertices"),
    "cse-2026-1-cs-47": revise("cse-2026-1-cs-47", "ask the last vertex of the path"),
}
