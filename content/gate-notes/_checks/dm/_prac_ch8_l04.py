"""Practice questions for dm/08-graph-theory/04-trees (our own). Every answer is re-derived in l8_04_trees.py.

    python3 content/gate-notes/_checks/dm/_prac_ch8_l04.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("08-04")
QS = [
    q(1, "NAT", 1, "What is the sum of the degrees of all vertices in a tree with 25 vertices?", 48,
      ["24 edges.", "Each has two ends: 48."], "$2(n-1)$.", [(24, "That is the number of edges."), (50, "A tree has one edge less than vertices.")], ["leaves"]),
    q(2, "MCQ", 1, "Which condition does **not** guarantee that a simple graph with $n \\ge 4$ vertices is a tree?", "D",
      ["A, B and C are three of the six ways to say tree.", "D: a triangle and a separate edge have 5 vertices and 4 edges, and no isolated vertex."], "Connected, no cycle, $n - 1$ edges: two are needed.", [("A", "Then every edge joined two pieces, so there is no cycle."), ("B", "Then the number of pieces is $n - (n-1) = 1$."), ("C", "A cycle would give two paths.")], ["tree-same", "trick-two-of-three"],
      ["It is connected and has $n - 1$ edges.", "It has no cycle and $n - 1$ edges.", "Between any two vertices there is exactly one path.", "It has $n - 1$ edges and no isolated vertex."]),
    q(3, "NAT", 1, "A forest has 40 vertices and 33 edges. How many trees does it consist of?", 7,
      ["$|E| = n - k$.", "$k = 40 - 33 = 7$."], "Each tree has one edge less than vertices.", [(8, "$39 - 33 + 2$: only the difference to 40 counts."), (6, "$39 - 33$ is how many edges are missing for one tree.")], ["forest"]),
    q(4, "MCQ", 1, "A tree has one vertex of degree 5, two of degree 3, and all others have degree 1 or 2. How many leaves does it have?", "B",
      ["$n_1 = 2 + (5 - 2) + 2 \\cdot (3 - 2) = 7$.", "The vertices of degree 2 play no role."], "Leaves $= 2 + \\sum (d - 2)n_d$.", [("A", "The 2 at the start is forgotten."), ("C", "Degree 5 gives 3 extra leaves, not 5."), ("D", "The degrees are added as they are.")], ["leaves", "ex-lf-count"],
      ["5", "7", "9", "11"]),
    q(5, "NAT", 2, "How many spanning trees does $K_{2,4}$ have?", 32,
      ["$m^{n-1} n^{m-1} = 2^3 \\cdot 4^1 = 32$.", "By hand: each of the 4 vertices hangs at one of the two, and exactly one of them at both: $4 \\cdot 2^3 = 32$."], "$K_{m,n}$ has $m^{n-1}n^{m-1}$ spanning trees.", [(16, "$2^4$: then the two vertices on the small side are not joined."), (1296, "That is $6^4$ for $K_6$.")], ["matrix-tree", "ex-cy-matrix"]),
    q(6, "MSQ", 2, "$G$ is a connected simple graph with at least one cycle. Which statements are true? (Select all that apply.)", ["A", "B", "D"],
      ["A: without the bridge there is no way across.", "B: start with this edge and add edges that close no cycle.", "C: they can differ in many edges; in $K_4$ two can have no edge in common.", "D: $n - 1$ for all."],
      "Bridges are in every spanning tree, all other edges in some.", [("C", "Only a single swap differs in one edge.")], ["fundamental", "trap-bridge-span"],
      ["Every bridge of $G$ belongs to every spanning tree.", "Every edge of $G$ belongs to at least one spanning tree.", "Two different spanning trees differ in exactly one edge.", "All spanning trees have the same number of edges."]),
    q(7, "NAT", 2, "In how many trees on the labelled vertices $1, 2, \\dots, 6$ is vertex 1 a leaf?", 625,
      ["Vertex 1 is a leaf exactly if it does not occur in the code.", "4 places with 5 choices each: $5^4 = 625$."], "Leaves are the vertices missing in the code.", [(1296, "$6^4$ are all trees."), (125, "$5^3$ is the number of trees on the other five; then 1 can hang at any of 5.")], ["cayley", "ex-cy-degree"]),
    q(8, "MCQ", 1, "A tree on $1, \\dots, 8$ has the code $5, 2, 5, 5, 8, 2$. What is the degree of vertex 5?", "C",
      ["5 occurs three times.", "Degree = number of times + 1 = 4."], "$v$ occurs $\\deg(v) - 1$ times.", [("A", "That is the degree of a vertex named once."), ("B", "That is how often it occurs."), ("D", "One is added, not two.")], ["cayley", "check-prufer"],
      ["2", "3", "4", "5"]),
    q(9, "NAT", 2, "One edge is removed from $K_5$. How many spanning trees does the remaining graph have?", 75,
      ["$K_5$ has $5^3 = 125$.", "$2 \\cdot 5^2 = 50$ of them use the removed edge.", "$125 - 50 = 75$."], "$(n-2)n^{n-3}$.", [(50, "Those are the trees that are lost."), (124, "More than one tree uses the edge.")], ["trick-through-edge", "ex-cy-edge"]),
    q(10, "MCQ", 2, "A directed graph has the vertices $1, \\dots, 6$ and an edge from $i$ to $j$ exactly if $i > j$. How many directed spanning trees with root 6 are there?", "A",
      ["Vertex 5 has 1 incoming edge, 4 has 2, 3 has 3, 2 has 4, 1 has 5.", "$1 \\cdot 2 \\cdot 3 \\cdot 4 \\cdot 5 = 120$."], "One incoming edge for every vertex except the root.", [("B", "That is the answer for five vertices, as in 2022."), ("C", "The root gets no incoming edge."), ("D", "That counts undirected trees, $6^4$.")], ["arborescence", "ex-cy-directed"],
      ["120", "24", "720", "1296"]),
]
if __name__ == "__main__":
    print(dmlib.put_practice(8, QS), "questions in chapter 8")
