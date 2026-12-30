"""Practice questions for dm/05-algebraic-structures/03-subgroups-lagrange (our own). Every answer is re-derived in l5_03_subgroups.py.

    python3 content/gate-notes/_checks/dm/_prac_ch5_l03.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("05-03")
QS = [
    q(1, "NAT", 1, "A group has 99 elements. What is the largest possible size of a proper subgroup?", 33,
      ["The smallest prime factor of 99 is 3.", "$99 / 3 = 33$, and $\\mathbb{Z}_{99}$ has such a subgroup."], "Divide by the smallest prime factor.", [(9, "Divided by the largest prime factor, 11."), (49, "Half of 99 is no divisor.")], ["trick-largest"]),
    q(2, "NAT", 1, "How many generators does the cyclic group $\\mathbb{Z}_{30}$ have?", 8,
      ["$\\varphi(30) = 30 \\cdot \\frac12 \\cdot \\frac23 \\cdot \\frac45 = 8$.", "They are 1, 7, 11, 13, 17, 19, 23, 29."], "$\\varphi(n)$ generators.", [(10, "The primes below 30. But 2, 3 and 5 divide 30, and 1 is missing."), (29, "Only right if $n$ is prime.")], ["cyclic-facts", "trick-phi"]),
    q(3, "MCQ", 1, "Which set is **not** a subgroup of $\\mathbb{Z}_{12}$?", "D",
      ["$4 + 6 = 10$ is missing in D.", "The others are the multiples of 6, 4 and 3."], "Finite: closed is enough.", [("A", "$6 + 6 = 0$: closed."), ("B", "The multiples of 4."), ("C", "The multiples of 3.")], ["subgroup-test", "trap-union"],
      ["$\\{0, 6\\}$", "$\\{0, 4, 8\\}$", "$\\{0, 3, 6, 9\\}$", "$\\{0, 4, 6, 8\\}$"]),
    q(4, "NAT", 1, "How many subgroups does $\\mathbb{Z}_{36}$ have?", 9,
      ["One for each divisor. $36 = 2^2 \\cdot 3^2$ has $3 \\cdot 3 = 9$ divisors."], "Exactly one subgroup for each divisor of $n$.", [(12, "That is $\\varphi(36)$, the number of generators."), (7, "The group itself and $\\{0\\}$ were left out.")], ["cyclic-facts"]),
    q(5, "MSQ", 2, "$G$ is a group with 21 elements. Which statements are always true? (Select all that apply.)", ["B", "D"],
      ["A: there is a group with 21 elements that is not abelian, so it is not cyclic.", "B: the size is 3 or 7, both prime.", "C: 6 does not divide 21, so it never happens.", "D: $a^{21} = e$, so $a^{22} = a$."], "Sizes divide, primes are cyclic, $a^{|G|} = e$.", [("A", "21 is not a prime."), ("C", "By Lagrange an order divides 21.")], ["lagrange", "lagrange-consequences"],
      ["$G$ is cyclic.", "Every subgroup $H$ with $1 < |H| < 21$ is cyclic.", "$G$ has an element of order 6.", "$a^{22} = a$ for every $a \\in G$."]),
    q(6, "NAT", 2, "$H = \\{1, 16\\}$ is a subgroup of the numbers without a common factor with 17 under multiplication modulo 17. How many left cosets does $H$ have?", 8,
      ["17 is prime, so the group has 16 elements.", "$16 \\cdot 16 = 256 = 15 \\cdot 17 + 1$, so $H$ is closed.", "$16 / 2 = 8$."], "Number of cosets $= |G| / |H|$.", [(2, "That is the size of $H$."), (16, "That is the size of the group.")], ["lagrange", "coset-facts"]),
    q(7, "NAT", 2, "How many elements of order 6 does $\\mathbb{Z}_2 \\times \\mathbb{Z}_6$ have?", 6,
      ["The least common multiple of the two orders must be 6.", "Second place of order 6 (1 or 5), first place free: $2 \\cdot 2 = 4$.", "Second place of order 3 (2 or 4), first place of order 2: $2 \\cdot 1 = 2$.", "$4 + 2 = 6$."], "$\\varphi$ works only for cyclic groups; here count pairs.", [(2, "That is $\\varphi(6)$, right only for a cyclic group."), (4, "The pairs $(1, 2)$ and $(1, 4)$ were forgotten.")], ["trick-phi", "trap-abelian-cyclic"]),
    q(8, "NAT", 2, "How many different abelian groups with 72 elements are there, up to names?", 6,
      ["$72 = 2^3 \\cdot 3^2$.", "The exponent 3 has the sums $3, 2 + 1, 1 + 1 + 1$, and the exponent 2 has $2, 1 + 1$.", "$3 \\cdot 2 = 6$."], "Split each exponent into a sum.", [(12, "That is the number of divisors."), (5, "Adding 3 and 2 instead of multiplying.")], ["ex-cy-abelian4"]),
    q(9, "MCQ", 2, "$H$ and $K$ are subgroups of a finite group with $|H| = 15$ and $|K| = 28$. Then $H \\cup K$", "A",
      ["$|H \\cap K|$ divides 15 and 28, so it is 1.", "Neither contains the other. By the theorem the union is not a subgroup.", "It has $15 + 28 - 1 = 42$ elements."], "The common part divides both sizes.", [("B", "$e$ is counted twice."), ("C", "Neither contains the other."), ("D", "420 is the least size that $G$ can have, not the size of the union.")], ["intersection", "lagrange-consequences"],
      ["has 42 elements and is not a subgroup", "has 43 elements and is not a subgroup", "is a subgroup with 42 elements", "is a subgroup with 420 elements"]),
    q(10, "MSQ", 2, "Which of these groups are cyclic? (Select all that apply.)", ["A", "C"],
      ["A: $\\gcd(4, 9) = 1$, so $(1, 1)$ has order 36.", "B: $\\gcd(4, 6) = 2$, so no order is larger than 12.", "C: 5 is a generator modulo 6 because $5 \\cdot 5 = 1$ and the group is $\\{1, 5\\}$.", "D: $\\{1, 3, 5, 7\\}$, and all squares are 1."], "$\\mathbb{Z}_m \\times \\mathbb{Z}_n$ is cyclic exactly if $m$ and $n$ share no factor.", [("B", "24 elements, but the largest order is 12."), ("D", "This is the Klein four-group.")], ["trap-abelian-cyclic", "ex-cy-units"],
      ["$\\mathbb{Z}_4 \\times \\mathbb{Z}_9$", "$\\mathbb{Z}_4 \\times \\mathbb{Z}_6$", "the numbers without a common factor with 6, under multiplication modulo 6", "the numbers without a common factor with 8, under multiplication modulo 8"]),
]

if __name__ == "__main__":
    print(dmlib.put_practice(5, QS), "practice questions in chapter 5")
