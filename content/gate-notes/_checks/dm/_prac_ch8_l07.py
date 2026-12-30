"""Practice questions for dm/08-graph-theory/07-colouring (our own). Every answer is re-derived in l8_07_colouring.py.

    python3 content/gate-notes/_checks/dm/_prac_ch8_l07.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("08-07")
QS = [
    q(1, "NAT", 1, "What is the chromatic number of a wheel whose rim is a cycle of 7 vertices?", 4,
      ["The rim is an odd cycle: 3 colours.", "The hub is adjacent to all of them: a fourth."], "Rim, plus one colour for the hub.", [(3, "The hub sees all three colours of the rim."), (8, "That is the number of vertices.")], ["chi-table", "ex-ch-table"]),
    q(2, "MCQ", 1, "What is the chromatic number of the **complement** of $K_{3,4}$?", "C",
      ["The complement consists of $K_3$ and $K_4$, not joined.", "The colours can be used again: $\\max(3, 4) = 4$."], "For separate pieces take the largest $\\chi$, not the sum.", [("A", "That is $\\chi$ of $K_{3,4}$ itself."), ("B", "$K_4$ needs four."), ("D", "The two pieces may use the same colours.")], ["chi-table", "ex-ch-complement"],
      ["2", "3", "4", "7"]),
    q(3, "NAT", 1, "Nine teams play everybody against everybody once. A team plays at most one game a day. How many days are needed at least?", 9,
      ["One day has at most 4 games.", "$\\binom{9}{2} = 36$ games, so at least 9 days, and 9 are enough."], "$\\chi'(K_n) = n$ for odd $n$.", [(8, "Every team has 8 games, but every day one team must rest."), (36, "Games on the same day are allowed.")], ["vizing", "check-days"]),
    q(4, "MCQ", 1, "Which graph can be coloured with 2 colours?", "B",
      ["A: it has cycles of length 5.", "B: colour by the parity of the number of ones.", "C: hub and two neighbours on the rim form a triangle.", "D: it has triangles, for example 1, 3, 5."], "Two colours = no odd cycle.", [("A", "Its shortest cycle has length 5, which is odd."), ("C", "Every wheel has triangles."), ("D", "Three vertices of $C_7$ that are pairwise not neighbours form a triangle.")], ["bipartite-odd"],
      ["the Petersen graph", "the cube $Q_5$", "the wheel with 6 spokes", "the complement of $C_7$"]),
    q(5, "NAT", 2, "In how many ways can the vertices of a path with 4 vertices be properly coloured with 3 given colours?", 24,
      ["The first vertex: 3 ways. Each next one: 2 ways.", "$3 \\cdot 2^3 = 24$."], "Tree: $k(k-1)^{n-1}$.", [(18, "That is for the cycle $C_4$."), (81, "$3^4$ ignores the edges.")], ["poly-def"]),
    q(6, "MSQ", 2, "$G$ has chromatic number 5. Which statements are certain? (Select all that apply.)", ["A", "C", "D"],
      ["A: at least one edge between any two colour classes: $\\binom{5}{2} = 10$.", "B: false; join $C_5$ with all vertices of a $K_2$: $\\chi = 5$, but the largest clique has 4 vertices.", "C: with all degrees at most 3, four colours would do.", "D: without odd cycles two colours would do."], "Many edges, large degree, odd cycles, but no need for a large clique.", [("B", "$\\chi$ can be larger than the largest clique.")], ["chi-bounds", "trick-false"],
      ["$G$ has at least 10 edges.", "$G$ contains $K_5$.", "$G$ has a vertex of degree at least 4.", "$G$ contains an odd cycle."]),
    q(7, "NAT", 2, "$G$ has the vertices $a_1, \\dots, a_5, b_1, \\dots, b_5$, and $a_i$ is adjacent to $b_j$ exactly if $i \\ne j$. Greedy colouring takes the vertices in the order $a_1, b_1, a_2, b_2, \\dots, a_5, b_5$. How many colours does it use?", 5,
      ["$a_1$ and $b_1$ are not adjacent: both get 1.", "$a_2$ sees $b_1$, $b_2$ sees $a_1$: both get 2. And so on.", "$a_5$ and $b_5$ see the colours 1 to 4: both get 5."], "Greedy can be far worse than $\\chi = 2$.", [(2, "That is the chromatic number. The order matters."), (10, "$a_i$ and $b_i$ share a colour.")], ["greedy-facts", "proof-greedy"]),
    q(8, "MCQ", 2, "A planar graph has 50 vertices. What is the largest size of an independent set that is **guaranteed**?", "D",
      ["Four colours: one class has at least $\\frac{50}{4} = 12.5$, so 13 vertices.", "More cannot be promised: 12 copies of $K_4$ and one $K_2$ have only $13$."], "$\\lceil n/4 \\rceil$ for planar graphs.", [("A", "$\\frac{n}{5}$ is what five colours give."), ("B", "Round up, not down: the classes hold 50 vertices together."), ("C", "$\\frac{n}{3}$ would need three colours.")], ["trick-planar", "ex-gr-cover"],
      ["10", "12", "17", "13"]),
    q(9, "NAT", 1, "What is the chromatic **index** of $K_{5,8}$ (colouring edges)?", 8,
      ["Bipartite: $\\chi' = \\Delta$ (König).", "The five vertices have degree 8."], "Bipartite: as many as the largest degree.", [(2, "That is the chromatic number."), (13, "That is the number of vertices.")], ["vizing", "ex-ed-timetable"]),
    q(10, "MCQ", 2, "A connected graph has 12 vertices and largest degree 4. What is the best general upper bound for its chromatic number?", "A",
      ["$K_5$ would be the only complete graph with degree 4, but it has 5 vertices. An odd cycle has degree 2.", "So Brooks' theorem applies: $\\chi \\le \\Delta = 4$. It is reached if the graph contains $K_4$."], "Brooks: $\\Delta$, except for complete graphs and odd cycles.", [("B", "$\\Delta + 1$ is true, but not the best."), ("C", "$K_4$ may be inside."), ("D", "The number of vertices is only the trivial bound.")], ["chi-bounds"],
      ["4", "5", "3", "12"]),
]
if __name__ == "__main__":
    print(dmlib.put_practice(8, QS), "questions in chapter 8")
