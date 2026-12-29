"""Chapter 1: what the figures and the open examples say."""
from _figs01 import CRASH, FIGS, QUERY, UPDATE
from college import rows

FIGS.check()
# files-to-databases: the figures' own sums.
assert (500 - 200, 500 - 100, 500 - 200 - 100) == (300, 400, 200) and 900 - 300 == 600 and 900 + 100 == 600 + 400
taken = [r for r in rows("enrolled") if r["roll"] in (1, 2, 3) and r["course_id"] in ("C1", "C2")]
assert len(taken) == 4 and sum(r["course_id"] == "C1" for r in taken) == 3 and [r["course_id"] for r in taken if r["roll"] == 1] == ["C1", "C2"]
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
