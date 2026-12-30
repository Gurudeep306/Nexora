"""The solutions of the PYQs of dm/08-graph-theory/07-colouring: those of the bank, opened with the concept that is tested, and
with the pitfalls that were missing. Every key is re-derived in l8_07_colouring.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-2002-a-4": revise("cse-2002-a-4", "even and odd cycles", pitfalls=[
        "Choosing 2 or 3: each is right for only half of the values of $n$.", "Not seeing that $n - 2\\lfloor n/2 \\rfloor$ is the rest of $n$ divided by 2: 0 or 1."]),
    "cse-2004-cs-77": revise("cse-2004-cs-77", "squeeze from below and above"),
    "it-2006-cs-25": revise("it-2006-cs-25", "colours and diameter of the cube"),
    "cse-2008-cs-23": revise("cse-2008-cs-23", "four colours give a large independent set"),
    "it-2008-it-3": revise("it-2008-it-3", "an odd cycle forces three colours", pitfalls=[
        "Colouring the grid like a chessboard and overlooking the curved edge.", "Looking for a triangle only. A cycle of length 5 forces three colours as well."]),
    "cse-2009-cs-2": revise("cse-2009-cs-2", "no odd cycle means two colours", pitfalls=[
        "Reading ‘no odd cycle’ as ‘no cycle’. The answer is the same, but the reason is wrong.", "Forgetting $n \\ge 2$ and connected: they guarantee an edge, so one colour is not enough."]),
    "cse-2016-2-cs-3": revise("cse-2016-2-cs-3", "the four colour theorem"),
    "cse-2018-cs-18": revise("cse-2018-cs-18", "squeeze from below and above"),
    "cse-2020-cs-52": revise("cse-2020-cs-52", "colouring edges: Δ or Δ + 1"),
    "cse-2022-cs-40": revise("cse-2022-cs-40", "facts about the Petersen graph"),
    "cse-2023-cs-45": revise("cse-2023-cs-45", "what greedy can and cannot do"),
    "cse-2024-1-cs-41": revise("cse-2024-1-cs-41", "bounds for the chromatic number"),
    "cse-2024-2-cs-50": revise("cse-2024-2-cs-50", "no odd cycle means two colours"),
    "cse-2026-1-cs-45": revise("cse-2026-1-cs-45", "testing for two colours"),
}
