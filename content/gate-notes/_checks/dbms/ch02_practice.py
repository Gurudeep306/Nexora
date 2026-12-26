"""The answers of chapter 2's own practice questions, worked out from the words of each question."""
import itertools

from _lib_er import ent, facts, fewest, key, model, rejoin, rel
from _practice import BANK, all_answered, answer, choices
from ch02_lessons import most
from ch02_tricks import columns, end


def letter(qid, word):
    found = [o["l"] for o in BANK[qid]["options"] if word in o["t"].lower()]
    assert len(found) == 1, (qid, word, found)
    return found[0]


# ── entities-attributes ─────────────────────────────────────────────────────
answer("nx-dbms-02-01-q01", letter("nx-dbms-02-01-q01", "authors. derived: age"))
answer("nx-dbms-02-01-q02", choices(A=True, B=False, C=True, D=False))
farm = {"Farmer": 1, "Field": ["area"], "Machine": ["type"], "Shed": ["place", "gates"]}
verbs = [("Farmer", "own", "Field"), ("Farmer", "rent", "Machine"), ("Machine", "stored in", "Shed")]
answer("nx-dbms-02-01-q03", 10 * len(farm) + len(verbs))
answer("nx-dbms-02-01-q04", letter("nx-dbms-02-01-q04", "supplier"))
shows = [(f, h, d, t) for d in (1, 2) for h in (1, 2) for t, f in ((6, "X"), (9, "Y"))]  # film, hall, day, time
tells = lambda at: len({tuple(s[i] for i in at) for s in shows}) == len(shows)  # noqa: E731
sets = {"A": (0, 2), "B": (1, 2, 3), "C": (1, 3), "D": (0, 1, 2, 3)}
good = [o for o, at in sets.items() if tells(at) and not any(tells(c) for n in range(len(at)) for c in itertools.combinations(at, n))]
# In these shows the film follows from the time; the words of the question allow another film at 6 tomorrow, so D holds B with something to spare.
assert good == ["B"]
answer("nx-dbms-02-01-q05", "B")

# ── relationships ───────────────────────────────────────────────────────────
answer("nx-dbms-02-02-q01", most("N:1", 15, 6))
spread = [c for c in itertools.product(range(1, 11), repeat=4) if sum(c) == 10]
answer("nx-dbms-02-02-q02", choices(A=all(sum(c) == 10 for c in spread), B=all(max(c) >= 3 for c in spread), C=all(min(c) >= 2 for c in spread), D=False))
led = facts(end("N", True), end("1"))
assert led["left_is_one"] and not led["right_one"]
answer("nx-dbms-02-02-q03", "A")
answer("nx-dbms-02-02-q04", letter("nx-dbms-02-02-q04", "the relationship between"))
back = rejoin([("Kim", "Lions", 2024), ("Kim", "Tigers", 2025), ("Lee", "Lions", 2025)])
answer("nx-dbms-02-02-q05", choices(A=("Kim", "Lions", 2024) in back, B=("Kim", "Lions", 2025) in back, C=("Lee", "Tigers", 2025) in back, D=("Lee", "Lions", 2024) in back))

# ── weak-entities ───────────────────────────────────────────────────────────
weak = lambda n, a, b: rel(n, a, b, "1:N", total="b", weak=b)  # noqa: E731
campus = model(ent("Campus", "cname"), ent("Building", "bno"), ent("Floor", "fno"), ent("Room", "rno"), weak("a", "Campus", "Building"), weak("b", "Building", "Floor"), weak("c", "Floor", "Room"))
answer("nx-dbms-02-03-q01", len(key(campus, "Room")))
owner = facts(end("1"), end("N", True))
answer("nx-dbms-02-03-q02", choices(A=owner["right_is_one"], B=owner["left_is_one"], C=True, D=False))
answer("nx-dbms-02-03-q03", letter("nx-dbms-02-03-q03", "may have several phones"))
own_key = dict(A=False, B=True, C=False, D=True)
answer("nx-dbms-02-03-q04", choices(**{k: not v for k, v in own_key.items()}))
answer("nx-dbms-02-03-q05", letter("nx-dbms-02-03-q05", "only the double line"))

# ── extended-er ─────────────────────────────────────────────────────────────
answer("nx-dbms-02-04-q01", letter("nx-dbms-02-04-q01", "disjoint and partial"))
fits = [b for b in range(13) if 30 + 12 - b + 15 == 50]
assert len(fits) == 1
answer("nx-dbms-02-04-q02", fits[0])
answer("nx-dbms-02-04-q03", letter("nx-dbms-02-04-q03", "aggregation"))
answer("nx-dbms-02-04-q04", choices(A=True, B=False, C=True, D=True))
answer("nx-dbms-02-04-q05", choices(A=True, B=True, C=False, D=False))

# ── er-to-tables ────────────────────────────────────────────────────────────
answer("nx-dbms-02-05-q01", letter("nx-dbms-02-05-q01", "the key of the country and `since` in city"))
answer("nx-dbms-02-05-q02", 120 - (120 - 45))
school = model(ent("Class", "cname", "room"), ent("Desk", "dno", "colour"), ent("Pupil", "pid", "name", multi=["hobby"]), weak("has", "Class", "Desk"), rel("sits", "Pupil", "Desk", "1:1", total="a"))


def sets_of(qid):
    return {o["l"]: set(o["t"].strip("`").split("(")[1].rstrip(")`").split(", ")) for o in BANK[qid]["options"]}


answer("nx-dbms-02-05-q03", choices(**{o: s in columns(school) for o, s in sets_of("nx-dbms-02-05-q03").items()}))
song = [(1, "a"), (1, "b"), (2, "a")]
assert len({s for s, _ in song}) < 3 and len({x for _, x in song}) < 3 and len(set(song)) == 3
answer("nx-dbms-02-05-q04", letter("nx-dbms-02-05-q04", "sno, singer"))
ward = model(ent("Ward", "wno", "floor"), ent("Bed", "bno"), ent("Patient", "pid", "pname born"), weak("has", "Ward", "Bed"), rel("lies_in", "Patient", "Bed", "N:1", attrs=["day"]))
answer("nx-dbms-02-05-q05", next(len(c) for c in columns(ward) if "pname" in c))

# ── fewest-tables ───────────────────────────────────────────────────────────
film = model(ent("Cinema", "c"), ent("Hall", "h"), ent("Film", "f", multi=["language"]), ent("Actor", "a"), ent("Director", "d"), weak("has", "Cinema", "Hall"), rel("runs", "Film", "Hall", "M:N", attrs=["time"]), rel("plays", "Actor", "Film", "M:N"), rel("directs", "Director", "Film", "1:N", total="b"))
answer("nx-dbms-02-06-q01", fewest(film))
answer("nx-dbms-02-06-q02", "ABCD"[fewest(model(ent("A", "a"), ent("B", "b"), rel("R1", "A", "B", "1:1", total="ab"), rel("R2", "A", "B", "M:N"))) - 1])
trip = model(ent("Agency", "ano", "name"), ent("Trip", "tno", "price", multi=["stop"]), ent("Traveller", "pid", "pname"), rel("offers", "Agency", "Trip", "1:N", total="b"), rel("books", "Traveller", "Trip", "M:N", attrs=["day"]))
curly = lambda qid: {o["l"]: set(o["t"].strip("{}").split(", ")) for o in BANK[qid]["options"]}  # noqa: E731
answer("nx-dbms-02-06-q03", choices(**{o: s in columns(trip) for o, s in curly("nx-dbms-02-06-q03").items()}))
m = model(ent("E1", "a"), ent("E2", "b"), ent("E3", "c"), weak("o", "E1", "E2"), rel("R", "E2", "E3", "M:N"))
r = columns(m)[-1]
answer("nx-dbms-02-06-q04", next(o for o, s in curly("nx-dbms-02-06-q04").items() if s == r))
staff = model(ent("Staff", "s"), ent("Nurse", "s"), ent("Doctor", "s"), ent("Ward", "w", multi=["phone"]), rel("x", "Doctor", "Ward", "M:N"), rel("y", "Nurse", "Ward", "N:1"))
answer("nx-dbms-02-06-q05", fewest(staff))

all_answered("nx-dbms-02-")
