"""Practice questions for dm/08-graph-theory/06-planarity (our own). Every answer is re-derived in l8_06_planarity.py.

    python3 content/gate-notes/_checks/dm/_prac_ch8_l06.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib  # noqa: E402

q = dmlib.asker("08-06")
QS = [
    q(1, "NAT", 1, "A connected planar graph has 9 vertices and 15 edges. How many faces (with the unbounded one) does a plane drawing have?", 8,
      ["$f = 2 - v + e = 2 - 9 + 15 = 8$."], "$v - e + f = 2$.", [(7, "Those are only the bounded faces."), (6, "The 2 is forgotten.")], ["euler-formula", "ex-pl-count"]),
    q(2, "MCQ", 1, "Which graph is **not** planar?", "C",
      ["A: two vertices left and right, seven in a column between them.", "B: one square inside the other.", "C: it contains $K_{3,3}$.", "D: 9 edges, all faces triangles."], "Look for a hidden $K_{3,3}$ or $K_5$.", [("A", "$K_{2,n}$ is always planar."), ("B", "The cube can be opened flat."), ("D", "Only the full $K_5$ has too many edges.")], ["ex-bd-families", "check-minus"],
      ["$K_{2,7}$", "the cube $Q_3$", "$K_{3,4}$", "$K_5$ without one edge"]),
    q(3, "NAT", 1, "How many edges can a simple planar **bipartite** graph with 10 vertices have at most?", 16,
      ["Bipartite: no triangle, so $e \\le 2 \\cdot 10 - 4 = 16$.", "$K_{2,8}$ is planar and has 16 edges."], "Without triangles: $2v - 4$.", [(24, "$3v - 6$ allows triangles."), (25, "$K_{5,5}$ is not planar.")], ["edge-limit"]),
    q(4, "MCQ", 2, "Every face of a connected plane drawing with 14 vertices is a cycle of length 4. How many edges are there?", "A",
      ["$4f = 2e$, so $f = \\frac{e}{2}$.", "$14 - e + \\frac{e}{2} = 2$ gives $e = 24$."], "All faces of length $g$: $e = \\frac{g(v-2)}{g-2}$.", [("B", "That is for triangles, $3v - 6$."), ("C", "$2v$ forgets the 4."), ("D", "That is the number of faces.")], ["trick-triangles"],
      ["24", "36", "28", "12"]),
    q(5, "NAT", 2, "A planar graph has 20 vertices, 25 edges and 4 components. How many faces does it have?", 10,
      ["$v - e + f = k + 1 = 5$.", "$f = 5 - 20 + 25 = 10$."], "With $k$ components the right side is $k + 1$.", [(7, "That uses 2, which is right only for one component."), (13, "The outside was counted once for each component.")], ["euler-formula", "ex-pl-components"]),
    q(6, "MSQ", 2, "Which statements are true for **every** simple planar graph with $n \\ge 3$ vertices? (Select all that apply.)", ["A", "B", "D"],
      ["A: otherwise $e \\ge 3n$.", "B: the bound from Euler's formula.", "C: the cube has none.", "D: a drawing without crossings stays one."], "Fewer edges never hurt.", [("C", "$C_4$ and the cube have no triangle.")], ["small-degree", "edge-limit"],
      ["It has a vertex of degree at most 5.", "It has at most $3n - 6$ edges.", "It contains a triangle.", "It stays planar when edges are removed."]),
    q(7, "NAT", 2, "In a connected plane drawing every vertex has degree 4 and every face is a triangle. How many vertices are there?", 6,
      ["$4v = 2e$, so $e = 2v$. $3f = 2e$, so $f = \\frac{4v}{3}$.", "$v - 2v + \\frac{4v}{3} = \\frac{v}{3} = 2$, so $v = 6$: the octahedron."], "Count the ends at vertices and the sides of faces.", [(8, "That is the number of faces."), (12, "That is the number of edges.")], ["ex-pl-dodeca", "five-bodies"]),
    q(8, "MCQ", 2, "How many edges must be removed from $K_7$ at least to get a planar graph?", "D",
      ["$K_7$ has 21 edges.", "Allowed are $3 \\cdot 7 - 6 = 15$, and a drawing of 7 vertices with only triangles exists.", "$21 - 15 = 6$."], "All edges minus $3v - 6$.", [("A", "Then 20 edges are left, more than 15."), ("B", "That is the answer for $K_6$."), ("C", "16 edges are still one too many.")], ["ex-ku-remove", "edge-limit"],
      ["1", "3", "5", "6"]),
    q(9, "NAT", 2, "A simple planar graph has 20 vertices, and its shortest cycle has length 5. How many edges can it have at most?", 30,
      ["$e \\le \\frac{5}{3}(20 - 2) = 30$.", "The dodecahedron reaches it."], "$e \\le \\frac{g}{g-2}(v-2)$.", [(54, "$3v - 6$ is for triangles."), (36, "$2v - 4$ is for cycles of length 4.")], ["edge-limit", "ex-bd-petersen"]),
    q(10, "MCQ", 1, "A connected planar graph has 11 edges, and a plane drawing of it has 6 faces. How many vertices and faces does its dual have?", "B",
      ["$v = 2 + 11 - 6 = 7$.", "The dual swaps vertices and faces: 6 vertices, 7 faces."], "Dual: swap $v$ and $f$, keep $e$.", [("A", "Those are the numbers of the graph itself."), ("C", "The number of edges stays an edge number."), ("D", "First find $v$ from Euler's formula.")], ["dual-def", "trick-dual"],
      ["7 vertices, 6 faces", "6 vertices, 7 faces", "11 vertices, 6 faces", "6 vertices, 6 faces"]),
]
if __name__ == "__main__":
    print(dmlib.put_practice(8, QS), "questions in chapter 8")
