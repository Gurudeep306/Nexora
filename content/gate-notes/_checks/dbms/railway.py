"""The train booking database of the course, to compute with. Its rows come out of real PostgreSQL (scripts/gate-notes/railway.mjs), so a
check, a figure and an SQL example always see the same ones."""
import json
from pathlib import Path

DB = json.loads((Path(__file__).parent / "railway.json").read_text(encoding="utf-8"))


def rows(name):
    """The rows of a table as dictionaries. A day is text such as "2027-01-15"."""
    cols = [c["name"] for c in DB[name]["cols"]]
    return [dict(zip(cols, r)) for r in DB[name]["rows"]]


def key(name):
    return [c["name"] for c in DB[name]["cols"] if c.get("key")]


for table in DB:
    ids = [tuple(r[k] for k in key(table)) for r in rows(table)]
    assert len(set(ids)) == len(ids) and all(v is not None for i in ids for v in i), table

if __name__ == "__main__":
    # Facts that lessons and figures count on. Change a row, and this says what else changes.
    out = {t["train_no"] for t in rows("train") if t["from_code"] == "NDLS"}
    went = {p["pid"]: {b["train_no"] for b in rows("booking") if b["pid"] == p["pid"]} for p in rows("passenger")}
    assert [p for p, t in went.items() if out <= t] == [1, 5], "Asha and Divya booked every train that leaves Delhi"
    assert [p for p, t in went.items() if not t] == [8], "Zoya never booked"
    assert [p["pid"] for p in rows("passenger") if p["name"] == "Ravi Kumar"] == [2, 6], "two passengers share a name"
    paid = {p["pnr"] for p in rows("payment")}
    assert [b["pnr"] for b in rows("booking") if b["pnr"] not in paid] == [4109], "one booking has no payment"
    assert not [t for t in rows("train") if "BPL" in (t["from_code"], t["to_code"])], "no train calls at Bhopal"
    print(f"{sum(len(t['rows']) for t in DB.values())} rows in {len(DB)} tables")
