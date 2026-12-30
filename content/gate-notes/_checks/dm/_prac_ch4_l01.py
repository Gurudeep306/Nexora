"""Practice questions for dm/04-posets-lattices/01-posets-hasse (our own). Every answer is re-derived in l4_01_posets.py.

    python3 content/gate-notes/_checks/dm/_prac_ch4_l01.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("04-01")
QS = [
    q(1, "NAT", 1, "How many lines does the Hasse diagram of the divisors of 24 under ‘divides’ have?", 10,
      ["The divisors are $2^i 3^j$ with $i \\le 3$ and $j \\le 1$: a grid of 4 by 2 points.", "Lines that add a 2: $3 \\cdot 2 = 6$. Lines that add a 3: $4 \\cdot 1 = 4$.", "$6 + 4 = 10$."],
      "A line multiplies by one prime.", [(30, "All pairs of the order, loops included: $10 \\cdot 3$."), (7, "One path through the eight divisors. The order is no chain.")], ["covers-def", "trick-count-lines"]),
    q(2, "MCQ", 1, "Which of these relations on the integers is a partial order?", "B",
      ["A: $0 \\cdot 0 = 0$, so 0 has no loop.", "B: $a = b$, or $a + 1 < b$. Loops are there, and never both directions. Two steps: $a + 1 < b$ and $b + 1 < c$ give $a + 1 < c$. A partial order.",
       "C: $1$ and $-1$ stand before each other.", "D: $a < b$ has no loops."],
      "Test the loop first, then look for two different elements that stand before each other.",
      [("A", "The loop at 0 is missing."), ("C", "$1^2 \\le (-1)^2$ and back: not antisymmetric."), ("D", "Not reflexive.")], ["poset-def", "trap-strict"],
      ["$a\\,R\\,b$ if $a \\cdot b > 0$", "$a\\,R\\,b$ if $a = b$ or $a + 1 < b$", "$a\\,R\\,b$ if $a^2 \\le b^2$", "$a\\,R\\,b$ if $a < b$"]),
    q(3, "NAT", 1, "How many total orders on $\\{a, b, c, d, e\\}$ contain the partial order given by $a < b$, $a < c$, $a < d$, $a < e$?", 24,
      ["$a$ must come first.", "The other four are free: $4! = 24$."], "A bottom element takes the first place, the rest is free.", [(120, "All $5!$ lines. $a$ is not free."), (5, "The number of elements, not of lines.")], ["count-lines", "trick-last"]),
    q(4, "MSQ", 2, "In a finite poset with at least two elements, which statements are always true? (Select all that apply.)", ["A", "D"],
      ["A: walk down from any element; the walk ends at a minimal one.", "B: two elements that cannot be compared are both minimal, and none is least.", "C: such a pair shows this too: both are minimal and maximal, and nothing is comparable.",
       "D: a walk down from any element ends at the only minimal one, so it lies below all."],
      "Minimal elements always exist. A least one exists exactly when there is only one minimal element.", [("B", "Minimal does not mean least."), ("C", "In an antichain each element is both.")], ["extreme-facts", "trap-minimal"],
      ["There is a minimal element.", "There is a least element.", "No element is minimal and maximal at the same time.", "If there is only one minimal element, it is the least one."]),
    q(5, "NAT", 2, "How many elements does the longest chain in $(P(S), \\subseteq)$ have for $|S| = 9$?", 10,
      ["In a chain all sets have different sizes.", "The sizes are $0, 1, \\dots, 9$: at most 10 sets, and adding one element at a time reaches 10."],
      "A chain climbs one level at a time.", [(9, "The empty set was forgotten."), (512, "The number of all subsets.")], ["trick-chain-size", "ex-chain-family"]),
    q(6, "MCQ", 2, "Pairs of integers are ordered like words in a dictionary: $(a, b) \\le (c, d)$ if $a < c$, or if $a = c$ and $b \\le d$. This relation is", "D",
      ["Loop: $a = a$ and $b \\le b$.", "Two different pairs differ in the first place, or have the same first and differ in the second. In both cases exactly one of them is smaller.", "So any two can be compared, and only one way round: a total order."],
      "The first difference decides.", [("A", "The second part of the rule gives the loops."), ("B", "Every two pairs can be compared."), ("C", "Two different pairs never stand before each other.")], ["famous-orders", "poset-def"],
      ["not reflexive", "a partial order that is not total", "an equivalence relation", "a total order"]),
    q(7, "NAT", 2, "How many total orders contain $a < b < c$ and $x < y$ on $\\{a, b, c, x, y\\}$?", 10,
      ["Two separate chains with 3 and 2 elements.", "Choose the places of $x$ and $y$: $\\binom{5}{2} = 10$."], "A line is fixed when the places of one chain are known.", [(12, "$3! \\cdot 2!$ orders the elements inside the chains, but their order is given."), (120, "All lines, with no rule.")], ["count-lines", "proof-count-lines"]),
    q(8, "MCQ", 2, "Tasks 1 to 20 are given. Task $a$ must be finished before task $b$ when $a$ divides $b$ and $a \\ne b$. Each task takes one hour and there are enough workers. How many hours are needed?", "C",
      ["Tasks of the same hour form an antichain, so we need the fewest antichains.", "That is the longest chain: $1, 2, 4, 8, 16$ has 5 elements, and 6 would need at least $2^5 = 32$."],
      "The number of layers is the length of the longest chain.", [("A", "4 is right only up to 15."), ("B", "That is the largest antichain, the number of workers."), ("D", "One worker would need 20 hours.")], ["mirsky", "ex-chain-layers"],
      ["4", "10", "5", "20"]),
    q(9, "MSQ", 2, "Consider $T = \\{4, 6, 10\\}$ in $\\{1, 2, \\dots, 100\\}$ under ‘divides’. Which statements are true? (Select all that apply.)", ["B", "C"],
      ["$\\operatorname{lcm}(4, 6, 10) = 60$, and 120 is too large: 60 is the only upper bound, so it is the least one.", "$\\gcd(4, 6, 10) = 2$: the lower bounds are 1 and 2, and the greatest is 2.",
       "A: 2 is a lower bound, but not an element of $T$.", "D: 4, 6 and 10 do not divide each other, so $T$ has three minimal elements."],
      "Bounds may lie outside the part.", [("A", "The least element must belong to $T$."), ("D", "None of the three divides another.")], ["extreme-def", "ex-ext-bounds"],
      ["$T$ has the least element 2.", "$T$ has exactly one upper bound.", "The greatest lower bound of $T$ is 2.", "$T$ has exactly one minimal element."]),
    q(10, "NAT", 2, "A Hasse diagram consists of a bottom $0$, above it $a$ and $b$, above both of these $c$ and $d$ (each of $c, d$ covers both $a$ and $b$), and a top $1$. How many pairs $(x, y)$ with $x \\le y$ does the order have, loops included?", 19,
      ["Loops: 6.", "0 stands below the other five: 5. All others except 0 stand below 1: $a, b, c, d$ give 4.", "$a$ and $b$ each stand below $c$ and $d$: 4. And $6 + 5 + 4 + 4 = 19$."], "Put back the loops and the short cuts.", [(8, "The lines alone."), (14, "Lines and loops, without the short cuts.")], ["covers-def", "ex-hasse-back"]),
]

if __name__ == "__main__":
    print(dmlib.put_practice(4, QS), "practice questions in chapter 4")
