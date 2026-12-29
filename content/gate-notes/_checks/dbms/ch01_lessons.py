"""Chapter 1: what the figures and the open examples say."""
from _figs01 import FIGS
from railway import rows as railway

FIGS.check()
# files-to-databases: the figures' own numbers.
run = next(r for r in railway("run") if r["train_no"] == 29101 and str(r["day"]) == "2027-01-16")
assert run["seats_left"] == 1
sold = [b["seat_no"] for b in railway("booking") if b["train_no"] == 29101 and str(b["day"]) == "2027-01-16"]
assert [s["seat_no"] for s in railway("seat") if s["train_no"] == 29101 and s["seat_no"] not in sold] == ["C1-13"]
taken = [(b["pid"], b["train_no"]) for b in railway("booking") if b["pid"] in (1, 2, 3) and b["train_no"] in (29101, 29205)]
assert sorted(taken) == [(1, 29101), (1, 29205), (2, 29101), (3, 29205)]
# three-levels: the conductor's list, and the bookings of the two examples.
name = {p["pid"]: p["name"] for p in railway("passenger")}
train = {b["seat_no"]: name[b["pid"]] for b in railway("booking") if b["train_no"] == 29101 and b["day"] == "2027-01-15" and b["seat_no"]}
assert train == {"C1-12": "Asha Verma", "C1-13": "Ravi Kumar"}
paid = {p["pnr"]: p["amount"] for p in railway("payment") if p["amount"] > 0}
assert FIGS["ex-two-views"]["steps"][0]["tables"][0]["rows"] == [[b["pnr"], b["train_no"], name[b["pid"]].split()[0], paid[b["pnr"]]] for b in railway("booking") if b["pnr"] in (4101, 4102, 4104)]
assert FIGS["ex-reorder"]["steps"][0]["tables"][0]["rows"] == [[b["pnr"], b["train_no"], b["status"]] for b in railway("booking") if b["pnr"] in (4101, 4102, 4104)]
print("chapter 1: figures and open examples agree with the sample database")
