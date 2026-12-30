"""The solutions of the PYQs of dm/03-sets-relations-functions/05-countability-proofs: those of the bank, opened with the
concept that is tested, and with the pitfalls that were missing. Every key is re-derived in l3_05_countability.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1991-b-15-a": revise("cse-1991-b-15-a", "gcd and lcm, prime by prime"),
    "cse-1993-ii-a-8-3": revise("cse-1993-ii-a-8-3", "an infinite set in finitely many pieces", pitfalls=[
        "Choosing A or B from one example. $\\mathbb{N}$ = evens and odds has no finite piece at all.", "Using the result for infinitely many pieces: $\\mathbb{N}$ is a union of sets with one element each."]),
    "cse-1994-a-3-9": revise("cse-1994-a-3-9", "a subset of a countable set"),
    "cse-1995-b-71": revise("cse-1995-b-71", "induction with a base case that is not 1"),
    "cse-1998-b-62-a": revise("cse-1998-b-62-a", "induction on a drawing: count what is new"),
    "cse-2001-a-27": revise("cse-2001-a-27", "‘there is’ needs one example"),
    "cse-2001-b-51-b": revise("cse-2001-b-51-b", "induction with two variables: keep one fixed"),
    "cse-2018-cs-27": revise("cse-2018-cs-27", "countable or not: how many free choices has one element?"),
}
