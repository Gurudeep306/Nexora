"""The solutions of the PYQs of dm/05-algebraic-structures/03-subgroups-lagrange: those of the bank, opened with the concept that is
tested, and with the pitfalls that were missing. Every key is re-derived in l5_03_subgroups.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1995-b-69-a": revise("cse-1995-b-69-a", "the common part of two subgroups"),
    "cse-1995-b-69-b": revise("cse-1995-b-69-b", "the union of two subgroups is not closed"),
    "cse-1999-b-52-a": revise("cse-1999-b-52-a", "cosets have equal size", pitfalls=[
        "Showing only that $h \\mapsto ah$ is one-to-one. Say as well that it reaches all of $aH$; that is the definition of $aH$.", "Using Lagrange's theorem here. It is what the three parts together will prove."]),
    "cse-1999-b-52-b": revise("cse-1999-b-52-b", "cosets are equal or disjoint", pitfalls=[
        "Stopping at $aH \\subseteq bH$. You need the other direction, or the equal sizes from part (a).", "Swapping $a$ and $h$: the group need not be abelian, so $ah = ha$ is not allowed."]),
    "cse-1999-b-52-c": revise("cse-1999-b-52-c", "Lagrange's theorem from equal, disjoint cosets", pitfalls=[
        "Forgetting to say that the cosets cover $G$. Each $a$ lies in $aH$, because $e \\in H$.", "Reading the result backwards: a divisor of $|G|$ need not be the size of a subgroup."]),
    "cse-2007-cs-21": revise("cse-2007-cs-21", "abelian groups of order four", pitfalls=[
        "Counting tables instead of groups. There are 4 tables on $\\{e, a, b, c\\}$, but three of them are $\\mathbb{Z}_4$ with other names.", "Forgetting $\\mathbb{Z}_2 \\times \\mathbb{Z}_2$, because it is not cyclic."]),
    "cse-2009-cs-22": revise("cse-2009-cs-22", "generators of a cyclic group read from its table"),
    "cse-2014-3-cs-3": revise("cse-2014-3-cs-3", "the size of a subgroup divides the size of the group", pitfalls=[
        "Forgetting the condition $L \\ne G$, which removes 15.", "Taking 4 or 6 because the question says ‘at least 4’. They do not divide 15."]),
    "cse-2014-3-cs-50": revise("cse-2014-3-cs-50", "sorting the products of two elements"),
    "cse-2018-cs-19": revise("cse-2018-cs-19", "the size of a subgroup divides the size of the group"),
    "cse-2019-cs-10": revise("cse-2019-cs-10", "equivalence relations on a group", pitfalls=[
        "Believing that $R_2$ is reflexive. $a = a^{-1}$ holds only for elements with $a^2 = e$.", "Testing $R_1$ in an abelian group only. There it is just equality, and you see nothing."]),
    "cse-2020-cs-18": revise("cse-2020-cs-18", "the size of a subgroup divides the size of the group"),
    "cse-2021-1-cs-34": revise("cse-2021-1-cs-34", "groups of prime order are cyclic", pitfalls=[
        "Knowing only $\\mathbb{Z}_6$. The six moves of a triangle form a second group of order 6, and it is not abelian.", "Allowing 4 or 5 as the size of $H$. By Lagrange only 2 and 3 are left, both prime."]),
}
