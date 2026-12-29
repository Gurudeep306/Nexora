"""Chapter 15 (mastery): every typed number is worked out a second time.

The tables of the questions are asked with SQLite, another engine than the PostgreSQL that answers the lessons;
what SQLite has no word for (EXCEPT ALL) is counted by hand. A question with a number that nobody checks is an error.
"""
import collections
import json
import pathlib
import sqlite3

FILE = pathlib.Path(__file__).resolve().parents[2] / "sql" / "15-mastery" / "practice.json"
raw = json.loads(FILE.read_text())
BANK = {q["id"].removeprefix("nx-sql-15-"): q for q in (raw if isinstance(raw, list) else raw["questions"])}
N = None


def ask(sql, before="", **tables):
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    for name, (cols, rows) in tables.items():
        db.execute(f"CREATE TABLE {name} ({cols})")
        n = cols.split(" REFERENCES")[0].count(",") + 1
        db.executemany(f"INSERT INTO {name} VALUES ({','.join('?' * n)})", [r if isinstance(r, tuple) else (r,) for r in rows])
    db.executescript(before)
    return db.execute(sql).fetchone()[0]


R, S = ("a", [1, 1, 2, 3]), ("a", [1, 1, 1, 3, 4])
got = {
    "01-q01": ask("SELECT count(*) FROM r JOIN s ON r.a = s.a", r=R, s=S),
    # A full join: the pairs, and the lonely rows of both sides.
    "01-q02": ask("SELECT (SELECT count(*) FROM r LEFT JOIN s ON r.a = s.a) + (SELECT count(*) FROM s WHERE a NOT IN (SELECT a FROM r))", r=R, s=S),
    "01-q03": ask("SELECT count(*) FROM (SELECT a FROM t GROUP BY a HAVING count(b) >= 1)", t=("a, b", [(1, 5), (1, N), (2, N), (2, N), (N, 7)])),
    "02-q02": ask("SELECT count(*) FROM t WHERE x IN (SELECT DISTINCT x FROM t ORDER BY x DESC LIMIT 3)", t=("x", [90, 90, 80, 70, 60])),
    "02-q05": ask("SELECT count(*) FROM o WHERE d BETWEEN '2026-01-01 00:00' AND '2026-01-31 00:00'", o=("d", ["2026-01-01 00:00", "2026-01-31 00:00", "2026-01-31 18:30", "2026-02-01 00:00"])),
    "03-q02": ask("SELECT count(*) + count(x) + count(DISTINCT x) FROM t", t=("x", [4, N, 4, 7, N])),
    "03-q03": ask("SELECT count(*) FROM r WHERE NOT (a = 1 OR b = 2)", r=("a, b", [(1, 3), (2, 2), (N, 3), (2, N), (3, 3)])),
    "03-q04": ask("SELECT count(*) FROM r JOIN s ON r.a = s.a", s=("a PRIMARY KEY", [1, 2, 3, 4]), r=("a NOT NULL REFERENCES s(a)", [1, 1, 2, 4, 4])),
    "03-q06": ask("SELECT sum(r.b) FROM r LEFT JOIN s ON r.a = s.a", r=("a, b", [(1, 10), (1, 20), (2, 30), (3, 40)]), s=("a, c", [(1, 5), (1, 6), (2, 5), (4, 7)])),
    "03-q08": ask("SELECT count(*) FROM (SELECT d FROM e GROUP BY d HAVING avg(p) >= 20)", e=("d, p", [("A", 10), ("A", 30), ("B", 20), ("B", N), ("C", 50), ("C", 50)])),
    "03-q09": ask("SELECT count(*) FROM t x JOIN t y ON x.a < y.a", t=("a", [1, 2, 2, 3])),
    "03-q13": sum((collections.Counter([1, 1, 2, 3]) - collections.Counter([2, 2, 4])).values()),
    "03-q14": ask("SELECT count(*) FROM t", before="INSERT OR IGNORE INTO t VALUES (20); INSERT OR IGNORE INTO t VALUES (17); INSERT OR IGNORE INTO t VALUES (NULL); INSERT OR IGNORE INTO t VALUES (18);", t=("age CHECK (age >= 18)", [])),
    "03-q16": ask("SELECT count(*) FROM e WHERE 1 >= (SELECT count(*) FROM e x WHERE x.d = e.d AND x.p > e.p)", e=("i, d, p", [(1, "A", 10), (2, "A", 20), (3, "A", 30), (4, "B", 40), (5, "B", 40), (6, "C", 5)])),
    "03-q19": ask("SELECT count(*) FROM node", before="DELETE FROM node WHERE id = 2;", node=("id PRIMARY KEY, parent REFERENCES node(id) ON DELETE CASCADE", [(1, N), (2, 1), (3, 1), (4, 2), (5, 4), (6, 3), (7, N)])),
    # The largest value is read once, before anything changes.
    "03-q20": sum(p + max([10, 20, 30]) for p in [10, 20, 30]),
}
numbers = {k for k, q in BANK.items() if q["type"] == "NAT"}
assert numbers == got.keys(), f"not checked: {sorted(numbers - got.keys())}; unknown: {sorted(got.keys() - numbers)}"
for k, v in got.items():
    want = BANK[k]["answer"]
    lo, hi = want if isinstance(want, list) else (want, want)
    assert lo <= v <= hi, f"{k}: the key says {want}, worked out {v}"
print(f"chapter 15: {len(got)} numbers agree")
