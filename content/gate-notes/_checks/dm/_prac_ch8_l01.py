"""Practice questions for dm/08-graph-theory/01-graph-basics (our own). Every answer is re-derived in l8_01_graph_basics.py.

    python3 content/gate-notes/_checks/dm/_prac_ch8_l01.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("08-01")
QS = [
    q(1, "NAT", 1, "A graph has 31 edges, 4 vertices of degree 5, 6 of degree 3, and all others have degree 2. How many vertices does it have?", 22,
      ["The sum of the degrees is $2 \\cdot 31 = 62$.", "$4 \\cdot 5 + 6 \\cdot 3 = 38$, so 24 is left for the vertices of degree 2: 12 of them.", "$4 + 6 + 12 = 22$."], "Sum of degrees = twice the edges.", [(12, "Those are only the vertices of degree 2."), (10, "Those are only the vertices that are named.")], ["trick-handshake", "ex-hs-mixed"]),
    q(2, "MCQ", 1, "For which $n$ is there a simple graph on $n$ vertices in which every vertex has degree 5?", "B",
      ["Each vertex needs 5 others: $n \\ge 6$.", "$5n = 2|E|$ is even, so $n$ is even.", "Of the options only 12 fulfils both. (Put 12 vertices in a ring, join each with the next two on both sides and with the one opposite.)"],
      "$n$ and $d$ cannot both be odd.", [("A", "Only four others are there."), ("C", "$5 \\cdot 13$ is odd."), ("D", "$5 \\cdot 7$ is odd.")], ["degree-bounds", "ex-dq-regular"], ["$n = 5$", "$n = 12$", "$n = 13$", "$n = 7$"]),
    q(3, "NAT", 1, "How many simple graphs on the labelled vertices $1, 2, 3, 4$ have exactly 3 edges?", 20,
      ["There are $\\binom{4}{2} = 6$ pairs.", "Choose 3 of them: $\\binom{6}{3} = 20$."], "Pairs first, then choose the edges among them.", [(64, "That is the number of all graphs, $2^6$."), (4, "$\\binom{4}{3}$ chooses vertices, not edges.")], ["count-graphs", "ex-ct-exact"]),
    q(4, "MCQ", 1, "Which list is the degree sequence of a simple graph?", "D",
      ["A: the sum 13 is odd.", "B: 5 neighbours among 4 others.", "C: two vertices of degree 4 are joined to all, so nobody can have degree 1.", "D: take 4 away: $2, 2, 1, 1$. Then $1, 0, 1$. Then all 0."],
      "Three quick looks, then the steps of Havel and Hakimi.", [("A", "The sum is odd."), ("B", "5 is too large for 5 vertices."), ("C", "The sum is even, but that is not enough.")], ["trick-quick", "havel-hakimi"], ["$4, 3, 3, 2, 1$", "$5, 3, 2, 2, 2$", "$4, 4, 3, 2, 1$", "$4, 3, 3, 2, 2$"]),
    q(5, "NAT", 2, "What is the largest number of edges in a bipartite graph with 17 vertices?", 72,
      ["The two groups should be as equal as possible: 8 and 9.", "$8 \\cdot 9 = 72$, which is $\\frac{289}{4} = 72.25$ rounded down."], "Equal groups give the largest product.", [(136, "That is $\\binom{17}{2}$, without the two groups."), (16, "That is a star, 1 and 16.")], ["bipartite-max"]),
    q(6, "NAT", 2, "The vertices are the subsets of $\\{1, 2, \\dots, 6\\}$. Two are adjacent if they differ in exactly 3 elements. How many edges are there?", 640,
      ["A neighbour is found by choosing the 3 elements that change: $\\binom{6}{3} = 20$, for every vertex.", "$2^6 = 64$ vertices: $\\frac{64 \\cdot 20}{2} = 640$."], "Differ in $k$ elements: degree $\\binom{n}{k}$.", [(1280, "Each edge is counted from both ends. Divide by 2."), (20, "That is the degree.")], ["trick-rule", "handshake"]),
    q(7, "NAT", 2, "$A$ is the adjacency matrix of the complete graph $K_5$. What is the trace of $A^3$?", 60,
      ["$K_5$ has $\\binom{5}{3} = 10$ triangles.", "Each is counted 6 times: 3 starts, 2 directions."], "Trace of $A^3$ = 6 · triangles.", [(10, "That is the number of triangles."), (30, "Only the starts are counted, not the two directions.")], ["walks", "proof-walks"]),
    q(8, "MSQ", 2, "$G$ is a simple graph with 9 vertices, and every vertex has degree 3 or 4. Which statements are certain? (Select all that apply.)", ["A", "C"],
      ["The number of vertices of degree 3 is even, so it is 0, 2, 4, 6 or 8.", "A: then at least one of the 9 is left with degree 4.", "B: all 9 may have degree 4.", "C: at least $\\frac{8 \\cdot 3 + 4}{2} = 14$ edges.", "D: with all degrees 4 there are 18 edges."],
      "The number of odd vertices is even.", [("B", "Zero is an even number, too."), ("D", "$\\frac{9 \\cdot 4}{2} = 18$.")], ["handshake", "degree-bounds"],
      ["At least one vertex has degree 4.", "At least one vertex has degree 3.", "There are at least 14 edges.", "There are at most 17 edges."]),
    q(9, "NAT", 2, "In a random graph on 6 vertices each edge is there with probability $\\frac12$, independently. What is the expected number of paths with 2 edges? (Such a path is a middle vertex and two of its neighbours.)", 15,
      ["Choose the middle: 6. Choose two others: $\\binom{5}{2} = 10$. So 60 possible paths.", "Each needs two edges: probability $\\frac14$.", "$60 \\cdot \\frac14 = 15$."], "Count the places, times the chance for one.", [(7.5, "That is the expected number of edges."), (30, "The two ends were counted in both orders.")], ["random-intuition", "ex-rm-expected"]),
    q(10, "MCQ", 2, "Subsets of $\\{1, \\dots, 8\\}$ are adjacent if they share exactly one element. Which sets have the largest number of neighbours? (A set may not be joined to itself.)", "C",
      ["A set of size $k$ has $k \\cdot 2^{8-k}$ sets that share exactly one element with it.", "$k = 1$: $128$, but the set itself is among them, so 127. $k = 2$: $2 \\cdot 64 = 128$. $k = 3$: $3 \\cdot 32 = 96$.", "The largest number is 128, for $k = 2$."],
      "Choose the common part inside, then anything outside; watch for the set itself.", [("A", "128 minus the set itself: 127."), ("B", "Then $1 \\cdot 128 - 1 < 128$."), ("D", "$4 \\cdot 16 = 64$.")], ["trick-rule", "rule-intuition"],
      ["the sets with 1 element", "the sets with 1 and with 2 elements, equally", "the sets with 2 elements", "the sets with 4 elements"]),
]
if __name__ == "__main__":
    print(dmlib.put_practice(8, QS), "questions in chapter 8")
