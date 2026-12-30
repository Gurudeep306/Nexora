"""The solutions of the PYQs of dm/03-sets-relations-functions/03-equivalence-relations: those of the bank, opened with the
concept that is tested, and with the pitfalls that were missing. Every key is re-derived in l3_03_equivalence.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1992-b-15-b": revise("cse-1992-b-15-b", "congruence modulo $n$ and its classes", pitfalls=[
        "Proving only reflexive and symmetric. Transitivity needs its own line: add the two multiples of $n$.", "Listing the classes as $\\{0\\}, \\{1\\}, \\dots$. Each class is infinite, in both directions."]),
    "cse-1996-b-56": revise("cse-1996-b-56", "‘same value’ and the size of its classes", pitfalls=[
        "Answering 27 classes: that is the number of functions.", "Forgetting to check that classes times size gives all functions: $3 \\cdot 9 = 27$."]),
    "cse-1997-a-43": revise("cse-1997-a-43", "equivalence relations are partitions: the Bell number"),
    "cse-1997-b-58-a": revise("cse-1997-b-58-a", "a proof from the three definitions"),
    "cse-1998-a-6": revise("cse-1998-a-6", "the largest equivalence relation"),
    "cse-1998-a-7": revise("cse-1998-a-7", "intersection and union of equivalence relations"),
    "cse-1998-b-63-a": revise("cse-1998-b-63-a", "from a partition to its relation", pitfalls=[
        "Leaving out the loops, above all $(d,d)$ for the block with one element.", "Listing each pair in one direction only. A block of 3 has $3^2 = 9$ pairs, not 3."]),
    "cse-1998-b-63-b": revise("cse-1998-b-63-b", "the digraph of an equivalence relation", pitfalls=[
        "Forgetting the loop at $d$, because nothing else happens there.", "Drawing lines without arrows, or one arrow for two pairs."]),
    "cse-2000-a-2-5": revise("cse-2000-a-2-5", "a hidden value: the parity", pitfalls=[
        "Stopping at ‘it is an equivalence relation’. The options differ in the number of classes.", "Counting the numbers instead of the classes. All even numbers are one class."]),
    "cse-2001-a-2": revise("cse-2001-a-2", "same value against near each other"),
    "cse-2005-cs-42": revise("cse-2005-cs-42", "intersection and union of equivalence relations", pitfalls=[
        "Testing the union with two relations of which one contains the other: then it works by luck.", "Forgetting that ‘any two’ in the question means that one counterexample is enough."]),
    "cse-2007-cs-2": revise("cse-2007-cs-2", "the largest and the smallest equivalence relation"),
    "cse-2021-1-cs-43": revise("cse-2021-1-cs-43", "a new property, put together with the known ones"),
    "cse-2023-cs-39": revise("cse-2023-cs-39", "functions on classes: well-defined, one-to-one, onto"),
    "cse-2026-2-cs-16": revise("cse-2026-2-cs-16", "a hidden value: the square-free part"),
}
