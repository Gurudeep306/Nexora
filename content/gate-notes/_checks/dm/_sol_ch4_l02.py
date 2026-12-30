"""The solutions of the PYQs of dm/04-posets-lattices/02-lattices: those of the bank, opened with the concept that is tested,
and with the pitfalls that were missing. Every key is re-derived in l4_02_lattices.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1992-b-14-b": revise("cse-1992-b-14-b", "lcm and gcd are the join and the meet of the divisors"),
    "cse-1994-a-2-9": revise("cse-1994-a-2-9", "a finite lattice has a least and a greatest element"),
    "cse-1997-a-18": revise("cse-1997-a-18", "a complement needs join 1 and meet 0"),
    "cse-1999-a-28": revise("cse-1999-a-28", "the definitions of poset and lattice", pitfalls=[
        "Choosing (B) as well. A Boolean algebra must also be distributive and complemented, and nothing here says so.",
        "Choosing only (C). A lattice is always a poset too, so (A) is true as well."]),
    "cse-2002-b-52-b": revise("cse-2002-b-52-b", "the Hasse diagram of a power set", pitfalls=[
        "Drawing a line from $\\emptyset$ to $\\{a, b\\}$. It is a short cut through $\\{a\\}$.",
        "Joining $\\{a\\}$ and $\\{b\\}$. Neither is contained in the other."]),
    "cse-2004-cs-73": revise("cse-2004-cs-73", "the meet is the greatest lower bound inside the set, not the intersection"),
    "cse-2005-cs-9": revise("cse-2005-cs-9", "the diamond is a lattice that is not distributive"),
    "it-2008-it-28": revise("it-2008-it-28", "look for two nearest bounds that cannot be compared"),
    "cse-2015-1-cs-34": revise("cse-2015-1-cs-34", "how often the distributive law fails in the diamond"),
    "cse-2017-2-cs-21": revise("cse-2017-2-cs-21", "only pairs that cannot be compared need a test"),
    "cse-2025-2-cs-32": revise("cse-2025-2-cs-32", "an order that compares functions place by place"),
}
