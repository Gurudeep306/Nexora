"""The solutions of the PYQs of dm/05-algebraic-structures/02-groups: those of the bank, opened with the concept that is tested, and
with the pitfalls that were missing. Every key is re-derived in l5_02_groups.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1992-b-14-a": revise("cse-1992-b-14-a", "pair every element with its inverse"),
    "cse-1994-a-10": revise("cse-1994-a-10", "squares of products and abelian groups", pitfalls=[
        "Choosing A: it is true in some abelian groups, such as the Klein four-group, but not in $\\mathbb{Z}_3$.", "Choosing D: the integers under $+$ are abelian and infinite."]),
    "cse-1995-a-42": revise("cse-1995-a-42", "non-singular matrices form a group that is not abelian", pitfalls=[
        "Forgetting that ‘non-singular’ is exactly the condition for an inverse.", "Testing commutativity with diagonal matrices only. Those do commute; most others do not."]),
    "cse-1996-a-29": revise("cse-1996-a-29", "strings form a monoid, not a group", pitfalls=[
        "Taking the reversed string for an inverse. It makes the string longer, not empty.", "Doubting B because of 0. The set starts at 1, and for a prime no product reaches 0."]),
    "cse-1996-a-4": revise("cse-1996-a-4", "zero has no inverse under multiplication", pitfalls=[
        "Overlooking the words ‘excluding zero’ in D and their absence in C.", "Rejecting A because fractions look complicated: under $+$ the inverse of $q$ is simply $-q$."]),
    "cse-2000-b-4-a": revise("cse-2000-b-4-a", "zero has no inverse under multiplication"),
    "cse-2000-b-4-b": revise("cse-2000-b-4-b", "elements that are their own inverse"),
    "cse-2002-a-6": revise("cse-2002-a-6", "which sets of matrices and numbers are groups", pitfalls=[
        "Choosing D: the set of all matrices contains singular ones, which have no inverse.", "Accepting A: the product of two negative numbers is positive, so the set is not closed."]),
    "cse-2004-cs-72": revise("cse-2004-cs-72", "a group table fills itself", pitfalls=[
        "Taking a row that is a shuffle, but repeats an element in a column, such as option B with $b$ below $b$.", "Guessing the Klein four-group. The table says $a \\cdot a = b$, not $e$."]),
    "cse-2005-cs-13": revise("cse-2005-cs-13", "inverses modulo n"),
    "cse-2005-cs-46": revise("cse-2005-cs-46", "triangular matrices with a diagonal without zeros form a group", pitfalls=[
        "Fearing that the inverse has entries below the diagonal. The inverse of an upper triangular matrix is upper triangular.", "Forgetting what $abc \\ne 0$ is for: the determinant is $abc$."]),
    "cse-2006-cs-3": revise("cse-2006-cs-3", "closed and inverse are separate questions"),
    "cse-2009-cs-1": revise("cse-2009-cs-1", "the four conditions of a group"),
    "cse-2010-cs-4": revise("cse-2010-cs-4", "the cube roots of 1 under multiplication", pitfalls=[
        "Choosing a ring or a field: those need two operations, and only one is given.", "Checking $\\omega \\cdot \\omega^2 = \\omega^3$ and stopping there. $\\omega^3 = 1$ is in the set."]),
    "cse-2022-cs-17": revise("cse-2022-cs-17", "three conditions that force a group to be abelian", pitfalls=[
        "Marking D: a rule for all pairs of $G$ holds for all pairs of a subgroup.", "Leaving out C. A group with two elements $1, a$ has only products with 1, and $a \\cdot a$."]),
    "cse-2023-cs-41": revise("cse-2023-cs-41", "the symmetric difference is addition modulo 2"),
    "cse-2024-2-cs-53": revise("cse-2024-2-cs-53", "own inverses, place by place"),
}
