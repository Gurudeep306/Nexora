"""The booking sheet of chapters 7 and 8: every ticket that has a seat, joined into one flat table. Its rows are joined from railway.py,
never typed. Run it to see the rows and the proof that its parts are tables of client/src/sql/data/railway.sql."""
import itertools

from _lib_nf import says
from railway import DB, rows

MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
COLS = ["pnr", "day", "seat_no", "pid", "pname", "phone", "train_no", "tname", "class", "amount"]
#: What the railway promises about them.
FDS = "pnr -> pid, train_no, day, seat_no; train_no, day, seat_no -> pnr; pid -> pname, phone; train_no -> tname; train_no, seat_no -> class; train_no, class -> amount"
#: The parts that chapter 8 ends in: our name, its columns, and the table of the course that it is.
PARTS = {"booking": ["pnr", "pid", "train_no", "day", "seat_no"], "passenger": ["pid", "pname", "phone"], "train": ["train_no", "tname"], "seat": ["train_no", "seat_no", "class"], "fare": ["train_no", "class", "amount"]}
REAL = {("passenger", "pname"): "name", ("train", "tname"): "name"}


def shown(iso):
    """A day as the figures write it: 15 Jan."""
    return f"{int(iso[8:])} {MONTHS[int(iso[5:7]) - 1]}"


def by(name, *cols):
    return {tuple(r[c] for c in cols): r for r in rows(name)}


def join(tickets):
    people, trains, seats, fares = by("passenger", "pid"), by("train", "train_no"), by("seat", "train_no", "seat_no"), by("fare", "train_no", "class")
    out = []
    for b in tickets:
        p, t = people[b["pid"],], trains[b["train_no"],]
        c = seats[b["train_no"], b["seat_no"]]["class"]
        out.append([b["pnr"], shown(b["day"]), b["seat_no"], b["pid"], p["name"], p["phone"], b["train_no"], t["name"], c, fares[b["train_no"], c]["amount"]])
    return out


ROWS = join([b for b in rows("booking") if b["seat_no"]])


def sheet(*cols, only=lambda r: True, name="booking_sheet", key=("pnr",)):
    """Some columns of the sheet as the table of a figure."""
    return dict(name=name, cols=list(cols), key=list(key), rows=[[r[COLS.index(c)] for c in cols] for r in ROWS if only(dict(zip(COLS, r)))])


def part(cols, table=ROWS):
    return {tuple(r[COLS.index(c)] for c in cols) for r in table}


def people(*cols, pids):
    """Rows of the table passenger; its name column is called pname here, as in the sheet."""
    return [[r["name" if c == "pname" else c] for c in cols] for i in pids for r in rows("passenger") if r["pid"] == i]


def holds(left, right, table=ROWS):
    seen = {}
    return all(seen.setdefault(tuple(r[COLS.index(c)] for c in left), v) == v for r in table for v in [tuple(r[COLS.index(c)] for c in right)])


def check():
    names = lambda s: [a.strip() for a in s.split(",")]  # noqa: E731
    for f in FDS.split(";"):
        x, y = f.split("->")
        assert holds(names(x), names(y)), f
    # pname gives nothing: the second Ravi Kumar only waits for a seat today, and the day he gets one the sheet has both.
    assert len(ROWS) == 10 and holds(["pname"], ["phone"])
    ravi = dict(next(b for b in rows("booking") if b["pid"] == 6), seat_no="C1-13", day="2027-01-16")
    assert not holds(["pname"], ["pid"], ROWS + join([ravi])) and not holds(["pname"], ["phone"], ROWS + join([ravi]))
    # Each part holds only rows of a real table; the rows it lacks are the facts that the sheet has no place for.
    missing = {}
    for t, cols in PARTS.items():
        have = {tuple(shown(r[REAL.get((t, c), c)]) if c == "day" else r[REAL.get((t, c), c)] for c in cols) for r in rows(t)}
        assert part(cols) <= have, t
        missing[t] = have - part(cols)
    assert not missing["train"] and not missing["fare"], "every train and every fare is on the sheet"
    assert {r[0] for r in missing["passenger"]} == {6, 8} and all(r[4] is None for r in missing["booking"])
    # Joined again, the five parts are the sheet: not a row more.
    b, p, t, s, f = (part(c) for c in PARTS.values())
    again = {(n, d, q, i, pn, ph, no, tn, c, a) for n, i, no, d, q in b for i2, pn, ph in p if i2 == i for n2, tn in t if n2 == no for n3, q2, c in s if (n3, q2) == (no, q) for n4, c2, a in f if (n4, c2) == (no, c)}
    assert again == {tuple(r) for r in ROWS}
    return missing


if __name__ == "__main__":
    for r in ROWS:
        print(r)
    print({t: len(m) for t, m in check().items()}, "rows of the real tables that the sheet cannot show")
