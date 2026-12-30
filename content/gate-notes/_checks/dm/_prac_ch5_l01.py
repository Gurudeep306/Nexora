"""Practice questions for dm/05-algebraic-structures/01-binary-operations (our own). Every answer is re-derived in l5_01_operations.py.

    python3 content/gate-notes/_checks/dm/_prac_ch5_l01.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("05-01")
QS = [
    q(1, "NAT", 1, "On the integers let $a * b = a + b + 7$. What is the identity?", -7,
      ["Solve $a * e = a$: $a + e + 7 = a$, so $e = -7$.", "It does not depend on $a$, it is an integer, and the rule is commutative, so the other side works too."], "Solve for the identity.", [(0, "$a * 0 = a + 7$ changes $a$."), (7, "The sign: $e + 7$ must be 0.")], ["trick-solve-identity"]),
    q(2, "MCQ", 1, "Which of these operations on the positive integers is associative, but not commutative?", "C",
      ["A: both. The gcd of three numbers does not depend on grouping or order.", "B: $a + 2b$ gives $x^2 = x$, but $y^2 = 4 \\ne 2$: not associative.", "C: both groupings give the last element $c$. And $a * b = b \\ne a = b * a$.", "D: $2^{(1^2)} = 2$ and $(2^1)^2 = 4$: not associative."],
      "‘The right one wins’ is the standard example.", [("A", "gcd is commutative."), ("B", "Not associative."), ("D", "Not associative.")], ["four-cases", "trick-assoc"],
      ["$a * b = \\gcd(a, b)$", "$a * b = a + 2b$", "$a * b = b$", "$a * b = a^b$"]),
    q(3, "NAT", 1, "How many commutative operations are there on a set with 2 elements?", 8,
      ["The two cells on the diagonal are free, and the other two must agree.", "$2^3 = 8$."], "Count the free cells: $n(n+1)/2$.", [(16, "All operations: $2^4$."), (4, "Only the diagonal.")], ["ex-op-count", "ex-br-matrix"]),
    q(4, "MSQ", 2, "Let $S$ be the set of all subsets of $\\{1, 2, 3\\}$. Which statements are true? (Select all that apply.)", ["A", "C"],
      ["A: the union with $\\varnothing$ changes nothing, and $\\cup$ is associative.", "B: $\\{1\\} \\cup X = \\varnothing$ is impossible, so $\\{1\\}$ has no inverse.", "C: $A \\cap \\{1, 2, 3\\} = A$.", "D: $A - \\varnothing = A$, but $\\varnothing - A = \\varnothing$. And $-$ is not associative."],
      "Two monoids on the same set, with different identities.", [("B", "Only $\\varnothing$ has an inverse."), ("D", "The identity works from one side only.")], ["famous-monoids", "trap-one-side"],
      ["$(S, \\cup)$ is a monoid.", "$(S, \\cup)$ is a group.", "The identity of $(S, \\cap)$ is $\\{1, 2, 3\\}$.", "$(S, -)$ with the set difference is a monoid."]),
    q(5, "NAT", 2, "On $\\{0, 1, \\dots, 11\\}$ with multiplication modulo 12, how many elements have an inverse?", 4,
      ["The identity is 1. $a$ has an inverse exactly if it shares no factor with 12.", "These are $1, 5, 7, 11$. Each is its own inverse: $25 = 24 + 1$, $49 = 48 + 1$, $121 = 120 + 1$."], "In a monoid the elements with an inverse form a group.", [(11, "All except 0. But $2 \\cdot 6 = 0$, so 2 has none."), (5, "The primes up to 11: 2 and 3 divide 12, and 1 is missing.")], ["units-monoid", "laws-def"]),
    q(6, "MCQ", 2, "On the real numbers let $a * b = \\sqrt[3]{a^3 + b^3}$. Then the reals with $*$ form", "D",
      ["$(a * b)^3 = a^3 + b^3$. So the cubes are added.", "Both groupings give $\\sqrt[3]{a^3 + b^3 + c^3}$: associative.", "Identity 0, and the inverse of $a$ is $-a$. Commutative as well."],
      "It is addition in disguise.", [("A", "It is associative."), ("B", "0 is an identity."), ("C", "$-a$ is an inverse for every real $a$.")], ["ex-op-hidden", "ladder"],
      ["no semigroup", "a semigroup, but no monoid", "a monoid, but no group", "an abelian group"]),
    q(7, "MSQ", 2, "On the positive integers let $a * b = \\min(a, b)$ and $a \\circ b = a + b$. Which statements are true? (Select all that apply.)", ["A", "B"],
      ["A: both sides are the smallest of the three.", "B: $a + \\min(b, c) = \\min(a + b, a + c)$.", "C: $\\min(1, 1 + 1) = 1$, but $\\min(1, 1) + \\min(1, 1) = 2$.", "D: $\\min(a, e) = a$ for all $a$ needs a greatest positive integer."],
      "$+$ spreads over min, but min does not spread over $+$.", [("C", "Take $a = b = c = 1$."), ("D", "There is no greatest positive integer.")], ["distributive-ops", "ex-op-max"],
      ["$*$ is associative.", "$\\circ$ is distributive over $*$.", "$*$ is distributive over $\\circ$.", "$*$ has an identity."]),
    q(8, "NAT", 2, "In a semigroup $\\{x, y, z\\}$ we know $x * x = y$ and $x * y = z$. If $x * z = x$, which exponent $k$ with $1 \\le k \\le 3$ gives $z * z = x^k$?", 3,
      ["$y = x^2$, $z = x * x^2 = x^3$, and $x * z = x^4 = x$.", "$z * z = x^6 = x^4 * x^2 = x * x^2 = x^3$."], "In a semigroup the powers of one element may be regrouped freely.", [(1, "That is $x * z$."), (2, "$x^6$ with $x^4 = x$ is $x^3$, not $x^2$.")], ["general-assoc", "check-power"]),
    q(9, "NAT", 2, "How many functions $f: \\{1, 2, 3, 4\\} \\to \\{1, 2, 3, 4\\}$ satisfy $f \\circ f = f$?", 41,
      ["Choose the $k$ values that $f$ takes; each is sent to itself.", "Send the other $4 - k$ elements to any of the $k$ values: $\\binom{4}{k} k^{4 - k}$.", "$4 \\cdot 1 + 6 \\cdot 4 + 4 \\cdot 3 + 1 = 41$."], "An idempotent function leaves its values fixed.", [(24, "The bijections. Only one of them is idempotent."), (256, "All functions.")], ["ex-sg-functions"]),
    q(10, "MCQ", 2, "$\\Sigma = \\{0, 1\\}$. In the monoid $\\Sigma^*$ under concatenation, which statement is false?", "B",
      ["A: from $uv = uw$ remove the front part $u$: $v = w$.", "B: $u = 01$, $v = 0101$ commute: both products are $010101$.", "C: the length of a product is the sum of the lengths, so only $\\varepsilon\\varepsilon = \\varepsilon$.", "D: $\\varepsilon$ is an even string, and lengths add, so the part is closed."],
      "Strings can be cancelled, although they have no inverses.", [("A", "True: strings can be cancelled."), ("C", "True: lengths add."), ("D", "True: closed, and it holds the identity.")], ["famous-monoids", "general-assoc"],
      ["If $uv = uw$, then $v = w$.", "If $uv = vu$, then $u = v$, or one of them is $\\varepsilon$.", "If $uv = \\varepsilon$, then $u = v = \\varepsilon$.", "The strings of even length form a monoid under concatenation."]),
]

if __name__ == "__main__":
    print(dmlib.put_practice(5, QS), "practice questions in chapter 5")
