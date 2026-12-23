"""Chapter 8: every trick works where it says and fails where it says; every folded example is worked out."""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib_routing import INF, Net, walk
from _tricks import finish, proves

r = random.Random(8)


# ------------------------------------------------------------- lesson 1: forwarding and routing
@proves("trick-one-packet", "ex-who-sort")
def jobs():
    """Sorted by what they change: this packet, or the table."""
    changes = {"send vector": "table", "look up": "packet", "Dijkstra": "table", "lower TTL": "packet"}
    assert [j for j, c in changes.items() if c == "table"] == ["send vector", "Dijkstra"]


@proves("ex-who-break")
def gap():
    """Before the next vector A still points to B; afterwards the direct link of cost 5 is best."""
    g = Net("A B 1, B C 1, A C 5")
    assert g.hop("A", "C") == {"B"} and g.but("B", "C").dist()["A", "C"] == 5 and g.but("B", "C").hop("A", "C") == {"C"}


@proves("ex-who-static", "ex-trace-line", "ex-trace-loop", "ex-trace-back", "trick-arrows")
def chains():
    """The chains and rings of next hops in the examples."""
    assert walk({"A": "B", "B": "A"}, "A", "C", 4) == list("ABABA")
    assert walk({"P": "Q", "Q": "S", "S": "T"}, "P", "T", 8) == list("PQST")
    ring = walk({"A": "B", "B": "C", "C": "A"}, "A", "D", 6)
    assert len(ring) == 7 and ring[-1] == "A" and all(walk({"A": "B", "B": "C", "C": "A"}, x, "D", 50)[-1] != "D" for x in "ABC")
    there, back = walk({"A": "B", "B": "D"}, "A", "D", 9), walk({"D": "C", "C": "A"}, "D", "A", 9)
    links = lambda p: {frozenset(x) for x in zip(p, p[1:])}
    assert len(links(there) | links(back)) == 4
    # Any set of next hops: a start delivers exactly when its chain meets no router twice.
    for _ in range(500):
        t = {x: r.choice([y for y in "ABCDZ" if y != x]) for x in "ABCD"}
        for x in t:
            p = walk(t, x, "Z", 40)
            assert (p[-1] == "Z") == (len(set(p)) == len(p))


if __name__ == "__main__":
    finish("08-routing")
