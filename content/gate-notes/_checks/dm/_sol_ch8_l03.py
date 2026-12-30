"""The solutions of the PYQs of dm/08-graph-theory/03-connectivity: those of the bank, opened with the concept that is tested, and
with the pitfalls that were missing. Every key is re-derived in l8_03_connectivity.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1991-a-1-xv": revise("cse-1991-a-1-xv", "the most edges with k pieces"),
    "cse-1995-a-25": revise("cse-1995-a-25", "a tree and one more edge", pitfalls=[
        "Choosing $n - 1$: that is a tree, which has no cycle.", "Choosing $n + 1$ because of a second cycle. One cycle is enough."]),
    "cse-1997-a-42": revise("cse-1997-a-42", "steps of two sizes and their gcd"),
    "cse-1999-a-15": revise("cse-1999-a-15", "cut vertices where blocks touch", pitfalls=[
        "Counting the ends of degree 1. Removing a leaf never disconnects the rest.", "Overlooking vertices 2 and 5, because the eye goes to the middle, vertex 3."]),
    "cse-1999-b-53-a": revise("cse-1999-b-53-a", "remove the edges and look for pieces"),
    "cse-1999-b-53-b": revise("cse-1999-b-53-b", "the smallest cut", pitfalls=[
        "Taking the 3 edges of set (ii) for the smallest cut. Two edges at one vertex of degree 2 are enough.", "Forgetting to show that 1 is not possible: every edge lies on a cycle, so there is no bridge."]),
    "cse-1999-b-53-c": revise("cse-1999-b-53-c", "every degree is at least the size of a min-cut", pitfalls=[
        "Assuming that every vertex has degree exactly $k$. It has at least $k$.", "Forgetting to divide by 2: each edge is counted at both ends."]),
    "cse-2000-b-6-b": revise("cse-2000-b-6-b", "the parity of the size stays along every edge"),
    "cse-2003-cs-8": revise("cse-2003-cs-8", "removing a vertex", pitfalls=[
        "Choosing B: that range belongs to removing or adding an edge.", "Forgetting the isolated vertex, whose removal makes the number of pieces smaller."]),
    "cse-2004-cs-81": revise("cse-2004-cs-81", "a union without a cycle would force equal graphs", pitfalls=[
        "Testing only one example. A triangle built from two different paths refutes C, but A and D need another example.", "Overlooking ‘must’: a union may have a cut vertex, but it does not have to."]),
    "cse-2006-cs-73": revise("cse-2006-cs-73", "count the lonely vertices and one large piece", pitfalls=[
        "Stopping at $n + 1$, the number of isolated vertices. The rest is one more component.", "Forgetting the empty set among the isolated vertices."]),
    "cse-2015-2-cs-50": revise("cse-2015-2-cs-50", "a bridge lies on no cycle", pitfalls=[
        "Choosing D: a graph may have a bridge **and** a cycle, only not at the same edge. Two triangles joined by an edge show it.", "Choosing A: in a tree every edge is a bridge."]),
    "cse-2018-cs-43": revise("cse-2018-cs-43", "degree and pieces of a graph told by a rule"),
    "cse-2021-1-cs-36": revise("cse-2021-1-cs-36", "two steps at once halve the diameter"),
    "cse-2022-cs-20": revise("cse-2022-cs-20", "the most edges and still not connected", pitfalls=[
        "Splitting into $5 + 5$. That gives only 20 edges.", "Answering 37, which is the number that forces a connected graph."]),
}
