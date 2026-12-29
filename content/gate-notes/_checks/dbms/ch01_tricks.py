"""Chapter 1: every trick, every folded example and each past question, on small stores that can be broken."""
from _figs01 import FIGS, LINKS, TAKES
from _tricks import finish, proves
from dbmslib import BANK, key, options, pick


def last(name):
    return FIGS[name]["steps"][-1]


# ── files-to-databases ──────────────────────────────────────────────────────
TROUBLE = {(2, 1, False): "inconsistency", (1, 2, False): "concurrent access", (1, 1, True): "atomicity", (1, 1, False): "integrity"}  # copies, writers, stopped half-way


@proves("trick-count-writers", "ex-spelling", "ex-seat", "ex-not-cured")
def the_name_of_the_trouble():
    """Copies, writers and an unfinished change tell the four troubles apart; the open story has three of them at once."""
    assert len(set(TROUBLE.values())) == 4 and TROUBLE[1, 1, False] == "integrity"
    booking, refund = {"Ravi Kumar"}, {"R. Kumar": 310}
    assert not booking & set(refund) and last("ex-spelling")["tables"][1]["rows"] == [[2, -310]]
    # Two seats, three counters: all read, then all save.
    free = 2
    seen = [free for _ in range(3)]
    tickets = sum(s > 0 for s in seen)
    for s in seen:
        free = s - 1
    assert (tickets, free) == (3, 1)
    assert 450 > 0 and 540 > 0 and not -1180 > 0  # the constraint on a fare


@proves("ex-layout")
def the_layout_moves():
    """A program that counts fields reads the wrong one after a field is put in; one that names the column does not."""
    old, new = ["Asha", "Delhi", 540], ["Asha", "90000", "Delhi", 540]
    assert old[2] == 540 and new[2] == "Delhi" and dict(zip(("name", "phone", "city", "amount"), new))["amount"] == 540


@proves("trick-owners", "ex-folders", "ex-tree-count", "ex-turned", "cse-1992-b-13-a")
def copies_in_a_tree():
    """A tree writes a child once for every parent; with several owners nothing is written twice."""
    courses = {c for _, c in LINKS}
    assert (len(TAKES), len(courses), len(LINKS)) == (4, 3, 7) and {s for s, _ in LINKS} == set(TAKES)
    assert len(TAKES) + len(LINKS) == 11 and len(LINKS) - len(courses) == 4 and len(TAKES) + len(courses) == 7
    assert len(courses) + len(LINKS) == 10 and len(LINKS) - len(TAKES) == 3
    a = BANK["cse-1992-b-13-a"]["answer"]
    assert "virtual records" in a and "owner–member" in a and "normalization" in a


# ── three-levels ────────────────────────────────────────────────────────────
SOLD = [dict(zip(("pnr", "train_no", "name", "paid"), r)) for r in FIGS["ex-two-views"]["steps"][0]["tables"][0]["rows"]]
STUDENT = [dict(roll=1, name="Asha", dept="CS", cgpa=9.1), dict(roll=2, name="Ravi", dept="CS", cgpa=8.2), dict(roll=3, name="Nisha", dept="EE", cgpa=8.2)]
rows = lambda t: {tuple(sorted(r.items())) for r in t}  # noqa: E731


@proves("trick-start-with-files", "ex-two-views", "ex-reorder", "ex-schema-or-state", "cse-2026-2-cs-5")
def level_of():
    """A view shows part of the tables, another order of the file is the same table, and a new row is no new schema."""
    conductor = [[r["pnr"], r["name"]] for r in SOLD if r["train_no"] == 29101]
    cashier = [[r["pnr"], r["paid"]] for r in SOLD]
    assert [t["rows"] for t in last("ex-two-views")["tables"][1:]] == [conductor, cashier]
    before, after = (FIGS["ex-reorder"]["steps"][k]["tables"][0]["rows"] for k in (0, 1))
    assert before != after and sorted(before) == sorted(after)
    assert last("ex-reorder")["tables"][1]["rows"] == [r for r in before if r[1] == 29101]
    assert set(SOLD[0]) == set((SOLD + [dict(pnr=4114, train_no=29101, name="Zoya", paid=540)])[-1])
    good = {"I": "N", "II": "M", "III": "L"}
    pick("cse-2026-2-cs-5", {o: dict(p.split(" – ") for p in t.split(", ")) == good for o, t in options("cse-2026-2-cs-5").items()})


@proves("trick-named-by-change", "ex-new-disk", "ex-rename", "ex-which-break", "cse-1994-a-3-11")
def what_a_view_can_rebuild():
    """After a rename and after a split the old rows come back; after a column is dropped no rule gives it back."""
    renamed = [{("grade" if k == "cgpa" else k): v for k, v in r.items()} for r in STUDENT]
    assert rows([{("cgpa" if k == "grade" else k): v for k, v in r.items()} for r in renamed]) == rows(STUDENT)
    left, right = [dict(roll=r["roll"], name=r["name"]) for r in STUDENT], [dict(roll=r["roll"], dept=r["dept"], cgpa=r["cgpa"]) for r in STUDENT]
    assert rows([{**a, **b} for a in left for b in right if a["roll"] == b["roll"]]) == rows(STUDENT)
    # Two different tables that look the same after the column is gone: no function can tell what was there.
    other = [{**r, "cgpa": 5.0} for r in STUDENT]
    cut = lambda t: rows([{k: v for k, v in r.items() if k != "cgpa"} for r in t])  # noqa: E731
    assert cut(STUDENT) == cut(other) and rows(STUDENT) != rows(other)
    key("cse-1994-a-3-11", "False")


if __name__ == "__main__":
    finish("01-why-databases")
