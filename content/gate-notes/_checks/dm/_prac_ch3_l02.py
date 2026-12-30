"""Practice questions for dm/03-sets-relations-functions/02-relations (our own). Every answer is re-derived in l3_02_relations.py.

    python3 content/gate-notes/_checks/dm/_prac_ch3_l02.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("03-02")
QS = [
    q(1, "MCQ", 1, "On $\\{1, 2, 3\\}$ let $R = \\{(1, 1), (2, 2), (1, 2)\\}$. Which statement is true?", "C",
      ["Loops: 1 and 2 have one, 3 has none. So $R$ is neither reflexive nor irreflexive.", "Mirror: $(1, 2)$ is there without $(2, 1)$. Not symmetric, but antisymmetric.",
       "Two steps: $1 \\to 1 \\to 2$ and $1 \\to 2 \\to 2$ need $(1, 2)$, which is there. Transitive."],
      "Some loops but not all: neither word applies.", [("A", "The loop at 3 is missing."), ("B", "There are two loops."), ("D", "$(2, 1)$ is missing.")],
      ["properties-def", "trap-neither"], ["$R$ is reflexive", "$R$ is irreflexive", "$R$ is antisymmetric and transitive", "$R$ is symmetric"]),
    q(2, "NAT", 1, "How many relations on a set of 3 elements are both symmetric and antisymmetric?", 8,
      ["Two mirrored cells must be equal and not both 1, so both are 0.", "Only the three loops are free: $2^3 = 8$."],
      "Nothing but loops is left.", [(1, "Only the empty relation: the loops were forgotten."), (64, "That is symmetric alone, $2^6$.")], ["count-relations", "trap-neither"]),
    q(3, "NAT", 1, "$R = \\{(1, 2), (2, 3), (3, 4), (4, 2)\\}$ on $\\{1, 2, 3, 4\\}$. How many pairs does the transitive closure of $R$ have?", 12,
      ["2, 3 and 4 form a ring, so each reaches all three, itself included: 9 pairs.", "1 reaches 2, 3 and 4, but nothing leads back to 1: 3 pairs.", "$9 + 3 = 12$."],
      "Transitive closure is ‘reachable by one or more arrows’.", [(9, "The pairs that start at 1 are missing."), (13, "A loop at 1 was added. No way leads back to 1.")], ["closure-paths", "ex-clo-ring"]),
    q(4, "MSQ", 2, "$R$ and $S$ are transitive relations on $A$. Which of these are **always** transitive? (Select all that apply.)", ["A", "C"],
      ["A: both relations keep the promise for a pair of steps in both. Transitive.", "B: $\\{(1, 2)\\} \\cup \\{(2, 3)\\}$ has no $(1, 3)$.",
       "C: turning all arrows round turns the short cut round as well. Transitive.", "D: $\\{(1, 2), (3, 4)\\}$ then $\\{(2, 3), (4, 5)\\}$ gives $(1, 3)$ and $(3, 5)$ without $(1, 5)$."],
      "Intersection and inverse keep every one of the properties.", [("B", "The two steps can come from different relations."), ("D", "A step of the result hides a point in the middle.")], ["operations-keep", "proof-operations"],
      ["$R \\cap S$", "$R \\cup S$", "$R^{-1}$", "$R$ followed by $S$"]),
    q(5, "MCQ", 2, "On the integers let $a\\,R\\,b$ when $a + b$ is odd. Then $R$ is", "B",
      ["$a + a$ is even, so there is no loop: irreflexive.", "$a + b = b + a$: symmetric.", "$1\\,R\\,2$ and $2\\,R\\,1$ would need $1\\,R\\,1$, but there is no loop: not transitive."],
      "A symmetric relation with an arrow and without loops is never transitive.", [("A", "Two odd sums add up to an even one."), ("C", "$a + a$ is always even."), ("D", "$1 + 2$ and $2 + 1$ are both odd, although $1 \\ne 2$.")],
      ["properties-def", "sym-trans"], ["symmetric and transitive", "symmetric and irreflexive, not transitive", "reflexive and symmetric", "irreflexive and antisymmetric"]),
    q(6, "NAT", 2, "How many relations on a set of 4 elements are antisymmetric but not reflexive?", 10935,
      ["Antisymmetric: $2^4 \\cdot 3^6 = 16 \\cdot 729 = 11664$.", "Antisymmetric and reflexive: the loops are fixed, $3^6 = 729$.", "$11664 - 729 = 10935$."],
      "Count with the loops free, then take away the case with all loops.", [(11664, "The reflexive ones are still in it."), (729, "That is reflexive and antisymmetric.")], ["count-relations", "ex-cnt-symnot"]),
    q(7, "NAT", 2, "A relation $R$ on 9 points consists of three separate rings with 2, 3 and 4 arrows. What is the smallest $n > 1$ with $R^n = R$?", 13,
      ["$R^n = R$ needs $n - 1$ to be a multiple of each ring's length.", "$\\operatorname{lcm}(2, 3, 4) = 12$.", "$n = 13$."],
      "Powers walk round every ring at the same time.", [(12, "$R^{12}$ is the identity, not $R$."), (25, "$2 \\cdot 3 \\cdot 4 + 1$: the product is not the smallest common multiple.")], ["ex-comp-cycles", "compose-def"]),
    q(8, "MCQ", 2, "$R$ is a relation on a finite set $A$. The smallest relation that contains $R$ and is reflexive, symmetric **and** transitive is always", "D",
      ["Loops and mirrored pairs first: $R \\cup R^{-1} \\cup I$ is reflexive and symmetric.", "Its transitive closure stays reflexive, and stays symmetric, because a way can be walked backwards.",
       "So $t(s(r(R)))$ has all three properties, and each pair in it was forced.", "A fails for $\\{(1, 2), (1, 3)\\}$: after the symmetric step $(2, 3)$ is missing."],
      "The transitive closure comes last.", [("A", "The symmetric step can create new two-step ways."), ("B", "It has no loops at points without arrows."), ("C", "It need not be symmetric.")],
      ["trap-order", "closure-def"], ["the symmetric closure of the transitive closure of the reflexive closure", "the transitive closure of $R \\cup R^{-1}$", "$R^*$, the reflexive transitive closure", "the transitive closure of the symmetric closure of the reflexive closure"]),
    q(9, "NAT", 2, "$R = \\{(a, b) : b = a + 2\\}$ and $S = \\{(a, b) : b = 2a\\}$ on $\\{1, 2, \\dots, 10\\}$. How many pairs are in the composition ‘first $R$, then $S$’?", 3,
      ["First $R$: $a \\to a + 2$. Then $S$: $a + 2 \\to 2(a + 2)$.", "The result must stay in the set: $2(a + 2) \\le 10$, so $a \\le 3$.", "$a = 1, 2, 3$ give $(1, 6), (2, 8), (3, 10)$: 3 pairs."],
      "Check that the middle and the end both lie in the set.", [(4, "$S$ then $R$ gives $2a + 2 \\le 10$, so 4 pairs. The order matters."), (8, "That is the size of $R$.")], ["compose-def", "ex-comp-easy"]),
    q(10, "MSQ", 2, "$R$ is a non-empty relation on $A$ that is symmetric and transitive. Which statements **must** be true? (Select all that apply.)", ["B", "C"],
      ["Take a pair $(a, b)$. Symmetry gives $(b, a)$, and transitivity gives $(a, a)$ and $(b, b)$. So B holds.", "C: restricted to the points that have arrows, all loops are there. Together with the other two properties it is an equivalence relation there.",
       "A fails when a point has no arrow: $\\{(1, 1)\\}$ on $\\{1, 2\\}$.", "D fails for $\\{(1, 1), (1, 2), (2, 1), (2, 2)\\}$."],
      "Loops only where there are arrows.", [("A", "A point without arrows gets no loop."), ("D", "Two different points may be related both ways.")], ["sym-trans", "proof-sym-trans"],
      ["$R$ is reflexive on $A$", "$R$ contains at least one pair $(a, a)$", "$R$ is an equivalence relation on the set of elements that occur in its pairs", "$R$ is antisymmetric"]),
]

if __name__ == "__main__":
    print(dmlib.put_practice(3, QS), "practice questions in chapter 3")
