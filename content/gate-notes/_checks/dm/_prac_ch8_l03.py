"""Practice questions for dm/08-graph-theory/03-connectivity (our own). Every answer is re-derived in l8_03_connectivity.py.

    python3 content/gate-notes/_checks/dm/_prac_ch8_l03.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("08-03")
QS = [
    q(1, "NAT", 1, "The vertices are $1, 2, \\dots, 50$. Two are adjacent if they are 6 or 9 apart. How many components does the graph have?", 3,
      ["Every step changes the number by a multiple of $\\gcd(6, 9) = 3$: at least 3 pieces.", "$50 \\ge 6 + 9 - 3$, so there is room for all moves: exactly 3."], "Two step sizes: the gcd counts the pieces.", [(6, "9 is not a multiple of 6, so pieces with steps of 6 join up."), (1, "The rest modulo 3 never changes.")], ["gcd-pieces", "ex-pc-gcd"]),
    q(2, "MCQ", 1, "What is the smallest $m$ such that **every** simple graph with 15 vertices and $m$ edges is connected?", "B",
      ["Not connected is possible with up to $\\binom{14}{2} = 91$ edges: $K_{14}$ and a single vertex.", "So 92 edges are needed."], "One more than the most edges of a graph in two pieces.", [("A", "With 91 edges, $K_{14}$ and a single vertex is a counterexample."), ("C", "14 edges **can** make it connected, but do not force it."), ("D", "105 are all edges; fewer suffice.")], ["trick-bounds", "ex-eb-force"],
      ["91", "92", "14", "105"]),
    q(3, "NAT", 1, "A simple graph has 11 vertices and 4 components. How many edges can it have at most?", 28,
      ["Three single vertices and one complete piece with 8.", "$\\binom{8}{2} = 28$."], "$\\binom{n-k+1}{2}$.", [(7, "That is the smallest number."), (21, "$\\binom{7}{2}$ forgets the $+1$.")], ["edge-bounds"]),
    q(4, "MCQ", 1, "One **edge** is removed from a graph with $k$ components. The number of components is then", "C",
      ["If the edge lies on a cycle, nothing falls apart: $k$.", "If it is a bridge, its piece breaks into two: $k + 1$."], "An edge joins at most two pieces.", [("A", "Removing an edge never makes pieces disappear."), ("B", "That holds only for bridges."), ("D", "That is the range for removing a vertex.")], ["remove", "bridge-cycle"],
      ["$k - 1$ or $k$", "always $k + 1$", "$k$ or $k + 1$", "anything from $k - 1$ to $n - 1$"]),
    q(5, "NAT", 2, "Two copies of $K_4$ are joined by a path with 3 edges, whose ends are a vertex of the first and a vertex of the second copy. How many cut vertices does the graph have?", 4,
      ["The path has 4 vertices: its two ends in the copies and two inner ones.", "Removing any of them separates the two sides.", "The other vertices of the copies are no cut vertices."], "Ends of bridges are cut vertices unless they have degree 1.", [(2, "The ends in the copies count as well."), (3, "3 is the number of bridges.")], ["trick-cutvertex", "trap-bowtie"]),
    q(6, "MSQ", 2, "Which statements are true for every connected simple graph with at least 3 vertices? (Select all that apply.)", ["A", "C", "D"],
      ["A: a bridge would leave a piece with exactly one odd vertex.", "B: two triangles sharing a vertex.", "C: one of the ends of the bridge has another neighbour. Removing that end cuts this neighbour off.", "D: $\\kappa \\le \\lambda \\le \\delta$."],
      "Bridges give cut vertices, not the other way round.", [("B", "Two triangles sharing one vertex are a counterexample.")], ["trap-bowtie", "kappa-lambda", "ex-br-even"],
      ["If all degrees are even, there is no bridge.", "If there is a cut vertex, there is a bridge.", "If there is a bridge, there is a cut vertex.", "The vertex connectivity is at most the smallest degree."]),
    q(7, "NAT", 2, "A graph with 13 vertices stays connected whenever any 3 edges are removed. How many edges does it have at least?", 26,
      ["$\\lambda \\ge 4$, so every degree is at least 4.", "$2|E| \\ge 13 \\cdot 4 = 52$.", "26 are enough: put the vertices in a ring and join each with the next two on both sides."], "$|E| \\ge \\frac{n\\lambda}{2}$.", [(20, "That uses degree 3. Then 3 edges can cut a vertex off."), (52, "Each edge has two ends.")], ["kappa-lambda", "ex-kp-edges"]),
    q(8, "MCQ", 1, "What is the diameter of $K_{3,5}$?", "A",
      ["Different sides: distance 1.", "Same side: go over to the other side and back, distance 2."], "In a complete bipartite graph everybody is at most two steps away.", [("B", "Two vertices of the same side are not adjacent."), ("C", "Three steps are never needed."), ("D", "That is the length of a longest path, not of a shortest one.")], ["ex-pc-diameter", "terms-connectivity"],
      ["2", "1", "3", "7"]),
    q(9, "NAT", 2, "The vertices are the 24 orders of the letters a, b, c, d. Two are adjacent if one comes from the other by moving three letters round in a ring (the fourth stays). How many components are there?", 2,
      ["Moving three letters round is the same as two swaps. So the parity of the order stays along every edge: at least 2 pieces.", "Moves of three letters produce every even order (12 of them). So exactly 2."], "What stays along every edge splits the graph.", [(1, "The parity never changes, so not everything can be reached."), (4, "The letter that stays may be another one in every move.")], ["trick-invariant", "trap-parity"]),
    q(10, "MCQ", 2, "$G$ is connected with diameter 9. In $G_2$ two vertices are adjacent if their distance in $G$ is 1 or 2. What is the diameter of $G_2$?", "D",
      ["Nine steps are covered by $4$ double steps and one single step.", "$\\lceil 9/2 \\rceil = 5$."], "Halve and round up.", [("A", "Four double steps cover only 8."), ("B", "Two steps at once make the ways shorter."), ("C", "Doubling is the wrong way.")], ["square-diameter", "ex-kp-square"],
      ["4", "9", "18", "5"]),
]
if __name__ == "__main__":
    print(dmlib.put_practice(8, QS), "questions in chapter 8")
