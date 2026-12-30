"""The solutions of the PYQs of dm/05-algebraic-structures/01-binary-operations: those of the bank, opened with the concept that is
tested, and with the pitfalls that were missing. Every key is re-derived in l5_01_operations.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1993-ii-c-28": revise("cse-1993-ii-c-28", "a proof with nothing but associativity"),
    "cse-1994-a-2-2": revise("cse-1994-a-2-2", "associative and commutative do not follow from each other"),
    "cse-1997-a-16": revise("cse-1997-a-16", "the identity for max is the smallest element"),
    "cse-1998-b-64-a": revise("cse-1998-b-64-a", "powers of one element commute", pitfalls=[
        "Cancelling $a$ in $a * (a * a) = a * a$. A semigroup has no inverses, so nothing can be cancelled.", "Reading the condition only forwards. Used backwards it says: whatever commutes is equal."]),
    "cse-1998-b-64-b": revise("cse-1998-b-64-b", "look for two products that commute", pitfalls=[
        "Swapping $a$ and $b$ somewhere. The whole point is that different elements never commute.", "Forgetting to use part (a): $a * a = a$ makes both products equal."]),
    "cse-1998-b-64-c": revise("cse-1998-b-64-c", "look for two products that commute", pitfalls=[
        "Trying to cancel $b$. There is no inverse; show that $a * b * c$ and $a * c$ commute.", "Using part (b) only for the letters $a$ and $b$. It holds for any two elements, also for $c * a * c = c$."]),
    "cse-2003-cs-38": revise("cse-2003-cs-38", "equations are solved by reading the table"),
    "cse-2003-cs-7": revise("cse-2003-cs-7", "strings form a monoid, not a group", pitfalls=[
        "Taking the reversed string as an inverse. $01$ followed by $10$ is $0110$, not the empty string.", "Choosing D: without the empty string even the identity is gone."]),
    "it-2006-cs-2": revise("it-2006-cs-2", "an identity must work from both sides"),
    "cse-2013-cs-1": revise("cse-2013-cs-1", "commutative does not give associative"),
    "cse-2024-1-cs-42": revise("cse-2024-1-cs-42", "which operation spreads over which"),
    "cse-2025-1-cs-39": revise("cse-2025-1-cs-39", "adding functions value by value gives a monoid without inverses"),
}
