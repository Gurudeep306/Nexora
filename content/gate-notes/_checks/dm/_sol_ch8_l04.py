"""The solutions of the PYQs of dm/08-graph-theory/04-trees: those of the bank, opened with the concept that is tested, and with
the pitfalls that were missing. Every key is re-derived in l8_04_trees.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1992-a-3-iii": revise("cse-1992-a-3-iii", "edges of a forest", pitfalls=[
        "Answering $n - 1$, which is right only for $p = 1$.", "Writing $n - p + 1$: every tree has one edge less than vertices, so $p$ edges are missing, not $p - 1$."]),
    "cse-1993-ii-a-8-1": revise("cse-1993-ii-a-8-1", "n vertices and n edges mean exactly one cycle", pitfalls=[
        "Marking B: an edge of the cycle can go without harm.", "Doubting D for two edges of the cycle. Then $n - 2$ edges are left, too few for $n$ vertices."]),
    "it-2004-it-5": revise("it-2004-it-5", "the most edges without a cycle", pitfalls=[
        "Choosing $n$: with $n$ edges there is always a cycle.", "Thinking that the graph must be connected. A forest with more pieces has even fewer edges."]),
    "it-2007-cs-25": revise("it-2007-cs-25", "the length of the only cycle"),
    "it-2007-cs-63": revise("it-2007-cs-63", "twice the mean depth"),
    "cse-2008-cs-42": revise("cse-2008-cs-42", "two spanning trees without a common edge", pitfalls=[
        "Mixing up ways without a common **edge** and ways without a common **vertex**. A cut vertex forbids only the second.", "Overlooking NOT: three of the four statements are true."]),
    "it-2008-it-76": revise("it-2008-it-76", "counting leaves by degrees", pitfalls=[
        "Reading ‘degree’ as number of children. The question defines it as the number of neighbours.", "Testing only a path, where $n_3 = 0$ and $n_1 = 2$. Try a vertex with three neighbours as well."]),
    "it-2008-it-77": revise("it-2008-it-77", "taking out vertices of degree 2", pitfalls=[
        "Leaving the edges of the removed vertices in the count, as in B and D.", "Subtracting two edges for each step: one new edge is added, so only one is lost."]),
    "cse-2010-cs-1": revise("cse-2010-cs-1", "the sum of the degrees of a tree"),
    "cse-2014-3-cs-51": revise("cse-2014-3-cs-51", "edges of a forest", pitfalls=[
        "Choosing $n - k + 1$: test it with a single tree, $k = 1$. It would give $n$ edges.", "Dividing $n$ by $k$: the trees need not have the same size."]),
    "cse-2017-1-cs-20": revise("cse-2017-1-cs-20", "the sum of the degrees of a tree", pitfalls=[
        "Answering 9, the number of edges.", "Trying to draw the tree. Every tree with 10 vertices gives the same sum."]),
    "cse-2022-cs-48": revise("cse-2022-cs-48", "one incoming edge for every vertex except the root"),
    "cse-2024-1-cs-24": revise("cse-2024-1-cs-24", "Cayley's formula"),
    "cse-2026-2-cs-26": revise("cse-2026-2-cs-26", "two spanning trees without a common edge"),
}
