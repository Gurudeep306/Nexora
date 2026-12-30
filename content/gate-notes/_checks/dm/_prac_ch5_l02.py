"""Practice questions for dm/05-algebraic-structures/02-groups (our own). Every answer is re-derived in l5_02_groups.py.

    python3 content/gate-notes/_checks/dm/_prac_ch5_l02.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("05-02")
QS = [
    q(1, "NAT", 1, "In the group $\\{1, 2, \\dots, 10\\}$ under multiplication modulo 11, what is the inverse of 7?", 8,
      ["$7 \\cdot 8 = 56 = 5 \\cdot 11 + 1$.", "So $7^{-1} = 8$."], "Look for the product that is one more than a multiple of $n$.", [(4, "That is the inverse for addition: $7 + 4 = 11$."), (7, "$49 = 44 + 5$, not 1.")], ["ex-tb-solve"]),
    q(2, "MCQ", 1, "Which of these is a group?", "B",
      ["A: 2 has no inverse, because $2x$ is never 1 modulo 6. And $2 \\cdot 3 = 0$ is not in the set.", "B: closed ($3 \\cdot 3 = 9 \\to 1$, $3 \\cdot 7 = 21 \\to 1$, $7 \\cdot 7 = 49 \\to 9$, $9 \\cdot 9 = 81 \\to 1$), identity 1, and each element has an inverse.", "C: $\\frac12$ is not an integer, so 2 has no inverse.", "D: singular matrices have no inverse."],
      "Modulo $n$ take the numbers that share no factor with $n$.", [("A", "Not closed."), ("C", "Only 1 and $-1$ have an inverse."), ("D", "Singular matrices.")], ["is-group", "trick-four"],
      ["$\\{1, 2, 3, 4, 5\\}$ under multiplication modulo 6", "$\\{1, 3, 7, 9\\}$ under multiplication modulo 10", "the integers without 0 under multiplication", "all real $2 \\times 2$ matrices under multiplication"]),
    q(3, "NAT", 1, "How many elements of $\\mathbb{Z}_{20}$ (addition modulo 20) have order 5?", 4,
      ["The order of $a$ is $20 / \\gcd(a, 20)$. It is 5 if the gcd is 4.", "$4, 8, 12, 16$."], "Order $= n / \\gcd(a, n)$.", [(5, "0 is counted, but its order is 1."), (1, "Only 4 itself.")], ["ex-or-table"]),
    q(4, "MCQ", 1, "In a group with identity $e$, $a * b * c = e$. Which product must also be $e$?", "C",
      ["$a = (b * c)^{-1}$.", "So $b * c * a = (b * c) * (b * c)^{-1} = e$.", "The others need commuting: with moves of the triangle they fail."], "You may move the first factor to the end.", [("A", "Turns the order around; that needs an abelian group."), ("B", "Swaps two neighbours."), ("D", "Swaps two neighbours.")], ["cancel", "ex-tb-inverse"],
      ["$c * b * a$", "$b * a * c$", "$b * c * a$", "$a * c * b$"]),
    q(5, "NAT", 2, "How many elements of $\\mathbb{Z}_2 \\times \\mathbb{Z}_4 \\times \\mathbb{Z}_6$ have order exactly 2?", 7,
      ["Own inverses: 2 choices in each place, because all three numbers are even: $2^3 = 8$.", "Leave out the identity: 7."], "Own inverses, place by place, minus the identity.", [(8, "The identity is counted. Its order is 1."), (3, "Only the elements with one place different from 0.")], ["trick-product-own", "own-inverse"]),
    q(6, "MSQ", 2, "Which statements hold in **every** group? (Select all that apply.)", ["A", "C", "D"],
      ["A: cancel $a$ from the left.", "B: only if $a$ and $b$ commute. In the triangle group it fails.", "C: $(a^{-1})^{-1}$ undoes the undoing.", "D: multiply by $a^{-1}$: $a = e$. So only the identity is idempotent."],
      "Cancelling is always allowed, swapping is not.", [("B", "The right rule is $b^{-1} * a^{-1}$.")], ["cancel", "abelian-tests"],
      ["If $a * b = a * c$, then $b = c$.", "$(a * b)^{-1} = a^{-1} * b^{-1}$", "$(a^{-1})^{-1} = a$", "If $a * a = a$, then $a = e$."]),
    q(7, "NAT", 2, "The real numbers without $-1$ form a group under $a * b = a + b + ab$. Solve $4 * x = 19$.", 3,
      ["$4 + x + 4x = 19$ gives $5x = 15$, so $x = 3$.", "Check with $1 + a * b = (1 + a)(1 + b)$: $5 \\cdot 4 = 20$."], "In a group $a * x = b$ has exactly one solution.", [(15, "That solves $4 + x = 19$. The operation is another one."), (4.75, "That solves $4x = 19$.")], ["cancel", "ex-gr-half"]),
    q(8, "NAT", 2, "In a group, $a$ has order 12. What is the order of $a^{8}$?", 3,
      ["$a^8, a^{16} = a^4, a^{24} = e$.", "By the rule: $12 / \\gcd(8, 12) = 12 / 4 = 3$."], "The order of $a^k$ is $n / \\gcd(k, n)$.", [(4, "That is the gcd."), (12, "Only if $k$ and $n$ share no factor.")], ["ex-or-inverse"]),
    q(9, "MCQ", 2, "The table of a group with elements $e, a, b, c$ has $a \\cdot a = e$ and $b \\cdot b = a$. What is $c \\cdot b$?", "A",
      ["$b$ has the powers $b, a, a \\cdot b, e$. So $c = a \\cdot b = b^3$.", "$c \\cdot b = b^4 = e$."], "Name the elements after powers of $b$.", [("B", "$c \\cdot c = b^6 = b^2 = a$, not $c \\cdot b$."), ("C", "Then $c = e$ by cancelling."), ("D", "Then $b = e$ by cancelling.")], ["trick-table", "latin-intuition"],
      ["$e$", "$a$", "$b$", "$c$"]),
    q(10, "MSQ", 2, "$G$ is a finite group in which $x^2 = e$ for every $x$, and $G$ has more than 4 elements. Which statements are true? (Select all that apply.)", ["A", "B"],
      ["A: $a * b$ is its own inverse, so $a * b = b * a$.", "B: an element $a \\ne e$ pairs each $x$ with $a * x$, so the number is even.", "C: no element has order 4, because all have order 1 or 2.", "D: in a table, the diagonal is all $e$; each other cell in the row of $a$ is not $e$."],
      "All squares $e$: the group behaves like bit strings under exclusive or.", [("C", "Every order is 1 or 2."), ("D", "$a * b = e$ only for $b = a^{-1} = a$.")], ["own-inverse", "ex-or-bits"],
      ["$G$ is abelian.", "$|G|$ is even.", "$G$ has an element of order 4.", "There are $a \\ne b$ with $a * b = e$."]),
]

if __name__ == "__main__":
    print(dmlib.put_practice(5, QS), "practice questions in chapter 5")
