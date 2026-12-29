"""Chapter 2: what the figures and the open examples say, with the definitions of _lib_er.py."""
from _figs02 import FIGS, FOLD, MIX, SHOP, SYSTEM
from _lib_er import ent, fewest, key, model, rejoin, rel, states, tables
from railway import DB, rows as railway

FIGS.check()
# relationships: the lines of the figures are bookings of the railway.
first = {p["pid"]: p["name"].split()[0] for p in railway("passenger")}
booked = [(first[b["pid"]], b["train_no"], b["seat_no"]) for b in railway("booking")]
made = {str(b["pnr"]): first[b["pid"]] for b in railway("booking")}
assert FIGS["minmax"]["pairs"] == FIGS["part"]["pairs"] == [[b, made[b]] for b in ("4101", "4102", "4104")] and "Zoya" not in made.values()
assert all(tuple(f) in booked for f in FIGS["attach"]["facts"])
extra = lambda facts: sorted(set(rejoin(facts)) - set(map(tuple, facts)))  # noqa: E731
assert [extra(c["facts"]) for c in FIGS["ternary"]["cases"]] == [[("Meera", "DB", "Blue")], []]
assert extra([("Rao", "Asha", "pills"), ("Rao", "Omar", "drops"), ("Sen", "Asha", "drops")]) == [("Rao", "Asha", "drops")]


def most(ratio, m, n):
    """The largest set of pairs that keeps the ratio, grown one pair at a time (each of the four rules is a bound for every row and column)."""
    pairs = set()
    for x in range(m):
        for y in range(n):
            if (ratio in ("1:1", "N:1") and any(p[0] == x for p in pairs)) or (ratio == "1:1" and any(p[1] == y for p in pairs)):
                continue
            pairs.add((x, y))
    return len(pairs)


assert [most(r, 30, 4) for r in ("N:1", "M:N", "1:1")] == [30, 120, 4]
for ratio, bound in (("1:1", min), ("N:1", lambda m, n: m), ("M:N", lambda m, n: m * n)):
    letters = [("N" if c in "MN" else "1") for c in ratio.split(":")]
    legal = states(*letters, False, False)
    for m in (1, 2):
        for n in (1, 2):
            assert max(len(p) for a, b, p in legal if (len(a), len(b)) == (m, n)) == bound(m, n) == most(ratio, m, n)

# weak-entities
train = model(ent("Train", "tno", "name"), ent("Coach", "cno", "class"), rel("has", "Train", "Coach", "1:N", total="b", weak="Coach"))
assert key(train, "Coach") == ["tno", "cno"]

# er-to-tables, fewest-tables
college = model(ent("Student", "roll", "name"), ent("Hostel", "hid", "warden"), ent("Club", "cid", "title"), rel("lives_in", "Student", "Hostel", "N:1"), rel("joins", "Student", "Club", "M:N", attrs=["since"]))
assert sorted(n for _, n in tables(college)) == [2, 2, 3, 3]
hotel = model(ent("Hotel", "hno", "name", multi=["phone"]), ent("Room", "rno", "beds label", parts={"label": ["floor", "wing"]}), rel("has", "Hotel", "Room", "1:N", total="b", weak="Room"))
assert sorted(n for _, n in tables(hotel)) == [2, 2, 5]
factory = model(ent("Factory", "fid"), ent("Machine", "mid"), ent("Worker", "wid", multi=["skill"]), rel("has", "Factory", "Machine", "1:N"), rel("operates", "Worker", "Machine", "M:N", attrs=["hours"]), rel("leads", "Worker", "Factory", "1:1", total="b"))
assert fewest(factory) == 5
assert (fewest(FOLD), fewest(MIX), fewest(SHOP)) == (5, 5, 4)
by_hand = model(ent("A", "a1", "a2"), ent("B", "b1", "b2"), ent("C", "c1", "c2"), rel("r", "A", "B", "N:1"), rel("s", "B", "C", "1:N", total="b", weak="C"))
assert sorted(n for _, n in tables(by_hand)) == [2, 3, 3]


def rule(m):
    """The counting rule of the lesson."""
    boxes, many = len(m["entities"]), sum(len(r["ends"]) > 2 or all(e["max"] == "N" for e in r["ends"]) for r in m["rels"] if not r.get("weak"))
    melt = sum(len(r["ends"]) == 2 and all(e["max"] == "1" and e.get("total") for e in r["ends"]) for r in m["rels"])
    return boxes + many + sum(len(e.get("multi") or []) for e in m["entities"]) - melt


for m in (train, college, hotel, factory, by_hand, FOLD, MIX, SHOP):
    assert rule(m) == fewest(m)
# The whole booking office becomes the eight tables of the course, column for column (their names and roles: tests/database-foundations.test.js).
assert fewest(SYSTEM) == rule(SYSTEM) == len(DB) == 8 and len(SYSTEM["rels"]) == 11
assert sorted(n for _, n in tables(SYSTEM)) == sorted(len(t["cols"]) for t in DB.values())
print("chapter 2: figures and open examples agree with the definitions")
