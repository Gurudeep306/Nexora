"""Chapter 1: what the figures and the open examples say."""
from _figs01 import CRASH, FIGS, QUERY, UPDATE
from college import rows

FIGS.check()
# files-to-databases: the figures' own numbers.
import railway  # noqa: E402

run = next(r for r in railway.rows("run") if r["train_no"] == 29101 and str(r["day"]) == "2027-01-16")
assert run["seats_left"] == 1
sold = [b["seat_no"] for b in railway.rows("booking") if b["train_no"] == 29101 and str(b["day"]) == "2027-01-16"]
assert [s["seat_no"] for s in railway.rows("seat") if s["train_no"] == 29101 and s["seat_no"] not in sold] == ["C1-13"]
taken = [(b["pid"], b["train_no"]) for b in railway.rows("booking") if b["pid"] in (1, 2, 3) and b["train_no"] in (29101, 29205)]
assert sorted(taken) == [(1, 29101), (1, 29205), (2, 29101), (3, 29205)]
# three-levels: the guard's question.
building = {d["dept_id"]: d["building"] for d in rows("department")}
assert next(building[s["dept_id"]] for s in rows("student") if s["name"] == "Nisha") == "Block B"
# inside-a-dbms: the question and the changed mark.
assert QUERY["stops"][-1]["result"] == ", ".join(s["name"] for s in rows("student") if s["dept_id"] == "CS")
assert next(e["marks"] for e in rows("enrolled") if e["roll"] == 4) == 55 and UPDATE["stops"][0]["why"] == "Roll 4 gets 58 in place of 55."
order = [s["at"] for s in UPDATE["stops"]]
assert order.index("locks") < order.index("buffer") < order.index("log") and "disk" not in order and CRASH["stops"][-1]["result"] == "58"
assert 10e-3 / 100e-9 == 1e5
print("chapter 1: figures and open examples agree with the sample database")
