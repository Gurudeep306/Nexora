"""Practice questions for dm/05-algebraic-structures/04-modular-rings-fields (our own). Every answer is re-derived in l5_04_modular.py.

    python3 content/gate-notes/_checks/dm/_prac_ch5_l04.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("05-04")
QS = [
    q(1, "NAT", 1, "What is $2^{100}$ modulo 7?", 2,
      ["$2^3 = 8 \\equiv 1$.", "$100 = 3 \\cdot 33 + 1$, so $2^{100} \\equiv 2$."], "Find the length of the circle.", [(1, "$100$ is not a multiple of 3."), (4, "That would be exponent 2: $100 \\equiv 2$ modulo 7, but the exponent does not run modulo 7.")], ["trick-power", "trap-exponent"]),
    q(2, "NAT", 1, "What is the inverse of 9 modulo 31?", 7,
      ["Look for $1 + 31k$ that 9 divides: $32, 63 = 9 \\cdot 7$."], "Find $1 + kn$ that $a$ divides.", [(22, "That is $-9$, the inverse for addition."), (24, "$9 \\cdot 24 = 216 \\equiv 30 \\equiv -1$. The sign is wrong.")], ["trick-euclid"]),
    q(3, "MCQ", 1, "Which of these is a field?", "C",
      ["$\\mathbb{Z}_n$ is a field exactly if $n$ is prime.", "$51 = 3 \\cdot 17$, $57 = 3 \\cdot 19$ and $49 = 7 \\cdot 7$. $53$ is prime."], "Prime modulus.", [("A", "$3 \\cdot 17 = 0$."), ("B", "$7 \\cdot 7 = 0$. The field with 49 elements is another one."), ("D", "$3 \\cdot 19 = 0$.")], ["field-facts", "trap-four"],
      ["$\\mathbb{Z}_{51}$", "$\\mathbb{Z}_{49}$", "$\\mathbb{Z}_{53}$", "$\\mathbb{Z}_{57}$"]),
    q(4, "NAT", 1, "How many solutions does $10x \\equiv 15 \\pmod{25}$ have among $0, 1, \\dots, 24$?", 5,
      ["$\\gcd(10, 25) = 5$ divides 15, so there are 5 solutions.", "$2x \\equiv 3 \\pmod 5$ gives $x \\equiv 4$: $4, 9, 14, 19, 24$."], "$\\gcd(a, n)$ solutions if it divides $b$.", [(1, "Only right if $a$ and $n$ share no factor."), (0, "5 divides 15, so solutions exist.")], ["inverse-mod", "ex-md-linear"]),
    q(5, "NAT", 2, "What is $17^{2027}$ modulo 23?", 14,
      ["Fermat: exponent modulo 22. $2027 = 22 \\cdot 92 + 3$.", "$17 \\equiv -6$, and $(-6)^3 = -216$.", "$-216 + 230 = 14$."], "Base modulo $p$, exponent modulo $p - 1$.", [(9, "A sign was lost: $216 \\equiv 9$."), (17, "Exponent 1 instead of 3.")], ["trick-power"]),
    q(6, "MSQ", 2, "Which statements about $\\mathbb{Z}_{15}$ with $+$ and $\\times$ are true? (Select all that apply.)", ["A", "B", "D"],
      ["A: $+$ and $\\times$ modulo $n$ always give a commutative ring with 1.", "B: $5 \\cdot 6 = 30 \\equiv 0$.", "C: $\\varphi(15) = 8$, not 14.", "D: $1, 4, 11, 14$ all have square 1."], "Units, zero divisors and roots in a ring that is no field.", [("C", "3, 5, 6, 9, 10 and 12 have no inverse.")], ["field-facts", "ex-rf-count", "ex-rf-solutions"],
      ["It is a commutative ring with 1.", "5 is a zero divisor.", "Every element except 0 has an inverse.", "$x^2 = 1$ has exactly 4 solutions."]),
    q(7, "NAT", 2, "What is the order of 2 modulo 31, the smallest $k \\ge 1$ with $2^k \\equiv 1$?", 5,
      ["$2^5 = 32 \\equiv 1$. Smaller powers are 2, 4, 8, 16.", "And 5 divides 30."], "Test the divisors of $p - 1$.", [(30, "Fermat gives an exponent that works, not the smallest one."), (15, "$2^{15} \\equiv 1$ as well, but 5 is smaller.")], ["trick-order"]),
    q(8, "MCQ", 2, "Which set of real numbers, with ordinary $+$ and $\\times$, is an integral domain but not a field?", "B",
      ["A: closed under $+$ and $\\times$, but it contains no 1.", "B: a commutative ring with 1. Real numbers have no zero divisors. But $\\frac12$ is missing, so 2 has no inverse.", "C: this is a field; $\\frac{1}{a + b\\sqrt3}$ has the same form.", "D: $1$ has no negative, so it is not even a ring."], "Domain: a commutative ring with 1 and without zero divisors.", [("A", "The 1 is missing."), ("C", "It is a field."), ("D", "It is no ring.")], ["ring-ladder", "ex-rf-sqrt"],
      ["the multiples of 3", "$\\{a + b\\sqrt3 \\mid a, b \\text{ integers}\\}$", "$\\{a + b\\sqrt3 \\mid a, b \\text{ rational}\\}$", "the non-negative rational numbers"]),
    q(9, "NAT", 2, "What is the smallest positive integer that leaves 3 modulo 8, 4 modulo 9?", 67,
      ["Both remainders are 5 less than the modulus: $3 = 8 - 5$ and $4 = 9 - 5$.", "So $x + 5$ is a multiple of 8 and of 9, that is, of 72.", "$72 - 5 = 67$."], "Exactly one number below $8 \\cdot 9$ fits.", [(11, "Fits modulo 8, but leaves 2 modulo 9."), (13, "Fits modulo 9, but leaves 5 modulo 8.")], ["ex-md-crt"]),
    q(10, "MSQ", 2, "Which of these numbers can be the number of elements of a field? (Select all that apply.)", ["A", "C", "D"],
      ["Finite fields have $p^k$ elements.", "$16 = 2^4$, $27 = 3^3$, $25 = 5^2$.", "$12 = 2^2 \\cdot 3$ has two different primes."], "A power of one prime.", [("B", "Two different primes divide 12.")], ["field-facts", "trap-four"],
      ["16", "12", "27", "25"]),
]

if __name__ == "__main__":
    print(dmlib.put_practice(5, QS), "practice questions in chapter 5")
