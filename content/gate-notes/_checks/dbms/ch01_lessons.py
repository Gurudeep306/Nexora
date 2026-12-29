"""Chapter 1: what the figures and the open examples say."""
from _figs01 import FIGS
from college import rows
from railway import rows as railway

FIGS.check()
# files-to-databases: the figures' own sums.
assert (500 - 200, 500 - 100, 500 - 200 - 100) == (300, 400, 200) and 900 - 300 == 600 and 900 + 100 == 600 + 400
taken = [r for r in rows("enrolled") if r["roll"] in (1, 2, 3) and r["course_id"] in ("C1", "C2")]
assert len(taken) == 4 and sum(r["course_id"] == "C1" for r in taken) == 3 and [r["course_id"] for r in taken if r["roll"] == 1] == ["C1", "C2"]
# three-levels: the conductor's list, and the bookings of the two examples.
name = {p["pid"]: p["name"] for p in railway("passenger")}
train = {b["seat_no"]: name[b["pid"]] for b in railway("booking") if b["train_no"] == 29101 and b["day"] == "2027-01-15" and b["seat_no"]}
assert train == {"C1-12": "Asha Verma", "C1-13": "Ravi Kumar"}
paid = {p["pnr"]: p["amount"] for p in railway("payment") if p["amount"] > 0}
assert FIGS["ex-two-views"]["steps"][0]["tables"][0]["rows"] == [[b["pnr"], b["train_no"], name[b["pid"]].split()[0], paid[b["pnr"]]] for b in railway("booking") if b["pnr"] in (4101, 4102, 4104)]
assert FIGS["ex-reorder"]["steps"][0]["tables"][0]["rows"] == [[b["pnr"], b["train_no"], b["status"]] for b in railway("booking") if b["pnr"] in (4101, 4102, 4104)]
print("chapter 1: figures and open examples agree with the sample database")
