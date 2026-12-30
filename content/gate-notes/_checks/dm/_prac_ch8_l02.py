"""Practice questions for dm/08-graph-theory/02-isomorphism-complements (our own). Every answer is re-derived in l8_02_isomorphism.py.

    python3 content/gate-notes/_checks/dm/_prac_ch8_l02.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("08-02")
QS = [
    q(1, "NAT", 1, "A simple graph has 8 vertices and 11 edges. How many edges does its complement have?", 17,
      ["All pairs: $\\binom{8}{2} = 28$.", "$28 - 11 = 17$."], "Graph and complement share out all pairs.", [(45, "$8 \\cdot 7 - 11$ counts every pair twice."), (25, "That uses $\\binom{9}{2}$.")], ["complement-counts", "ex-cp-count"]),
    q(2, "MCQ", 1, "Which degree sequence belongs to two graphs that are **not** isomorphic?", "C",
      ["A: only $C_4$.", "B: only $K_4$.", "C: $C_6$ and two separate triangles.", "D: only two separate edges."], "Equal degrees do not prove isomorphism.", [("A", "Four vertices of degree 2 can only form one ring."), ("B", "Everybody is joined to everybody.")], ["trick-invariants", "ex-is-six"],
      ["$2, 2, 2, 2$", "$3, 3, 3, 3$", "$2, 2, 2, 2, 2, 2$", "$1, 1, 1, 1$"]),
    q(3, "NAT", 1, "In how many ways can the cycle $C_6$ be mapped onto itself by an isomorphism?", 12,
      ["The image of a first vertex: 6 choices.", "The image of its neighbour: one of 2 neighbours. Then all others are fixed.", "$6 \\cdot 2 = 12$: 6 turns and 6 flips."], "$C_n$ has $2n$ symmetries.", [(6, "Only the turns are counted."), (720, "$6!$ counts all pairings, most of which tear edges apart.")], ["copies", "ex-is-count"]),
    q(4, "MCQ", 1, "What is the complement of $K_{3,4}$?", "A",
      ["In $K_{3,4}$ all pairs from different sides are joined, and none inside a side.", "So in the complement each side is complete, and nothing joins them: $K_3$ and $K_4$, with $3 + 6$ edges."], "The complement of a complete bipartite graph is two complete graphs.", [("B", "They would be joined if an edge between the sides were missing."), ("C", "Exactly the edges between the sides disappear.")], ["complement-intuition", "complement-counts"],
      ["$K_3$ and $K_4$, not joined to each other", "$K_7$", "$K_{4,3}$", "seven vertices without edges"]),
    q(5, "NAT", 2, "A graph $G$ has the degrees $4, 3, 3, 2, 2$. How many edges does its line graph have?", 14,
      ["At a vertex of degree $d$ there are $\\binom{d}{2}$ pairs of edges.", "$6 + 3 + 3 + 1 + 1 = 14$."], "Edges of $L(G)$: $\\sum \\binom{\\deg v}{2}$.", [(7, "That is the number of vertices of $L(G)$."), (28, "Every pair was counted in both orders.")], ["line-counts", "ex-ln-degrees"]),
    q(6, "MSQ", 2, "$G$ is a self-complementary graph with 9 vertices. Which statements are certain? (Select all that apply.)", ["A", "B", "D"],
      ["A: $\\frac{9 \\cdot 8}{4} = 18$.", "B: $G$ or $\\overline{G}$ is connected, and they are the same.", "C: only if it is regular. The construction with the path $P_4$ gives other degrees.", "D: 18 edges on 9 vertices are more than the 8 of a tree."],
      "Half of all pairs, and connected.", [("C", "4 is only the average degree.")], ["self-comp", "trick-self"],
      ["It has 18 edges.", "It is connected.", "Every vertex has degree 4.", "It contains a cycle."]),
    q(7, "NAT", 2, "How many graphs on the labelled vertices $1, 2, 3, 4, 5$ are paths through all five vertices?", 60,
      ["Write the five numbers in a row: $5! = 120$ ways.", "A row and its reverse are the same path: the path has 2 symmetries.", "$\\frac{120}{2} = 60$."], "Labelled copies = $n!$ over the number of symmetries.", [(120, "The path has no direction."), (12, "That is the number of cycles.")], ["copies", "ex-sh-cycles"]),
    q(8, "MCQ", 2, "$G$ has the degrees $5, 4, 3, 3, 2, 2, 1$. What are the degrees of $\\overline{G}$, in decreasing order?", "D",
      ["$n - 1 = 6$, so $d$ becomes $6 - d$: $1, 2, 3, 3, 4, 4, 5$.", "In decreasing order: $5, 4, 4, 3, 3, 2, 1$."], "Degree $d$ becomes $n - 1 - d$.", [("A", "That uses $7 - d$."), ("B", "That is the list of $G$ itself."), ("C", "That uses $5 - d$.")], ["complement-counts", "ex-cp-degrees"],
      ["$6, 5, 5, 4, 4, 3, 2$", "$5, 4, 3, 3, 2, 2, 1$", "$4, 3, 3, 2, 2, 1, 0$", "$5, 4, 4, 3, 3, 2, 1$"]),
    q(9, "NAT", 2, "How many simple graphs with 4 vertices and exactly 3 edges are there, if graphs that are isomorphic count once?", 3,
      ["The three edges form a path, a star or a triangle (with one vertex left alone).", "Their largest degrees are 2, 3 and 2; the triangle has a vertex of degree 0, the path has none."], "Sort the shapes by the largest degree.", [(20, "$\\binom{6}{3}$ counts with names."), (2, "The triangle with a lonely vertex also has 4 vertices.")], ["shape-counts", "ex-sh-four"]),
    q(10, "MSQ", 2, "Which statements about $L(K_5)$ are true? (Select all that apply.)", ["A", "B", "C"],
      ["A: $K_5$ has 10 edges.", "B: $4 + 4 - 2 = 6$.", "C: edges of $K_5$ are pairs of numbers. In $L(K_5)$ two pairs are joined if they share a number, in the Petersen graph if they do not.", "D: $\\frac{10 \\cdot 6}{2} = 30$ edges, but $K_{10}$ has 45."],
      "$L(K_n)$: pairs of numbers, joined when they share one.", [("D", "The edges 12 and 34 share no end.")], ["line-counts", "trick-line"],
      ["It has 10 vertices.", "Every vertex has degree 6.", "Its complement is the Petersen graph.", "It is a complete graph."]),
]
if __name__ == "__main__":
    print(dmlib.put_practice(8, QS), "questions in chapter 8")
