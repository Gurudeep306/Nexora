"""Practice questions for dm/03-sets-relations-functions/03-equivalence-relations (our own). Every answer is re-derived in
l3_03_equivalence.py.

    python3 content/gate-notes/_checks/dm/_prac_ch3_l03.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("03-03")
QS = [
    q(1, "MCQ", 1, "Which rule defines an equivalence relation on the set of **all** integers?", "B",
      ["B: ‘same square’ is ‘same value of a function’, so it is an equivalence relation. The classes are $\\{x, -x\\}$.", "A: $1 \\le 2$ but not $2 \\le 1$: not symmetric.",
       "C: $0, 1, 2$: two small steps make a large one. Not transitive.", "D: $0 \\cdot 0 > 0$ is false, so 0 is not related to itself."],
      "Look for a hidden value.", [("A", "≤ is an order, not symmetric."), ("C", "Near is not transitive."), ("D", "It works only without 0.")],
      ["trick-hidden", "trap-near"], ["$a \\le b$", "$a^2 = b^2$", "$|a - b| \\le 1$", "$ab > 0$"]),
    q(2, "NAT", 1, "An equivalence relation on 7 elements has classes of sizes 3, 2 and 2. How many ordered pairs does it contain?", 17,
      ["Each class of size $k$ is a full block of $k^2$ pairs.", "$9 + 4 + 4 = 17$."], "Add the squares of the sizes.",
      [(12, "7 loops and 5 couples: each couple gives two ordered pairs."), (49, "That is the largest relation, with one class.")], ["pair-count", "ex-cl-pairs"]),
    q(3, "NAT", 1, "On $\\{1, 2, \\dots, 30\\}$ let $a \\sim b$ when $a \\equiv b \\pmod 4$. How many elements does $[10]$ have?", 8,
      ["10 has remainder 2.", "The numbers with remainder 2 are 2, 6, 10, …, 30.", "$(30 - 2) / 4 + 1 = 8$."], "A class is one remainder.",
      [(7, "Dividing 30 by 4 and rounding down misses one."), (5, "Only the numbers above 10 and 10 were counted.")], ["ex-cl-mod", "equivalence-def"]),
    q(4, "MSQ", 2, "$R$ and $S$ are equivalence relations on $A$. Which are **always** equivalence relations? (Select all that apply.)", ["A", "C", "D"],
      ["A: all three properties survive an intersection.", "B: with classes $\\{1, 2\\}, \\{3\\}$ and $\\{1\\}, \\{2, 3\\}$ the union is not transitive.",
       "C: the closure of a reflexive and symmetric relation keeps both properties and becomes transitive.", "D: if $R \\subseteq S$, then $R \\cup S = S$."],
      "Only transitivity can be lost in a union.", [("B", "Two steps can come from different relations.")], ["combine", "proof-combine"],
      ["$R \\cap S$", "$R \\cup S$", "the transitive closure of $R \\cup S$", "$R \\cup S$, if $R \\subseteq S$"]),
    q(5, "MCQ", 2, "On pairs of natural numbers let $(a, b) \\sim (c, d)$ when $a + d = b + c$. Which pair lies in the class of $(5, 2)$?", "D",
      ["Rewrite the rule with each pair on its own side: $a - b = c - d$.", "The hidden value of $(5, 2)$ is $5 - 2 = 3$.", "$(2, 5)$ has $-3$, $(7, 3)$ has 4, $(10, 4)$ has 6 and $(9, 6)$ has 3."],
      "Same difference.", [("A", "Its difference is $-3$."), ("B", "Its difference is 4."), ("C", "That is $(5,2)$ doubled: same quotient, not same difference.")],
      ["same-value", "trick-hidden"], ["$(2, 5)$", "$(7, 3)$", "$(10, 4)$", "$(9, 6)$"]),
    q(6, "NAT", 2, "How many equivalence relations on a set of 5 elements have exactly 3 classes?", 25,
      ["$S(5, 3) = S(4, 2) + 3 \\cdot S(4, 3)$.", "$S(4, 2) = 7$ and $S(4, 3) = 6$.", "$7 + 18 = 25$. Check by sizes: $3+1+1$ gives 10, $2+2+1$ gives 15."],
      "The newcomer sits alone or joins one of three.", [(150, "That is $25 \\cdot 3!$, with named classes."), (52, "All equivalence relations.")], ["stirling-rule", "ex-ct-five"]),
    q(7, "NAT", 2, "How many equivalence relations on $\\{1, 2, 3, 4, 5\\}$ relate 1 and 2, but not 1 and 3?", 10,
      ["Glue 1 and 2: four elements $x, 3, 4, 5$ are left.", "All partitions of them: $B_4 = 15$.", "Those in which $x$ and 3 are together: glue again, $B_3 = 5$.", "$15 - 5 = 10$."],
      "Together means glue; apart means subtract.", [(15, "The condition about 3 was not used."), (37, "That counts 1 and 2 apart.")], ["ex-ct-apart", "stirling-def"]),
    q(8, "MCQ", 2, "For an equivalence relation on a set of 4 elements, which number of ordered pairs is **impossible**?", "C",
      ["Class sizes add up to 4: $4$; $3 + 1$; $2 + 2$; $2 + 1 + 1$; $1 + 1 + 1 + 1$.", "Sums of squares: 16, 10, 8, 6, 4.", "12 does not occur."],
      "The number of pairs is a sum of squares of the sizes.", [("A", "Sizes 2, 1, 1."), ("B", "Sizes 2, 2."), ("D", "Sizes 3, 1.")], ["trap-size", "pair-count"], ["6", "8", "12", "10"]),
    q(9, "NAT", 2, "For functions from $\\{1, 2, 3, 4\\}$ to $\\{1, 2, 3\\}$ let $f \\sim g$ when $f$ and $g$ have the same **set of values**. How many classes are there?", 7,
      ["The hidden value is the image, a non-empty subset of $\\{1, 2, 3\\}$.", "Every non-empty subset occurs, because four elements can reach up to 3 values.", "$2^3 - 1 = 7$."],
      "Count the possible values, not the functions.", [(8, "The empty set is no image."), (81, "That is the number of functions.")], ["same-value", "ex-cl-functions"]),
    q(10, "MSQ", 2, "$R$ is reflexive, and $a\\,R\\,b$ and $a\\,R\\,c$ together always give $b\\,R\\,c$. What follows? (Select all that apply.)", ["A", "B"],
      ["Symmetric: from $a\\,R\\,b$ and $a\\,R\\,a$ the rule gives $b\\,R\\,a$.", "Transitive: let $a\\,R\\,b$ and $b\\,R\\,c$. Symmetry gives $b\\,R\\,a$. Now $b\\,R\\,a$ and $b\\,R\\,c$ give $a\\,R\\,c$.",
       "So $R$ is an equivalence relation. It need not be antisymmetric: take $A \\times A$ on two elements.", "The number of classes is not determined."],
      "Feed a loop into the rule to get symmetry.", [("C", "$A \\times A$ is a counterexample."), ("D", "Equality on two elements has two classes.")], ["ex-eq-circular", "equivalence-def"],
      ["$R$ is symmetric", "$R$ is transitive", "$R$ is antisymmetric", "$R$ has only one class"]),
]

if __name__ == "__main__":
    print(dmlib.put_practice(3, QS), "practice questions in chapter 3")
