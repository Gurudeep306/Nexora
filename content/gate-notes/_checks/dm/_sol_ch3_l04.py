"""The solutions of the PYQs of dm/03-sets-relations-functions/04-functions: those of the bank, opened with the concept that is
tested, and with the pitfalls that were missing. Every key is re-derived in l3_04_functions.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1993-ii-a-8-6": revise("cse-1993-ii-a-8-6", "counting one-to-one functions", pitfalls=[
        "Choosing $^nC_m$: it picks the values, but does not say which input gets which.", "Choosing $m^n$, which is the number of all functions from $B$ to $A$."]),
    "cse-1996-a-26": revise("cse-1996-a-26", "the inverse of a function on pairs", pitfalls=[
        "Taking $(x-y, x+y)$ because it looks like the reverse. Put it into $f$: the result is $(2x, -2y)$.", "Mixing up inverse function and reciprocal, as in option A."]),
    "cse-1996-a-3": revise("cse-1996-a-3", "$|Y|^{|X|}$ functions"),
    "cse-1997-b-57-a": revise("cse-1997-b-57-a", "counting one-to-one functions"),
    "cse-1997-b-57-b": revise("cse-1997-b-57-b", "one-to-one functions that take a given value"),
    "cse-1997-b-57-c": revise("cse-1997-b-57-c", "strictly increasing functions are chosen sets"),
    "cse-1998-a-8": revise("cse-1998-a-8", "values to the power of inputs"),
    "cse-2001-a-28": revise("cse-2001-a-28", "images of unions and intersections"),
    "cse-2001-b-52-a": revise("cse-2001-b-52-a", "proving one-to-one: equal values force equal inputs"),
    "cse-2001-b-52-b": revise("cse-2001-b-52-b", "proving onto: solve for an input"),
    "cse-2002-b-51-b": revise("cse-2002-b-51-b", "values to the power of inputs"),
    "cse-2002-b-51-c": revise("cse-2002-b-51-c", "every function is a relation", pitfalls=[
        "Testing $n = 1$ alone and stopping there: $2 > 1$ is true, but the question is about all $n$.", "Reading $2^{n^2}$ as $(2^n)^2$. It is $(2^n)^n$, and $2^n > n$."]),
    "cse-2003-cs-37": revise("cse-2003-cs-37", "image of a preimage", pitfalls=[
        "Expecting equality because $f$ is one-to-one. That gives $h(g(C)) = C$; for $g(h(D)) = D$ the function must be onto.", "Reading $h$ as an inverse function. It is the preimage and exists for every $f$."]),
    "cse-2005-cs-43": revise("cse-2005-cs-43", "a composition that is onto: only the last function must be", pitfalls=[
        "Reading $f \\circ g$ from left to right. $g$ goes first, $f$ last.", "Taking ‘need not be’ for ‘is not’. $g$ may be onto as well."]),
    "it-2005-cs-31": revise("it-2005-cs-31", "a composition that is onto: only the last function must be", pitfalls=[
        "Swapping the roles: here $f$ goes first and $g$ last, the other way round than in the CSE paper of the same year.", "Choosing A: if $f$ is constant, $h$ has one value, however onto $g$ is."]),
    "cse-2006-cs-2": revise("cse-2006-cs-2", "functions into a power set"),
    "cse-2012-cs-37": revise("cse-2012-cs-37", "onto functions to two values"),
    "cse-2014-1-cs-50": revise("cse-2014-1-cs-50", "functions on functions"),
    "cse-2014-3-cs-2": revise("cse-2014-3-cs-2", "preimages keep everything, images only unions", pitfalls=[
        "Taking B for true. Two inputs with one value, one in $A$ and one in $B$, break it.", "Forgetting that images can shrink, so that sizes in A and C need not match."]),
    "cse-2014-3-cs-49": revise("cse-2014-3-cs-49", "a function that undoes itself, on an odd number of points"),
    "cse-2016-1-cs-28": revise("cse-2016-1-cs-28", "‘same value’ classes that a rule forces", pitfalls=[
        "Stopping at one class, because $1, 2, 3, 4, 6, \\dots$ all meet. Multiples of 5 never leave their group.", "Showing only that 2 values are possible at most. The function with $f(5k) = 2$ and 1 elsewhere shows that 2 is reached."]),
    "cse-2021-2-cs-11": revise("cse-2021-2-cs-11", "finite sets of equal size have a bijection", pitfalls=[
        "Comparing matrices and functions by what they look like. Only the number of elements counts.", "Leaving out B: every bijection is a surjection as well."]),
    "cse-2024-1-cs-22": revise("cse-2024-1-cs-22", "bijections mean equal sizes"),
    "cse-2025-1-cs-7": revise("cse-2025-1-cs-7", "a composition that is onto says nothing about the first function"),
}
