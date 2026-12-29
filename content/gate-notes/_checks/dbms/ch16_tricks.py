"""Chapter 16: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import random

from _figs11 import FIGS
from _lib_cost import external_sort
from _tricks import finish, proves
from college import rows
from dbmslib import BANK

rnd = random.Random(11)
one = lambda b: [[0]] * b  # noqa: E731  a file of b blocks with one record in each
runs = lambda b, m: external_sort(one(b), m)[0]  # noqa: E731
file = lambda n, b: [[0] * (n // b)] * b  # noqa: E731  n rows in b full blocks
E, S, C = rows("enrolled"), rows("student"), rows("course")
marks = lambda test: [e for e in E if e["marks"] is not None and test(e["marks"])]  # noqa: E731


def said(qid, *parts):
    """The numbers used here stand in the question."""
    text = BANK[qid]["text"].replace(" ", "")
    for p in parts:
        assert p.replace(" ", "") in text, f"{qid}: {p} is not in the question"


# ────────────────────────────────────────────────────────────────── 1  life-of-a-query
KNOWS = [("parser", {"grammar"}), ("catalog", {"grammar", "names"}), ("optimiser", {"grammar", "names", "sizes"}), ("executor", {"grammar", "names", "sizes", "rows"})]


@proves("trick-needs")
def the_first_part_that_knows():
    """The first part that has what is needed finds the mistake; a value written in the text needs no row."""
    first = lambda need: next(part for part, has in KNOWS if need <= has)  # noqa: E731
    need = [{"grammar"}, {"names"}, {"rows"}]
    assert [first(n) for n in need] == [g["answer"] for g in FIGS["who"]["gaps"]] and first({"sizes"}) == "optimiser"
    assert first(set()) != "executor"  # 1 / 0


def read_until(data, test, wanted=1, sort=None):
    """Rows read until `wanted` rows came out, without and with a sort in the plan."""
    if sort:
        return len(data)
    got = 0
    for i, x in enumerate(data, 1):
        got += bool(test(x))
        if got == wanted:
            return i
    return len(data)


@proves("trick-last-row", "ex-first-row", "ex-blocking", "ex-limit")
def last_row():
    """The smallest value can move to the last row and change the first answer; a filter's first answer cannot change that way."""
    cg = [s["cgpa"] for s in S]
    assert min(cg[:-1]) != min(cg[:-1] + [0]) and next(x for x in cg if x > 8) == next(x for x in cg + [10] if x > 8)
    assert min(sorted(cg)) == sorted(cg)[0]  # sorted already: the first row is the answer
    assert read_until(E, lambda e: e["course_id"] == "C3") == 3 and len(E) == 12
    cs = sorted((s for s in S if s["dept_id"] == "CS"), key=lambda s: s["cgpa"])
    assert (cs[0]["name"], cs[0]["cgpa"], len(cs)) == ("Ravi", 8.2, 3) and read_until(S, None, sort="cgpa") == 8
    high = lambda e: e["marks"] is not None and e["marks"] > 90  # noqa: E731
    assert [i for i, e in enumerate(E, 1) if high(e)] == [3, 9] and read_until(E, high, 2) == 9 and read_until(E, high, 2, sort="marks") == 12


if __name__ == "__main__":
    finish("16-inside-postgresql")
