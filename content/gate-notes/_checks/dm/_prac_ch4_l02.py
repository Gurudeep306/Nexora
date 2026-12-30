"""Practice questions for dm/04-posets-lattices/02-lattices (our own). Every answer is re-derived in l4_02_lattices.py.

    python3 content/gate-notes/_checks/dm/_prac_ch4_l02.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("04-02")
QS = [
    q(1, "NAT", 1, "In the lattice of the divisors of 180 under ‘divides’, what is $(12 \\vee 18) \\wedge 60$?", 12,
      ["Join is lcm: $\\operatorname{lcm}(12, 18) = 36$.", "Meet is gcd: $\\gcd(36, 60) = 12$."], "Join is lcm, meet is gcd.", [(180, "$\\operatorname{lcm}(36, 60)$: join instead of meet."), (6, "$\\gcd(12, 18)$ first: meet instead of join.")], ["famous-lattices", "divisor-lattice"]),
    q(2, "MCQ", 1, "Which of these sets is a lattice under ‘divides’?", "C",
      ["A: 4 and 6 have no common multiple in the set.", "B: 2 and 3 have the upper bounds 12 and 18, and neither divides the other.", "C: only 2 and 3 cannot be compared: join 6, meet 1. A lattice.", "D: 2 and 3 have no common divisor in the set."],
      "Test only the pairs that cannot be compared.", [("A", "No upper bound of 4 and 6."), ("B", "Two nearest upper bounds."), ("D", "No lower bound of 2 and 3.")], ["lattice-def", "trap-crossing", "ex-lat-gcd"],
      ["$\\{1, 2, 4, 6\\}$", "$\\{1, 2, 3, 12, 18, 36\\}$", "$\\{1, 2, 3, 6, 12\\}$", "$\\{2, 3, 6, 12\\}$"]),
    q(3, "NAT", 1, "How many elements of the lattice of the divisors of 36 have a complement?", 4,
      ["$36 = 2^2 \\cdot 3^2$. Each exponent must be 0 or 2, never 1.", "$2 \\cdot 2 = 4$: the divisors 1, 4, 9, 36."], "An exponent strictly between 0 and its greatest value leaves no partner.", [(9, "All divisors. But 2, for example, has none."), (2, "Only 0 and 1 of the lattice. 4 and 9 are partners too.")], ["boolean-lattices", "ex-comp-some"]),
    q(4, "MSQ", 2, "Which of these lattices of divisors are Boolean? (Select all that apply.)", ["A", "D"],
      ["A: $105 = 3 \\cdot 5 \\cdot 7$ is square-free.", "B: $24 = 2^3 \\cdot 3$ is not, although it has 8 divisors.", "C: $27 = 3^3$ gives a chain of 4.", "D: $26 = 2 \\cdot 13$ is square-free."],
      "$D_n$ is Boolean exactly when $n$ is square-free.", [("B", "8 divisors, but 2 has no complement."), ("C", "4 divisors, but 3 has no complement.")], ["boolean-lattices", "trap-power-of-two"],
      ["$D_{105}$", "$D_{24}$", "$D_{27}$", "$D_{26}$"]),
    q(5, "MCQ", 2, "In a bounded lattice, the element $a$ has the two different complements $b$ and $c$. Then the lattice", "B",
      ["In a distributive lattice complements are unique.", "Here there are two, so the lattice is not distributive, and a Boolean lattice would be distributive."],
      "Two complements of one element rule out the distributive law.", [("A", "In a Boolean lattice each element has exactly one."), ("C", "A chain has complements only for 0 and 1."), ("D", "The diamond is an example.")], ["trick-two-complements"],
      ["is Boolean", "is not distributive", "is a chain", "cannot exist"]),
    q(6, "NAT", 2, "A lattice consists of 0, 1 and four points in the middle, no two of which can be compared. For how many ordered triples $(x, y, z)$ does $x \\vee (y \\wedge z) = (x \\vee y) \\wedge (x \\vee z)$ fail?", 24,
      ["As in the diamond, only three different middle points can fail.", "They do fail: left $x$, right 1.", "$4 \\cdot 3 \\cdot 2 = 24$."], "Count the ordered triples of different middle points.", [(6, "The count for three middle points."), (4, "Unordered choices of three points. The triples are ordered.")], ["ex-dist-count", "forbidden-shapes"]),
    q(7, "MSQ", 2, "Which statements hold in every lattice? (Select all that apply.)", ["A", "B", "D"],
      ["A: absorption.", "B: $a \\wedge b \\le a \\le a \\vee b$.", "C: the distributive law. It fails in the diamond.", "D: $a \\vee b = b$ says that $b$ is an upper bound of $a$, so $a \\le b$ and the meet is $a$."],
      "Idempotent, commutative, associative and absorption are free; distributive is not.", [("C", "Not in the diamond or the pentagon.")], ["lattice-laws", "distributive-def"],
      ["$a \\wedge (a \\vee b) = a$", "$a \\wedge b \\le a \\vee b$", "$a \\wedge (b \\vee c) = (a \\wedge b) \\vee (a \\wedge c)$", "If $a \\vee b = b$, then $a \\wedge b = a$"]),
    q(8, "NAT", 2, "$S = \\{\\{1\\}, \\{2\\}, \\{3\\}, \\{1, 2, 3\\}\\}$ is ordered by $\\subseteq$. What is the smallest number of subsets of $\\{1, 2, 3\\}$ that must be added to $S$ to make it a lattice?", 1,
      ["Joins: any two of the small sets have only $\\{1, 2, 3\\}$ above them. That is fine.", "Meets: they have nothing below them. Add $\\varnothing$.", "Now it is the diamond, a lattice."], "The join need not be the union. It is the least bound that is in the set.", [(4, "$\\varnothing$ and the three pairs give $P(\\{1, 2, 3\\})$, but the pairs are not needed."), (0, "$\\{1\\}$ and $\\{2\\}$ have no lower bound.")], ["ex-lat-repair", "lattice-def"]),
    q(9, "NAT", 2, "$F$ is the set of all functions from $\\{1, 2, 3\\}$ to $\\{0, 1, 2\\}$ with $f \\le g$ if $f(x) \\le g(x)$ for every $x$. How many elements of this lattice have a complement?", 8,
      ["At each place join is the maximum and meet the minimum.", "A partner needs maximum 2 and minimum 0 at each place, so $f(x)$ is 0 or 2.", "$2^3 = 8$."], "Work place by place: the value 1 has no partner in the chain $0, 1, 2$.", [(27, "All functions. Those with a value 1 have no partner."), (2, "Only the least and the greatest function.")], ["ex-lat-functions", "ex-comp-some"]),
    q(10, "MCQ", 2, "A finite lattice $L$ has 0, 1 and exactly the middle points $a, b, c$, with $a < b$, and $c$ comparable to neither. $L$ is", "D",
      ["Draw it: $0 < a < b < 1$ on one side, $0 < c < 1$ on the other. That is the pentagon.", "Complements: $a$ and $b$ have $c$, and $c$ has both. So it is complemented.", "$c$ has two complements, so it is not distributive."],
      "The pentagon: complemented, not distributive.", [("A", "Boolean needs $2^k$ elements, and 5 is not."), ("B", "$c$ has two complements."), ("C", "Each element has a complement.")], ["forbidden-shapes", "complement-def", "ex-comp-classify"],
      ["Boolean", "distributive, but not complemented", "neither distributive nor complemented", "complemented, but not distributive"]),
]

if __name__ == "__main__":
    print(dmlib.put_practice(4, QS), "practice questions in chapter 4")
