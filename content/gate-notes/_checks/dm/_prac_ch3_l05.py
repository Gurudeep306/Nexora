"""Practice questions for dm/03-sets-relations-functions/05-countability-proofs (our own). Every answer is re-derived in
l3_05_countability.py.

    python3 content/gate-notes/_checks/dm/_prac_ch3_l05.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("03-05")
QS = [
    q(1, "MCQ", 1, "Which set is **uncountable**?", "B",
      ["A: list the strings by length. Countable.", "B: such a function is an endless row of 0 and 1. The diagonal argument shows that no list holds them all.",
       "C: a product of two countable sets. Countable.", "D: a polynomial is a finite list of integers. Countable."],
      "One endless free choice makes a set uncountable.", [("A", "Finite strings are countable."), ("C", "Pairs can be numbered along diagonals."), ("D", "Each one can be written down completely.")],
      ["diagonal-theorem", "trick-finite"], ["All finite strings over $\\{0, 1\\}$", "All functions from $\\mathbb{N}$ to $\\{0, 1\\}$", "$\\mathbb{Z} \\times \\mathbb{Z}$", "All polynomials with integer coefficients"]),
    q(2, "NAT", 1, "The pairs of natural numbers are numbered by $(a, b) \\mapsto \\frac{(a+b)(a+b+1)}{2} + b$, starting from 0. Which number does $(3, 4)$ get?", 32,
      ["$a + b = 7$, so $\\frac{7 \\cdot 8}{2} = 28$ pairs stand on earlier diagonals.", "Go $b = 4$ further: $28 + 4 = 32$."], "Earlier diagonals first, then along the last one.",
      [(31, "That is $(4, 3)$: the order of the pair matters."), (28, "That is $(7, 0)$, the start of the diagonal.")], ["ex-ca-pair"]),
    q(3, "MCQ", 2, "$h(a, b) = (2a + 1) \\cdot 2^b - 1$ is a bijection from $\\mathbb{N} \\times \\mathbb{N}$ to $\\mathbb{N}$. Which pair has $h(a, b) = 39$?", "C",
      ["$39 + 1 = 40 = 5 \\cdot 2^3$.", "The odd part is $2a + 1 = 5$, so $a = 2$. The power is $b = 3$.", "Check: $5 \\cdot 8 - 1 = 39$."],
      "Add 1, then split into an odd part and a power of 2.", [("A", "It gives $7 \\cdot 4 - 1 = 27$."), ("B", "The odd part is 5, and that is $2a + 1$, not $a$."), ("D", "It gives $39 \\cdot 1 - 1 = 38$.")],
      ["fig-walk", "ex-ca-pair"], ["$(3, 2)$", "$(5, 3)$", "$(2, 3)$", "$(19, 0)$"]),
    q(4, "MSQ", 2, "Which statements are true? (Select all that apply.)", ["A", "B", "D"],
      ["A: put the sets into rows and walk along the diagonals.", "B: a product of two countable sets is numbered by the same walk.", "C: endless sequences of natural numbers contain the endless rows of 0 and 1, which are uncountable.",
       "D: write its elements in the order of the big list. That is a bijection with $\\mathbb{N}$."],
      "Finitely many places are fine, endlessly many are not.", [("C", "Each sequence has endlessly many free choices.")], ["countable-rules", "diagonal-theorem"],
      ["A union of countably many countable sets is countable", "$\\mathbb{N} \\times \\mathbb{Q}$ is countable", "The set of all endless sequences of natural numbers is countable", "Every infinite subset of $\\mathbb{N}$ has the same size as $\\mathbb{N}$"]),
    q(5, "NAT", 2, "With stamps of 4 and 7 rupees, what is the smallest amount from which on **every** amount can be paid?", 18,
      ["The last gap for two values without a common factor is $ab - a - b = 28 - 11 = 17$.", "Check four in a row: $18 = 4 + 7 + 7$, $19 = 4 \\cdot 3 + 7$, $20 = 4 \\cdot 5$, $21 = 7 \\cdot 3$.", "Adding stamps of 4 gives everything after that."],
      "Four base cases in a row, because the step adds 4.", [(17, "17 itself cannot be paid."), (11, "$4 + 7$; but 13 and 17 are still missing.")], ["ex-in-stamps", "induction"]),
    q(6, "NAT", 1, "A proof shows $P(k) \\Rightarrow P(k + 5)$ for all $k \\ge 1$. How many base cases must be checked, at least, to have $P(n)$ for all $n \\ge 1$?", 5,
      ["The step keeps the remainder modulo 5.", "Each of the five remainders needs its own start: $P(1), \\dots, P(5)$."], "A step of width $s$ needs $s$ base cases.",
      [(1, "One base case reaches only every fifth number."), (6, "$P(6)$ follows from $P(1)$.")], ["induction", "domino-intuition"]),
    q(7, "MCQ", 2, "$P(1)$ is true, and $P(k) \\Rightarrow P(k + 2)$ is proved for all $k \\ge 1$. What is proved?", "D",
      ["From 1 the step reaches 3, 5, 7, …", "Nothing pushes 2, so nothing is known about even numbers.", "$P(n)$ is proved for all odd $n$, and even $n$ remain open."],
      "Follow the dominoes from the ones that were pushed.", [("A", "2 is never reached."), ("B", "No even number was pushed."), ("C", "Not proved is not the same as false.")],
      ["domino-intuition", "induction"], ["$P(n)$ for all $n \\ge 1$", "$P(n)$ for all even $n$", "$P(n)$ for odd $n$, and that $P(n)$ is false for even $n$", "$P(n)$ for all odd $n$, and nothing about even $n$"]),
    q(8, "NAT", 2, "What is the smallest $n_0$ such that $2^n > n^3$ for **all** integers $n \\ge n_0$?", 10,
      ["$2^9 = 512 < 729 = 9^3$, so $n_0 \\ge 10$.", "$2^{10} = 1024 > 1000$.", "Step: $2^{k+1} > 2k^3$, and $2k^3 \\ge (k+1)^3$ once $\\left(1 + \\frac1k\\right)^3 \\le 2$, which holds for $k \\ge 4$."],
      "The base must be a true case from which the step carries.", [(1, "$2 > 1$ is true, but the inequality fails for 2 to 9."), (4, "The step works from 4 on, but the statement is false there.")], ["ex-in-power", "trick-induction"]),
    q(9, "MSQ", 2, "$S$ is uncountable and $C \\subseteq S$ is countable. Which must be true? (Select all that apply.)", ["A", "C"],
      ["A: if $S - C$ were countable, then $S = (S - C) \\cup C$ would be countable.", "B is the opposite of A.", "C: $C \\subseteq S$, so $S \\cup C = S$, which is uncountable.",
       "D: $C$ itself is a countable subset."],
      "Taking away something countable changes nothing.", [("B", "Then $S$ would be countable."), ("D", "Every set has countable subsets, such as $\\varnothing$.")], ["ex-un-irrational", "countable-rules"],
      ["$S - C$ is uncountable", "$S - C$ is countable", "$S \\cup C$ is uncountable", "Every infinite subset of $S$ is uncountable"]),
    q(10, "MCQ", 1, "You want to prove by **contradiction**: ‘if $n^2$ is a multiple of 3, then $n$ is a multiple of 3’. What do you assume?", "A",
      ["The opposite of ‘if $P$ then $Q$’ is ‘$P$ and not $Q$’.", "So assume that $n^2$ is a multiple of 3 and $n$ is not, and look for a clash.", "With $n = 3k \\pm 1$, $n^2 = 9k^2 \\pm 6k + 1$ leaves remainder 1."],
      "Not (P → Q) is P and not Q.", [("B", "That is the converse, another statement."), ("C", "That assumes what is to be proved."), ("D", "That is the start of a proof of the other direction.")],
      ["methods", "ex-pr-root"], ["$n^2$ is a multiple of 3 and $n$ is not", "if $n$ is a multiple of 3, then $n^2$ is", "$n$ is a multiple of 3", "$n^2$ is not a multiple of 3"]),
]

if __name__ == "__main__":
    print(dmlib.put_practice(3, QS), "practice questions in chapter 3")
