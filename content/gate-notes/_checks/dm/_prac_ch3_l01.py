"""Practice questions for dm/03-sets-relations-functions/01-sets (our own). Every answer is re-derived in l3_01_sets.py.

    python3 content/gate-notes/_checks/dm/_prac_ch3_l01.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("03-01")
QS = [
    q(1, "MCQ", 1, "Let $A = \\{0, \\{0\\}, \\{1\\}\\}$. Which statement is **false**?", "C",
      ["List the three elements of $A$: $0$, $\\{0\\}$, $\\{1\\}$.", "A: $\\{0\\}$ is on the list, so it is an element. B: the only content of $\\{0\\}$ is 0, which is on the list, so it is a subset.",
       "C: $\\{1\\} \\subseteq A$ needs $1 \\in A$, but only the box $\\{1\\}$ is there. False.", "D: the content of $\\{\\{1\\}\\}$ is $\\{1\\}$, which is on the list. True."],
      "⊆ opens the left side; ∈ does not.", [("A", "$\\{0\\}$ is one of the three elements."), ("B", "0 lies directly in $A$."), ("D", "$\\{1\\}$ lies directly in $A$.")],
      ["member-subset", "box-intuition"], ["$\\{0\\} \\in A$", "$\\{0\\} \\subseteq A$", "$\\{1\\} \\subseteq A$", "$\\{\\{1\\}\\} \\subseteq A$"]),
    q(2, "NAT", 1, "How many elements does $P(\\{\\varnothing, \\{\\varnothing\\}, \\{\\varnothing, \\{\\varnothing\\}\\}\\})$ have?", 8,
      ["Count what lies directly in the set: $\\varnothing$, $\\{\\varnothing\\}$ and $\\{\\varnothing, \\{\\varnothing\\}\\}$.", "These are 3 different elements.", "So the power set has $2^3 = 8$ elements."],
      "Only the outermost elements count.", [(16, "Counting the inner sets as well."), (4, "Leaving out $\\varnothing$ as an element.")], ["power-size", "trap-power-count"]),
    q(3, "MCQ", 1, "For all sets $A$, $B$, $C$, the set $A - (A - B)$ equals", "D",
      ["Turn the differences into intersections: $A \\cap (A \\cap B')'$.", "De Morgan: $A \\cap (A' \\cup B)$.", "Distribute: $(A \\cap A') \\cup (A \\cap B) = A \\cap B$."],
      "Taking away what is not in $B$ leaves what is in $B$.", [("A", "That would need $B \\subseteq A$."), ("B", "$A - B$ is exactly what was taken away."), ("C", "Only if $A \\subseteq B$.")],
      ["laws", "ex-id-minus"], ["$B$", "$A - B$", "$A$", "$A \\cap B$"]),
    q(4, "MSQ", 2, "Which of these are equivalent to $A \\subseteq B$, for subsets of a universe $U$? (Select all that apply.)", ["A", "B", "D"],
      ["A: $A \\cap B = A$ says that cutting with $B$ removes nothing from $A$. Equivalent.", "B: $B' \\subseteq A'$ is the contrapositive. Equivalent.",
       "C: $B - A = \\varnothing$ says $B \\subseteq A$, the other direction.", "D: $A' \\cup B = U$ says that nothing lies in $A$ but outside $B$. Equivalent."],
      "Each true form says that the region ‘only $A$’ is empty.", [("C", "It empties the region ‘only $B$’ instead.")], ["ways-to-say"],
      ["$A \\cap B = A$", "$B' \\subseteq A'$", "$B - A = \\varnothing$", "$A' \\cup B = U$"]),
    q(5, "NAT", 2, "$|S| = 6$. How many pairs $(A, B)$ of subsets of $S$ satisfy $A \\subseteq B$ and $A \\ne B$?", 665,
      ["Pairs with $A \\subseteq B$: each element has 3 places, so $3^6 = 729$.", "Pairs with $A = B$: $2^6 = 64$.", "$729 - 64 = 665$."],
      "Proper means: take the equal pairs away.", [(729, "The equal pairs are still in it."), (4032, "$4^6 - 2^6$ counts all unequal pairs.")], ["pairs-count", "proof-pairs-count"]),
    q(6, "NAT", 2, "In a class of 60, 35 know C, 30 know Python and 10 know neither. How many know **exactly one** of the two languages?", 35,
      ["At least one: $60 - 10 = 50$.", "Both: $35 + 30 - 50 = 15$.", "Exactly one: $50 - 15 = 35$."],
      "|A Δ B| = |A ∪ B| − |A ∩ B|.", [(50, "That is at least one."), (65, "Adding 35 and 30 without looking at the middle.")], ["size-union", "ex-op-count"]),
    q(7, "MCQ", 2, "Which equation holds for **all** sets $A$, $B$, $C$?", "B",
      ["B: for one element, both sides are $a \\wedge (b \\oplus c)$. It always holds.", "A: put one element into all three sets. Left: $1 \\vee (1 \\oplus 1) = 1$. Right: $1 \\oplus 1 = 0$.",
       "C: an element in $A$ and $C$ only is in the right side, not in the left.", "D: an element in $A$ and $B$ only is in the left side: $a \\wedge \\neg(b \\wedge c) = 1$. The right side is $(A - B) \\cap (A - C)$, where it is missing."],
      "∩ distributes over Δ, ∪ does not.", [("A", "$\\cup$ does not distribute over $\\Delta$."), ("C", "Taking away twice is $A - (B \\cup C)$."), ("D", "De Morgan turns $\\cap$ into $\\cup$.")],
      ["delta-laws", "trick-three-ways"],
      ["$A \\cup (B \\mathbin{\\Delta} C) = (A \\cup B) \\mathbin{\\Delta} (A \\cup C)$", "$A \\cap (B \\mathbin{\\Delta} C) = (A \\cap B) \\mathbin{\\Delta} (A \\cap C)$",
       "$(A - B) - C = A - (B - C)$", "$A - (B \\cap C) = (A - B) \\cap (A - C)$"]),
    q(8, "NAT", 2, "$A = \\{1, 2, \\dots, 10\\}$. How many subsets of $A$ contain **at least one** even number?", 992,
      ["The opposite is easier: no even number at all.", "Then only the 5 odd numbers are free: $2^5 = 32$ subsets.", "$2^{10} - 32 = 992$."],
      "At least one = all − none.", [(32, "That is the number without an even number."), (31, "The non-empty subsets of the even numbers.")], ["power-size", "ex-pow-fixed"]),
    q(9, "MCQ", 2, "$A \\mathbin{\\Delta} B = A \\mathbin{\\Delta} C$. What follows?", "A",
      ["Apply $A \\mathbin{\\Delta}$ on both sides.", "$A \\mathbin{\\Delta} (A \\mathbin{\\Delta} B) = B$ and $A \\mathbin{\\Delta} (A \\mathbin{\\Delta} C) = C$.", "So $B = C$, whatever $A$ is."],
      "Δ can be undone, ∪ and ∩ cannot.", [("B", "True for $\\cup$ and $\\cap$, but Δ can be cancelled."), ("C", "Nothing forces $A$ to be empty."), ("D", "$B$ may be any set.")],
      ["delta-laws", "trap-cancel"], ["$B = C$", "Nothing about $B$ and $C$", "$A = \\varnothing$", "$B \\subseteq A$"]),
    q(10, "MSQ", 2, "Which are true for **every** set $S$? (Select all that apply.)", ["A", "C"],
      ["A: $\\varnothing \\subseteq S$, so $\\varnothing \\in P(S)$. True.", "B: for $S = \\{1\\}$, the element 1 is not in $P(S) = \\{\\varnothing, \\{1\\}\\}$. False.",
       "C: $S \\subseteq S$, so $S \\in P(S)$. True.", "D: for $S = \\varnothing$, $P(S) = \\{\\varnothing\\}$ has one element, not none. False."],
      "$X \\in P(S)$ is the same as $X \\subseteq S$.", [("B", "The elements of $S$ need not be subsets of $S$."), ("D", "$P(\\varnothing) = \\{\\varnothing\\}$ is not empty.")],
      ["power-def", "empty-subset"], ["$\\varnothing \\in P(S)$", "$S \\subseteq P(S)$", "$S \\in P(S)$", "If $S = \\varnothing$ then $P(S) = \\varnothing$"]),
]

if __name__ == "__main__":
    print("practice.json now has", dmlib.put_practice(3, QS), "questions")
