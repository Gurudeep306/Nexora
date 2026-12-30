"""The solutions of the PYQs of dm/08-graph-theory/02-isomorphism-complements: those of the bank, opened with the concept that is
tested, and with the pitfalls that were missing. Every key is re-derived in l8_02_isomorphism.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1994-a-6": revise("cse-1994-a-6", "shapes on few vertices"),
    "cse-2012-cs-26": revise("cse-2012-cs-26", "an invariant that differs"),
    "cse-2013-cs-26": revise("cse-2013-cs-26", "line graphs of small cases"),
    "cse-2014-2-cs-51": revise("cse-2014-2-cs-51", "both sides have the same number of edges", pitfalls=[
        "Stopping at $n(n-1) = 4n$ and dividing by $n - 1$. Divide by $n$: $n - 1 = 4$.", "Giving 4, because $n \\equiv 0$ is allowed as well. The complement of $C_4$ has 2 edges, not 4."]),
    "cse-2015-2-cs-28": revise("cse-2015-2-cs-28", "the number of pairs must be even"),
}
