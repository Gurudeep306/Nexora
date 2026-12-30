"""Practice questions for dm/08-graph-theory/05-euler-hamilton (our own). Every answer is re-derived in l8_05_euler_hamilton.py.

    python3 content/gate-notes/_checks/dm/_prac_ch8_l05.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("08-05")
QS = [
    q(1, "NAT", 1, "You want to draw all edges of $K_8$, each exactly once. How many times must you put the pen down on the paper at least?", 4,
      ["All 8 degrees are 7: odd.", "Every stroke has two ends: $\\frac{8}{2} = 4$ strokes."], "$2k$ odd vertices need $k$ strokes.", [(8, "Each stroke takes care of two odd vertices."), (1, "One stroke works with at most two odd vertices.")], ["strokes", "ex-hi-strokes"]),
    q(2, "MCQ", 1, "Which graph has an Euler circuit?", "B",
      ["A: degree 5.", "B: degrees 6 and 4, connected.", "C: degree 3.", "D: degree 3."], "Connected and all degrees even.", [("A", "$K_n$ needs an odd $n$."), ("C", "All ten vertices are odd."), ("D", "$Q_n$ needs an even $n$.")], ["euler", "trick-euler"],
      ["$K_6$", "$K_{4,6}$", "the Petersen graph", "the cube $Q_3$"]),
    q(3, "NAT", 1, "How many Hamiltonian cycles does $K_6$ with labelled vertices have? (Direction and starting point do not count.)", 60,
      ["$\\frac{(6-1)!}{2} = \\frac{120}{2} = 60$."], "$\\frac{(n-1)!}{2}$.", [(120, "Both directions were counted."), (360, "$\\frac{6!}{2}$ counts every starting point.")], ["count-cycles"]),
    q(4, "MCQ", 1, "Which graph has **no** Hamiltonian cycle?", "C",
      ["A: equal sides, yes.", "B: the Gray code.", "C: sides of 4 and 5. A cycle would meet both sides equally often.", "D: 6 vertices of degree $3 = \\frac{6}{2}$: Dirac."], "A bipartite graph with unequal sides never has one.", [("A", "$K_{n,n}$ is Hamiltonian for $n \\ge 2$."), ("B", "Every cube from $Q_2$ on has one."), ("D", "It is the prism: walk round one triangle and back along the other.")], ["ham-necessary", "trick-ham"],
      ["$K_{4,4}$", "$Q_4$", "$K_{4,5}$", "the complement of $C_6$"]),
    q(5, "NAT", 2, "How many cycles of length 5 does $K_7$ with labelled vertices have?", 252,
      ["Choose the vertices: $\\binom{7}{5} = 21$.", "On five vertices: $\\frac{4!}{2} = 12$ cycles.", "$21 \\cdot 12 = 252$."], "Choose, then $\\frac{(k-1)!}{2}$.", [(504, "Both directions were counted."), (21, "Five vertices carry 12 different cycles, not one.")], ["count-cycles", "proof-count"]),
    q(6, "MSQ", 2, "Which statements are true for $K_n$ with every **odd** $n \\ge 3$? (Select all that apply.)", ["A", "B", "C"],
      ["A: all degrees $n - 1$ are even.", "B: go round through all vertices.", "C: $\\frac{n(n-1)}{2}$ edges, $n$ per cycle, and such a split always exists.", "D: with an odd number one vertex always stays alone."], "Odd $n$: even degrees, but no perfect pairing.", [("D", "Pairs use an even number of vertices.")], ["trick-euler", "trick-count", "ex-cc-days"],
      ["It has an Euler circuit.", "It has a Hamiltonian cycle.", "Its edges split into $\\frac{n-1}{2}$ Hamiltonian cycles.", "It has edges that pair up all vertices."]),
    q(7, "NAT", 2, "How many Hamiltonian cycles of $K_5$ do **not** use the edge between 1 and 2?", 6,
      ["All: $\\frac{4!}{2} = 12$.", "Through the edge: $(5 - 2)! = 6$.", "$12 - 6 = 6$."], "Through a given edge: $(n-2)!$.", [(12, "These are all of them."), (3, "That halves once too often.")], ["trick-count", "ex-cc-edge"]),
    q(8, "MCQ", 2, "Removing 3 vertices from a connected graph $G$ leaves 5 pieces. What follows?", "A",
      ["Cycle: at most 3 pieces would be allowed.", "Path: at most 4 would be allowed.", "So neither exists."], "$s$ removed: cycle at most $s$, path at most $s + 1$ pieces.", [("B", "For a path at most 4 pieces are allowed."), ("C", "Not certain: $K_{2,4}$ breaks into 4 pieces without its 2 vertices, and has an Euler circuit."), ("D", "It is connected by assumption.")], ["ham-necessary", "ex-ha-pieces"],
      ["$G$ has neither a Hamiltonian cycle nor a Hamiltonian path.", "$G$ has no Hamiltonian cycle, but it has a Hamiltonian path.", "$G$ has no Euler circuit.", "$G$ has a bridge."]),
    q(9, "NAT", 2, "The streets form a grid of $2$ rows with $4$ crossings each; every street between neighbours has length 1. How long is the shortest round trip that uses every street at least once?", 12,
      ["Streets: $2 \\cdot 3 + 4 = 10$.", "Odd crossings: the 4 inner ones, degree 3.", "Pair each with the one across the street, distance 1: $1 + 1 = 2$.", "$10 + 2 = 12$."], "All streets plus the cheapest pairing of the odd crossings.", [(10, "Four crossings are odd, so some streets must be walked twice."), (14, "The pairing was not the cheapest.")], ["trick-postman", "ex-hi-postman"]),
    q(10, "MCQ", 1, "A simple graph has 11 vertices. Which smallest degree is enough to **guarantee** a Hamiltonian cycle?", "D",
      ["Dirac needs $\\frac{11}{2} = 5.5$, so 6.", "5 is not enough: $K_{5,6}$ has smallest degree 5 and unequal sides."], "All degrees at least $\\frac{n}{2}$; half a neighbour does not exist, so round up.", [("A", "$K_{3,8}$ is a counterexample."), ("B", "$K_{4,7}$ is a counterexample."), ("C", "$K_{5,6}$ is a counterexample.")], ["dirac"],
      ["3", "4", "5", "6"]),
]
if __name__ == "__main__":
    print(dmlib.put_practice(8, QS), "questions in chapter 8")
