"""The solutions of the PYQs of dm/08-graph-theory/01-graph-basics: those of the bank, opened with the concept that is tested, and
with the pitfalls that were missing. Every key is re-derived in l8_01_graph_basics.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1991-b-16-b": revise("cse-1991-b-16-b", "two vertices always share a degree"),
    "cse-1994-a-2-5": revise("cse-1994-a-2-5", "the handshake lemma for a regular graph"),
    "cse-1995-b-72": revise("cse-1995-b-72", "the number of odd vertices is even"),
    "cse-2000-b-6-a": revise("cse-2000-b-6-a", "count the neighbours of one vertex"),
    "cse-2001-a-40": revise("cse-2001-a-40", "a labelled graph is a choice of pairs"),
    "cse-2002-a-25": revise("cse-2002-a-25", "the edges of the complete graph", pitfalls=[
        "Choosing $n^2$: that counts ordered pairs and the pairs of a vertex with itself.", "Choosing D: $\\frac{(n+1)n}{2}$ counts one loop at every vertex, too."]),
    "cse-2004-cs-79": revise("cse-2004-cs-79", "count the missing edges", pitfalls=[
        "Choosing B: that sum counts graphs with **at most** $\\frac{n^2 - 3n}{2}$ edges.", "Choosing A: it counts graphs with exactly that many edges.", "Not noticing that $\\frac{n^2-n}{2} - \\frac{n^2-3n}{2} = n$."]),
    "it-2004-it-37": revise("it-2004-it-37", "the handshake lemma as one equation"),
    "cse-2006-cs-71": revise("cse-2006-cs-71", "neighbours of a set of size k", pitfalls=[
        "Forgetting the empty set. It shares nothing with anybody, so it is alone as well.", "Forgetting to check that a set with exactly 2 elements does have a neighbour: add one element from outside."]),
    "cse-2006-cs-72": revise("cse-2006-cs-72", "neighbours of a set of size k", pitfalls=[
        "Taking size 2 as the best, because the intersection has 2 elements. It gives $2^{n-2} - 1$, less than $3 \\cdot 2^{n-3}$.", "Treating the number as growing with the size. After size 4 every further element halves the free choices and gains less than a factor 2."]),
    "it-2008-it-27": revise("it-2008-it-27", "the number of odd vertices is even"),
    "cse-2009-cs-3": revise("cse-2009-cs-3", "two vertices always share a degree"),
    "cse-2010-cs-28": revise("cse-2010-cs-28", "is it a degree sequence"),
    "cse-2013-cs-24": revise("cse-2013-cs-24", "expected number of triangles"),
    "cse-2013-cs-25": revise("cse-2013-cs-25", "the handshake lemma", pitfalls=[
        "Thinking that a loop breaks Q. A loop adds 2 to the degree of its vertex, so the sum stays even.", "Reading P as ‘the number of vertices is even’. Only the odd ones are counted."]),
    "cse-2014-1-cs-51": revise("cse-2014-1-cs-51", "sum of degrees on a board", pitfalls=[
        "Counting only the moves sideways and up, 264. The rule also allows both differences to be 1.", "Counting one of the two diagonal directions only: 385.", "Forgetting to divide the sum of the degrees, 1012, by 2."]),
    "cse-2014-1-cs-52": revise("cse-2014-1-cs-52", "is it a degree sequence"),
    "cse-2014-2-cs-3": revise("cse-2014-2-cs-3", "the most edges without mixing"),
    "cse-2016-2-cs-28": revise("cse-2016-2-cs-28", "parity of the odd vertices", pitfalls=[
        "Choosing I. The 9 odd vertices need **one** more odd vertex, not fourteen.", "Forgetting that reacting is mutual. Only then is the graph undirected and the sum of the degrees even."]),
    "cse-2017-2-cs-23": revise("cse-2017-2-cs-23", "the handshake lemma as an inequality"),
    "cse-2022-cs-27": revise("cse-2022-cs-27", "the trace of the third power counts triangles", pitfalls=[
        "Dividing by 3 only. Each triangle has 3 starting points **and** 2 directions.", "Dividing by 2 only: that would be right for edges and the trace of $A^2$."]),
    "cse-2022-cs-42": revise("cse-2022-cs-42", "what the powers of the matrix count"),
}
