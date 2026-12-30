"""Practice questions for dm/08-graph-theory/08-matching-covers (our own). Every answer is re-derived in l8_08_matching.py.

    python3 content/gate-notes/_checks/dm/_prac_ch8_l08.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("08-08")
QS = [
    q(1, "NAT", 1, "How many perfect matchings does $K_{5,5}$ have?", 120,
      ["The first vertex on the left has 5 partners to choose from, the next 4, and so on.", "$5! = 120$."], "$K_{n,n}$: $n!$.", [(945, "That is for $K_{10}$: $9 \\cdot 7 \\cdot 5 \\cdot 3$."), (25, "That is the number of edges.")], ["count-perfect"]),
    q(2, "MCQ", 1, "What is the size of the smallest vertex cover of the cycle $C_9$?", "B",
      ["The largest independent set has $\\lfloor 9/2 \\rfloor = 4$ vertices.", "$9 - 4 = 5$."], "$\\tau = n - \\alpha$.", [("A", "4 vertices touch at most 8 of the 9 edges."), ("C", "5 are enough."), ("D", "That is the smallest maximal independent set.")], ["complement-sets", "trick-chain"],
      ["4", "5", "6", "3"]),
    q(3, "NAT", 1, "How many matchings does the path with 7 vertices have? (The empty matching counts.)", 21,
      ["$M_n = M_{n-1} + M_{n-2}$ with $M_0 = M_1 = 1$.", "$1, 1, 2, 3, 5, 8, 13, 21$."], "Fibonacci numbers.", [(20, "The empty matching was left out."), (34, "That is for 8 vertices."), (64, "$2^6$ allows edges that share a vertex.")], ["path-matchings"]),
    q(4, "MCQ", 2, "A connected simple graph has 6 vertices, and its largest matching has only one edge. Which graph is it?", "A",
      ["Any two edges must share a vertex.", "Edges that pairwise meet form a star or a triangle. A triangle has only 3 vertices.", "So all 5 edges meet in one vertex."], "Pairwise meeting edges: star or triangle.", [("B", "$C_6$ has three pairs."), ("C", "$P_6$ has three pairs."), ("D", "Two edges at different leaves of $K_{2,4}$ form two pairs.")], ["ex-ko-triangle", "berge"],
      ["the star $K_{1,5}$", "the cycle $C_6$", "the path $P_6$", "$K_{2,4}$"]),
    q(5, "NAT", 1, "What is the size of the largest independent set of the cube $Q_4$?", 8,
      ["$Q_4$ is bipartite with 8 vertices on each side, so 8 is possible.", "It has a perfect matching with 8 pairs, and from each pair at most one can be chosen."], "A perfect matching limits $\\alpha$ to $\\frac{n}{2}$.", [(4, "That is the degree."), (16, "That are all vertices.")], ["check-cover", "complement-sets"]),
    q(6, "MSQ", 2, "$S$ is a vertex cover of smallest size in a graph $G$ with vertex set $V$. Which statements are always true? (Select all that apply.)", ["A", "B", "C"],
      ["A and B: the complement of a smallest cover is a largest independent set.", "C: every pair of a matching needs its own vertex of $S$.", "D: only for some graphs, for example bipartite ones. In a triangle $|S| = 2$, but the largest matching has 1 edge."], "$\\nu \\le \\tau$, with equality for bipartite graphs.", [("D", "The triangle is a counterexample.")], ["complement-sets", "konig", "konig-intuition"],
      ["$V \\setminus S$ is independent.", "$V \\setminus S$ is an independent set of largest size.", "$|S|$ is at least the size of every matching.", "$|S|$ equals the size of a largest matching."]),
    q(7, "NAT", 2, "What is the size of the **smallest maximal** independent set of the cycle $C_{10}$?", 4,
      ["Each chosen vertex looks after itself and two neighbours: at least $\\lceil 10/3 \\rceil = 4$.", "The vertices 1, 4, 7, 9 do it: 2, 3, 5, 6, 8, 10 all have a chosen neighbour, and no two chosen are neighbours."], "$\\lceil n/3 \\rceil$ on paths and cycles.", [(5, "That is the largest one."), (3, "Three vertices look after only 9.")], ["trick-chain", "trap-maximal"]),
    q(8, "MCQ", 2, "There are 12 jobs. Each job can be done by exactly 3 people, and each person can do at most 3 of the jobs. Every person gets at most one job. How many jobs can certainly be given out?", "D",
      ["Take any $s$ jobs: $3s$ edges leave them.", "Each person takes at most 3 of these edges, so there are at least $s$ different people.", "Hall's condition holds: all 12 jobs."], "Equal degrees on both sides always fulfil Hall's condition.", [("A", "Dividing 12 by 3 has no meaning here."), ("B", "Nothing gets stuck if you swap along chains."), ("C", "Hall's condition holds for all groups.")], ["hall", "ex-mt-regular"],
      ["4", "9", "10", "12"]),
    q(9, "NAT", 2, "A graph has 14 vertices, none of them isolated, and its largest matching has 5 edges. How many edges does the smallest edge cover have?", 9,
      ["The 5 pairs touch 10 vertices, 4 are left.", "Each of these needs one more edge: $5 + 4 = 9$."], "$\\nu + \\rho = n$.", [(7, "That would need a perfect matching."), (10, "These are the vertices in pairs.")], ["trick-gallai", "ex-ko-numbers"]),
    q(10, "MCQ", 2, "All non-zero entries of a matrix lie in 2 rows and 3 columns, and fewer than 5 lines are not enough. What is the largest number of non-zero entries of which no two share a row or a column?", "C",
      ["5 is the **smallest** number of lines that cover all.", "König: it equals the largest number of independent entries."], "Smallest number of lines = largest number of independent entries.", [("A", "min$(2, 3)$ is refuted by a cross."), ("B", "max$(2, 3)$ as well."), ("D", "The product counts the crossings of the lines.")], ["konig", "trap-lines"],
      ["2", "3", "5", "6"]),
]
if __name__ == "__main__":
    print(dmlib.put_practice(8, QS), "questions in chapter 8")
