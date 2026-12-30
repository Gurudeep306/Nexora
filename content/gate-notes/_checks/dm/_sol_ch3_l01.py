"""The solutions of the PYQs of dm/03-sets-relations-functions/01-sets: those of the bank, opened with the concept that
is tested, and with the pitfalls that were missing. Every key is re-derived in l3_01_sets.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1993-ii-a-8-4": revise("cse-1993-ii-a-8-4", "size of a product and of a power set", pitfalls=[
        "Reading $2^{n^2}$ as $(2^n)^2 = 2^{2n}$: the exponent is $n \\cdot n$, not $2n$.", "Counting the subsets of $A$ and squaring, which counts pairs of subsets."]),
    "cse-1995-a-20": revise("cse-1995-a-20", "elements of a set of sets, and $|P(S)| = 2^{|S|}$"),
    "cse-1996-a-1": revise("cse-1996-a-1", "a union split into its regions", pitfalls=[
        "Taking $(A-B)\\cup(B-A)$ alone: that is $A \\mathbin{\\Delta} B$, and the middle region is missing.", "Choosing $A^c \\cup B^c$, which also holds what lies outside both sets."]),
    "cse-2000-a-2-6": revise("cse-2000-a-2-6", "membership and inclusion in power sets"),
    "cse-2001-b-51-a": revise("cse-2001-b-51-a", "$X \\in P(A)$ means $X \\subseteq A$"),
    "cse-2005-cs-8": revise("cse-2005-cs-8", "difference as an intersection with a complement"),
    "cse-2006-cs-22": revise("cse-2006-cs-22", "difference as an intersection with a complement", pitfalls=[
        "Dropping a bracket: $E - (E \\cap G)$ is $E - G$, not $E \\cap G$.", "Testing one choice of sets, finding them equal, and calling that a proof. All 8 regions have to agree."]),
    "cse-2006-cs-50": revise("cse-2006-cs-50", "sets as rows of bits: XOR is the symmetric difference", pitfalls=[
        "Reading `^` as XOR, as in C. Here it stands for AND.", "Choosing $(X-Y) \\cap (Y-X)$: the two parts are joined by OR, and their intersection is always empty."]),
    "it-2006-cs-23": revise("it-2006-cs-23", "which laws hold for the symmetric difference"),
    "cse-2008-cs-2": revise("cse-2008-cs-2", "the laws of sets: distribute, then complement", pitfalls=[
        "Stopping at $(Q \\cap R) \\cup Q^c \\cup R^c$ without seeing that $Q^c \\cup R^c = (Q \\cap R)^c$.", "Forgetting that $P \\cup P^c = U$ makes $P$ disappear."]),
    "cse-2015-1-cs-16": revise("cse-2015-1-cs-16", "element or subset of a power set"),
    "cse-2015-2-cs-18": revise("cse-2015-2-cs-18", "$|P(A)| = 2^{|A|}$"),
    "cse-2015-3-cs-23": revise("cse-2015-3-cs-23", "set identities with quantifiers"),
    "cse-2021-2-cs-50": revise("cse-2021-2-cs-50", "each element chooses its region: $3^n$ pairs"),
}
