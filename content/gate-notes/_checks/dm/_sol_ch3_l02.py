"""The solutions of the PYQs of dm/03-sets-relations-functions/02-relations: those of the bank, opened with the concept that
is tested, and with the pitfalls that were missing. Every key is re-derived in l3_02_relations.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1994-a-2-3": revise("cse-1994-a-2-3", "the four properties, tested one by one"),
    "cse-1995-a-19": revise("cse-1995-a-19", "symmetric and transitive does not decide reflexive"),
    "cse-1996-a-27": revise("cse-1996-a-27", "the properties of ‘has nothing in common’"),
    "cse-1998-a-38": revise("cse-1998-a-38", "reflexive and irreflexive can both fail"),
    "cse-1998-b-62-b": revise("cse-1998-b-62-b", "powers of a relation made of rings"),
    "cse-1999-a-2": revise("cse-1999-a-2", "a relation is a subset of $A \\times A$", pitfalls=[
        "Stopping at $n^2$: that is the number of pairs, not the number of sets of pairs.", "Writing $2^n$, which counts the subsets of $A$."]),
    "cse-1999-b-51-1": revise("cse-1999-b-51-1", "symmetric and transitive does not give reflexive"),
    "cse-1999-b-51-2": revise("cse-1999-b-51-2", "symmetric and transitive does not give reflexive", pitfalls=[
        "Giving $\\{(1,2),(2,1)\\}$: it is symmetric, but transitivity then asks for $(1,1)$ and $(2,2)$.", "Giving a relation without naming the set. $\\{(1,1)\\}$ is reflexive on $\\{1\\}$ and not reflexive on $\\{1,2\\}$."]),
    "cse-2002-a-42": revise("cse-2002-a-42", "the empty relation: promises that nothing can break", pitfalls=[
        "Saying that the empty relation has no property at all. Symmetry and transitivity only speak about pairs that are there.", "Calling it reflexive: the loops $(1,1), (2,2), (3,3)$ are demanded and missing."]),
    "cse-2002-b-51-a": revise("cse-2002-b-51-a", "a relation is a subset of $A \\times A$"),
    "cse-2002-b-52-a": revise("cse-2002-b-52-a", "irreflexive, and the smallest repair to an equivalence relation"),
    "cse-2004-cs-24": revise("cse-2004-cs-24", "reflexive transitive closure means reachable in zero or more steps"),
    "it-2004-it-4": revise("it-2004-it-4", "composition: some element in the middle"),
    "cse-2009-cs-4": revise("cse-2009-cs-4", "symmetric and antisymmetric are not opposites", pitfalls=[
        "Concluding antisymmetric from ‘not symmetric’. The two pairs $(x,z)$ and $(z,x)$ break antisymmetry.", "Looking only at the mutual pair and calling the relation symmetric, although $(x,y)$ has no $(y,x)$."]),
    "cse-2010-cs-3": revise("cse-2010-cs-3", "counting relations with the loops fixed", pitfalls=[
        "Answering $2^{25}$: that is the number of all relations.", "Answering $2^{10}$, which counts the relations that are reflexive **and** symmetric."]),
    "cse-2014-2-cs-50": revise("cse-2014-2-cs-50", "reading a relation from its definition, at the extreme sets"),
    "cse-2015-2-cs-16": revise("cse-2015-2-cs-16", "the properties of ‘share a factor’"),
    "cse-2015-3-cs-41": revise("cse-2015-3-cs-41", "a relation on pairs: put the letters in carefully", pitfalls=[
        "Taking the rule for $p - r = q - s$. The letters are crossed: $p - s = q - r$.", "Testing reflexivity with one pair such as $(1,1)$, where $p - q = q - p$ happens to hold. It must hold for every pair."]),
    "cse-2016-2-cs-26": revise("cse-2016-2-cs-26", "a rule with ‘or’ is rarely transitive"),
    "cse-2020-cs-17": revise("cse-2020-cs-17", "counting relations with the loops fixed"),
}
