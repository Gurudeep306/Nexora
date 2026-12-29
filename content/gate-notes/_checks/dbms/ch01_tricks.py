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
STUDENT = [dict(roll=1, name="Asha", dept="CS", cgpa=9.1), dict(roll=2, name="Ravi", dept="CS", cgpa=8.2), dict(roll=3, name="Nisha", dept="EE", cgpa=8.2)]
rows = lambda t: {tuple(sorted(r.items())) for r in t}  # noqa: E731


@proves("trick-start-with-files", "ex-two-views", "ex-reorder", "ex-schema-or-state", "cse-2026-2-cs-5")
def level_of():
    """A view shows part of the tables, another order of the file is the same table, and a new row is no new schema."""
    library = [{k: r[k] for k in ("roll", "name", "dept")} for r in STUDENT]
    cs = [{k: r[k] for k in ("roll", "name", "cgpa")} for r in STUDENT if r["dept"] == "CS"]
    assert library != cs and [t["name"] for t in last("ex-two-views")["tables"]] == ["student", "library", "cs"]
    assert rows(STUDENT) == rows(sorted(STUDENT, key=lambda r: r["dept"], reverse=True)) and STUDENT != STUDENT[::-1]
    shown = last("ex-reorder")["tables"][1]["rows"]
    assert {r[0] for r in shown} == {r["roll"] for r in STUDENT if r["dept"] == "CS"}
    assert set(STUDENT[0]) == set((STUDENT + [dict(roll=4, name="Omar", dept="ME", cgpa=6.9)])[-1])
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
    assert [s["level"] for s in FIGS["shift"]["shifts"]] == [2, 1, 1] and "breaks" in FIGS["shift"]["shifts"][2]
    key("cse-1994-a-3-11", "False")


# ── inside-a-dbms ───────────────────────────────────────────────────────────
@proves("trick-what-arrives", "ex-typo", "ex-twice", "ex-after-crash")
def parts():
    """A wrong name is found in the catalog; a block that is in memory is not read again; the log decides after a crash."""
    from college import COLUMNS
    assert "rol" not in COLUMNS["student"] and list(COLUMNS["student"]) == ["roll", "name", "dept_id", "year", "cgpa"]
    held, reads = set(), 0
    for row in (1, 1, 2):
        block = (row - 1) // 2
        reads += block not in held
        held.add(block)
    assert reads == 1
    disk, log = {"P": "old", "Q": "new"}, {"P": ("old", "new", True), "Q": ("old", "new", False)}
    after = {x: (new if done else old) for x, (old, new, done) in log.items()}
    assert after == {"P": "new", "Q": "old"} and all(after[x] != disk[x] for x in disk)


@proves("trick-catalog-or-rows", "ex-empty", "ex-who", "ex-index-order")
def what_an_order_changes():
    """Orders on a table with and without rows: a change of the form is seen in both, a change of values only in the full one."""
    def fees(t):
        return {"cols": t["cols"], "rows": [r[:-1] + [100] for r in t["rows"]]}

    def column(t):
        return {"cols": t["cols"] + ["new"], "rows": [r + [None] for r in t["rows"]]}

    def insert(t):
        return {"cols": t["cols"], "rows": t["rows"] + [["chess", 0]]}

    empty, full = {"cols": ["club", "fee"], "rows": []}, {"cols": ["club", "fee"], "rows": [["film", 50]]}
    assert fees(empty) == empty and fees(full) != full and column(empty) != empty and insert(empty) != empty
    assert [o["kind"] for o in FIGS["ex-empty"]["orders"]] == ["DML", "DML", "DDL"]


if __name__ == "__main__":
    finish("01-why-databases")
