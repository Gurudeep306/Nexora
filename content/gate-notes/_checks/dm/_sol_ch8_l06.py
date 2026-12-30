"""The solutions of the PYQs of dm/08-graph-theory/06-planarity: those of the bank, opened with the concept that is tested, and
with the pitfalls that were missing. Every key is re-derived in l8_06_planarity.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1992-a-1-x": revise("cse-1992-a-1-x", "the most edges of a planar graph"),
    "cse-1992-a-2-viii": revise("cse-1992-a-2-viii", "the smallest graphs that are not planar"),
    "cse-2003-cs-40": revise("cse-2003-cs-40", "too many edges if every degree is large", pitfalls=[
        "Assuming that the graph is planar. Only the inequality is given, and only the inequality is needed.", "Choosing 5: the icosahedron has 12 vertices, 30 edges and all degrees 5, so 5 is possible."]),
    "cse-2005-cs-10": revise("cse-2005-cs-10", "Euler's formula"),
    "cse-2005-cs-47": revise("cse-2005-cs-47", "a hidden K₃,₃"),
    "cse-2007-cs-4": revise("cse-2007-cs-4", "the smallest graphs that are not planar"),
    "cse-2011-cs-17": revise("cse-2011-cs-17", "redraw before you judge"),
    "cse-2012-cs-17": revise("cse-2012-cs-17", "Euler's formula without the outside face", pitfalls=[
        "Answering 7, which is not among the options but tempts to guess: it counts the outside face.", "Trying to draw a graph with these numbers. The formula gives the same result for every drawing."]),
    "cse-2014-3-cs-52": revise("cse-2014-3-cs-52", "degrees at least 3 force many faces"),
    "cse-2015-1-cs-54": revise("cse-2015-1-cs-54", "all faces are triangles"),
    "cse-2021-1-cs-16": revise("cse-2021-1-cs-16", "Euler's formula"),
}
