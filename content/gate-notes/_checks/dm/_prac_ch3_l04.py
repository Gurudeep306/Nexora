"""Practice questions for dm/03-sets-relations-functions/04-functions (our own). Every answer is re-derived in l3_04_functions.py.

    python3 content/gate-notes/_checks/dm/_prac_ch3_l04.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("03-04")
QS = [
    q(1, "MCQ", 1, "Which function from the integers to the integers is one-to-one but **not** onto?", "B",
      ["B: $2a = 2b$ gives $a = b$, and no odd number is a value.", "A: every $y$ is the value of $y - 3$, so it is a bijection.", "C: $f(0) = f(1) = 0$.", "D: $f(1) = f(-1)$."],
      "Solve $f(x) = y$ and look whether $x$ is an integer.", [("A", "It is onto as well."), ("C", "It is onto and not one-to-one."), ("D", "It is neither.")],
      ["trick-tests", "ex-ty-numbers"], ["$f(x) = x + 3$", "$f(x) = 2x$", "$f(x) = \\lfloor x/2 \\rfloor$", "$f(x) = x^2$"]),
    q(2, "NAT", 1, "How many one-to-one functions are there from a set of 3 elements to a set of 5 elements?", 60,
      ["The first input has 5 values to choose from, the second 4, the third 3.", "$5 \\cdot 4 \\cdot 3 = 60$."], "Each value can be used once.",
      [(125, "That is $5^3$, all functions."), (10, "$\\binom{5}{3}$ chooses the values but does not hand them out.")], ["count-functions"]),
    q(3, "NAT", 2, "How many functions from a set of 6 elements to a set of 3 elements are onto?", 540,
      ["All: $3^6 = 729$.", "Miss a given value: $2^6 = 64$, three times: 192.", "Miss two given values: 1, three times: 3.", "$729 - 192 + 3 = 540$."],
      "Take away, then add back.", [(537, "The three constant functions were taken away twice and not added back."), (90, "$S(6, 3)$, without handing out the values.")], ["count-functions", "ex-cn-onto"]),
    q(4, "MSQ", 2, "$f : A \\to B$ is any function, $E, F \\subseteq A$ and $S, T \\subseteq B$. Which are **always** true? (Select all that apply.)", ["A", "C", "D"],
      ["A: an image keeps unions.", "B: with $f(1) = f(2)$, $E = \\{1\\}$, $F = \\{2\\}$ the left side is $\\{f(1)\\}$ and the right side is empty.",
       "C: $x$ is in the left side when $f(x) \\in S$ and $f(x) \\notin T$. The same on the right.", "D: every $x \\in E$ has its value in $f(E)$."],
      "Preimages keep everything, images only unions.", [("B", "Two arrows can meet.")], ["image-laws", "ex-im-cap"],
      ["$f(E \\cup F) = f(E) \\cup f(F)$", "$f(E - F) = f(E) - f(F)$", "$f^{-1}(S - T) = f^{-1}(S) - f^{-1}(T)$", "$E \\subseteq f^{-1}(f(E))$"]),
    q(5, "MCQ", 2, "$f : A \\to B$ is onto and $g \\circ f$ is one-to-one, with $g : B \\to C$. Which must be true?", "D",
      ["$g \\circ f$ one-to-one gives $f$ one-to-one. So $f$ is a bijection.", "Let $g(b) = g(b')$. Because $f$ is onto, $b = f(a)$ and $b' = f(a')$.", "Then $g(f(a)) = g(f(a'))$, so $a = a'$ and $b = b'$: $g$ is one-to-one.", "$C$ may have more points, so $g$ need not be onto."],
      "Onto lets you name every point of $B$ as a value of $f$.", [("A", "$C$ may be larger than the range."), ("B", "$f$ must be one-to-one."), ("C", "Onto is missing.")],
      ["after-laws", "proof-after"], ["$g$ is onto", "$f$ is not one-to-one", "$g$ is a bijection", "$g$ is one-to-one"]),
    q(6, "NAT", 2, "How many functions $f : \\{1, 2, 3, 4, 5\\} \\to \\{1, 2, 3, 4\\}$ satisfy $f(1) \\le f(2) \\le f(3) \\le f(4) \\le f(5)$?", 56,
      ["Such a function is fixed by how often each value occurs.", "Non-decreasing functions: $\\binom{n + m - 1}{m}$ with $m = 5$, $n = 4$.", "$\\binom{8}{5} = 56$."],
      "Add $i - 1$ to $f(i)$ and it becomes strictly increasing.", [(0, "Strictly increasing is impossible; here equal values are allowed."), (1024, "All functions, $4^5$.")], ["count-functions", "proof-count"]),
    q(7, "NAT", 2, "How many functions $f : \\{1, 2, 3, 4\\} \\to \\{1, 2, 3, 4\\}$ satisfy $f(f(x)) = x$ for all $x$?", 10,
      ["Such an $f$ consists of fixed points and swapped pairs.", "No pair: 1. One pair: $\\binom{4}{2} = 6$. Two pairs: 3.", "$1 + 6 + 3 = 10$."],
      "Count the ways to pair up some of the points.", [(24, "All bijections."), (7, "The three functions with two swapped pairs are missing.")], ["ex-co-invol"]),
    q(8, "MCQ", 2, "$f(x, y) = (2x + y,\\ x + y)$ on pairs of integers. Then $f^{-1}(x, y)$ is", "A",
      ["$u = 2x + y$, $v = x + y$.", "Subtract: $u - v = x$.", "Then $y = v - x = 2v - u$.", "With the names changed back: $(x - y,\\ 2y - x)$."],
      "Solve two equations, then rename.", [("B", "The order of the two places is swapped."), ("C", "It gives $(3x + 4y, \\dots)$ when put into $f$, not $(x, y)$."), ("D", "There is no factor 2: the determinant is 1.")],
      ["trick-inverse", "ex-co-pairs"], ["$(x - y,\\ 2y - x)$", "$(2y - x,\\ x - y)$", "$(x + y,\\ x + 2y)$", "$\\left(\\frac{x - y}{2},\\ \\frac{2y - x}{2}\\right)$"]),
    q(9, "NAT", 2, "$|A| = 5$ and $|B| = 4$. How many functions from $A$ to $B$ are **not** onto?", 784,
      ["All: $4^5 = 1024$.", "Onto: $1024 - 4 \\cdot 243 + 6 \\cdot 32 - 4 \\cdot 1 = 240$.", "$1024 - 240 = 784$. Check: $S(5, 4) \\cdot 4! = 10 \\cdot 24 = 240$."],
      "Count the onto functions and subtract.", [(972, "$4 \\cdot 3^5$ counts functions that miss two values twice."), (240, "These are the onto functions.")], ["count-functions", "ex-cn-onto"]),
    q(10, "MSQ", 2, "$A$ is **finite** and $f : A \\to A$. Which conditions make sure that $f$ is a bijection? (Select all that apply.)", ["A", "B", "C"],
      ["A and B: for finite sets of equal size, one-to-one and onto come together.", "C: $f \\circ f$ is onto, so the last function, $f$, is onto, and A or B finishes.",
       "D: a constant function satisfies $f(f(x)) = f(x)$."],
      "Finite and equal size: one property gives the other.", [("D", "Take a constant function on two elements.")], ["finite-types", "after-laws"],
      ["$f$ is one-to-one", "$f$ is onto", "$f \\circ f$ is onto", "$f \\circ f = f$"]),
]

if __name__ == "__main__":
    print(dmlib.put_practice(3, QS), "practice questions in chapter 3")
