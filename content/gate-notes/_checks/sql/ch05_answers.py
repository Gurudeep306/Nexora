"""SQL chapter 5: the answers, worked out a second time.

PostgreSQL proves the figures, the live queries and the problems while the notes are built. This file works out the
answers of the past questions and of our practice questions with SQLite, on the tables printed in the question, or by
trying all small tables where a question says "always" or "can be".
"""
import itertools
import json
import pathlib
import re
import sqlite3

ROOT = pathlib.Path(__file__).resolve().parents[4]
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
MINE = {q["id"]: q for q in json.loads((ROOT / "content/gate-notes/sql/05-groups-and-totals/practice.json").read_text())}
done = set()


def key(qid, value):
    """The answer of the bank, or of practice.json, must be `value`."""
    qid = qid if qid in BANK else f"nx-sql-05-{qid}"
    want = (BANK.get(qid) or MINE[qid])["answer"]
    if isinstance(value, (int, float)):
        assert abs(float(want) - value) < 1e-9, (qid, want, value)
    else:
        assert (list(want) if isinstance(want, list) else [want]) == list(value), (qid, want, value)
    done.add(qid)


def cell(x):
    x = x.strip()
    return None if x.lower() == "null" else int(x) if re.fullmatch(r"-?\d+", x) else x


def printed(qid):
    """The tables of a question, as lists of rows."""
    out, rows = [], []
    for line in BANK[qid]["text"].split("\n") + [""]:
        if line.startswith("|"):
            rows.append([c.strip() for c in line.strip("|").split("|")])
        elif rows:
            out.append([[cell(c) for c in r] for r in rows[2:]])
            rows = []
    return out


def query(qid):
    return re.search(r"```sql\n(.*?)```", BANK[qid]["text"], re.S)[1]


def ask(sql, **tables):
    """SQLite's rows; a table is given as name="a b c", rows."""
    db = sqlite3.connect(":memory:")
    for name, (cols, rows) in tables.items():
        db.execute(f"CREATE TABLE {name} ({', '.join(cols.split())})")
        db.executemany(f"INSERT INTO {name} VALUES ({', '.join('?' * len(cols.split()))})", rows)
    return db.execute(sql).fetchall()


def col(*xs):
    return "x", [(x,) for x in xs]


N = None
# ------------------------------------------------------------------ past questions
t1 = [(r, N if m is N else m + 5) for r, m in printed("it-2004-it-76")[0]]
avg = ask("SELECT avg(marks) FROM t1", t1=("r marks", t1))[0][0]
key("it-2004-it-76", [o["l"] for o in BANK["it-2004-it-76"]["options"] if o["t"] == f"{avg:g}"])

s, p = printed("cse-2015-1-cs-27")
key("cse-2015-1-cs-27", len(ask(query("cse-2015-1-cs-27"), Student=("Roll_No Student_Name", s), Performance=("Roll_No Course Marks", p))))
s, p = printed("cse-2019-cs-51")
key("cse-2019-cs-51", len(ask(query("cse-2019-cs-51"), Student=("Roll_no Student_name", s), Performance=("Roll_no Subject_code Marks", p))))
emp = printed("cse-2017-1-cs-23")[0]
key("cse-2017-1-cs-23", ask("SELECT avg(n) FROM (SELECT count(EmpId) AS n FROM emp GROUP BY DeptName)", emp=("EmpId EmpName DeptName", emp))[0][0])

# Four statements about departments, against all small tables of three people in two departments.
people = list(itertools.product(("M", "F"), (1, 3), ("d", "e")))
mean = lambda v: sum(v) / len(v) if v else None
true = {q: set("ABCD") for q in ("cse-2004-cs-53", "cse-2021-2-cs-31")}
for staff in itertools.combinations_with_replacement(people, 4):
    rows = [(str(i), g, pay, d) for i, (g, pay, d) in enumerate(staff)]
    got = {r[0] for r in ask(query("cse-2004-cs-53"), Employee=("name sex salary deptName", rows))}
    every, men = mean([r[2] for r in rows]), mean([r[2] for r in rows if r[1] == "M"])
    here = lambda d, sex=None: mean([r[2] for r in rows if r[3] == d and (sex is None or r[1] == sex)])
    test = {"A": lambda d: here(d) > every, "B": lambda d: here(d, "M") > men, "C": lambda d: here(d, "M") > here(d), "D": lambda d: here(d, "M") > every}
    for o, f in test.items():
        ds = {r[3] for r in rows}
        if got != {d for d in ds if (o == "A" or here(d, "M") is not None) and f(d)}:
            true["cse-2004-cs-53"].discard(o)
    rows = [(str(i), "", "female" if g == "F" else "male", pay, d) for i, (g, pay, d) in enumerate(staff)]
    got = dict(ask(query("cse-2021-2-cs-31").replace('"', "'"), emp=("empId name gender salary deptId", rows)))
    women = [r for r in rows if r[2] == "female"]
    limit = {"A": lambda r: mean([x[3] for x in rows if x[4] == r[4]]), "B": lambda r: every, "C": lambda r: mean([x[3] for x in women if x[4] == r[4]]), "D": lambda r: mean([x[3] for x in women])}
    for o, f in limit.items():
        n = {}
        for r in women:
            if r[3] > f(r):
                n[r[4]] = n.get(r[4], 0) + 1
        if got != n:
            true["cse-2021-2-cs-31"].discard(o)
for q, left in true.items():
    key(q, sorted(left))

# The three written answers run, and give what the words ask for.
run = lambda q: BANK[q]["answer"].rstrip(";").replace("Dept-no", "Dept_no")
assert sorted(ask(run("cse-1994-b-36-b"), STUDENTS=("rollno sname age year", [(1, "a", 19, 1), (2, "b", 18, 1), (3, "c", 21, 2)]))) == [(18, 1), (21, 2)]
assert sorted(ask(run("cse-1999-b-70-b"), EMP=("Employee_no Dept_no Employee_name Salary", [(1, "x", "a", 200000), (2, "x", "b", 100000), (3, "y", "c", 150000), (4, "y", "d", 160000), (5, "z", "e", 5)]))) == [("x", 1), ("y", 2)]
people = [(i, f"n{i}", "BTech" if i < 6 else "MTech") for i in range(9)]
offers = [("c", i, 10) for i in range(6)] + [(c, i, 20) for i in range(6, 9) for c in "cde"]
assert ask(run("cse-2002-b-63-b"), STUDENT=("srollno sname sdegree", people), OFFER=("cname srollno osalary", offers)) == [("BTech", 10)]
done |= {"cse-1994-b-36-b", "cse-1999-b-70-b", "cse-2002-b-63-b"}

# The official key of 2012 says C (Q and R). P and S are what a database does: both statements run (SQLite 3.39 and later).
assert ask("SELECT count(*) FROM t HAVING count(*) > 1", t=col(1, 2)) == [(2,)]
assert sorted(ask("SELECT count(*) FROM t GROUP BY x", t=col(1, 1, 2))) == [(1,), (2,)]
key("cse-2012-cs-15", ["C"])

# ------------------------------------------------------------------ 01 aggregates
key("01-q01", 62 * 10 - 60 * 9)
key("01-q02", ask("SELECT count(*) + count(x) + avg(x) FROM t", t=col(4, N, 6, N, 5))[0][0])
same = set("ABCD")
for xs in itertools.product((N, 0, 1, 5), repeat=3):
    if N in xs and any(x is not N for x in xs):
        r = ask("SELECT avg(x), 1.0*sum(x)/count(*), 1.0*sum(x)/count(x), avg(coalesce(x, 0)), 1.0*sum(coalesce(x, 0))/count(x) FROM t", t=col(*xs))[0]
        same -= {o for o, v in zip("ABCD", r[1:]) if abs(v - r[0]) > 1e-9}
key("01-q03", sorted(same))
key("01-q04", ask("SELECT count(x) - count(DISTINCT x) FROM t", t=col(3, 3, N, 7, 7, 7))[0][0])
assert ask("SELECT count(x), sum(x), max(x) FROM t", t=col()) == [(0, N, N)]
key("01-q05", ["C"])
assert ask("SELECT count(*) - count(x), avg(x) FROM t", t=col(*[N] * 4, *[500] * 6)) == [(4, 500)]
key("01-q06", ["B"])

# ------------------------------------------------------------------ 02 group by
key("02-q01", ["C"])  # the build shows PostgreSQL refusing such a query (sql-refused in the lesson)
kv = [("a", 5), ("b", 2), ("a", 1), ("c", 7), ("b", 4), ("d", 6), ("d", 1)]
key("02-q02", [r[1] for r in ask("SELECT k, sum(v) FROM t WHERE v > 1 GROUP BY k", t=("k v", kv))].count(6))
staff, sale = ("id name", [(1, "Ana"), (2, "Bo"), (3, "Ana"), (4, "Cy")]), ("id amt", [(1, 10), (3, 20), (3, 30), (2, 5)])
key("02-q03", len(ask("SELECT e.name, sum(s.amt) FROM emp e, sale s WHERE e.id = s.id GROUP BY e.name", emp=staff, sale=sale)))
key("02-q04", len(ask("SELECT e.name, sum(s.amt) FROM emp e, sale s WHERE s.amt > 15 GROUP BY e.name", emp=staff, sale=sale)))
# 3 and 5 values in 12 rows: a set of pairs that uses every row and column of a 3 by 5 board, of size at most 12.
board = list(itertools.product(range(3), range(5)))
can = {n for n in range(1, 13) if any(len({a for a, _ in c}) == 3 and len({b for _, b in c}) == 5 for c in itertools.combinations(board, n))}
key("02-q05", [o for o, n in zip("ABCD", (3, 5, 12, 15)) if n in can])
key("02-q06", len(ask("SELECT a, b, count(*) FROM t GROUP BY a, b", t=("a b", [(1, "x"), (1, "y"), (2, "x"), (1, "x"), (2, N), (2, N)]))))
assert (N, 2, 0) in ask("SELECT x, count(*), count(x) FROM t GROUP BY x", t=col(5, N, 5, N, 8))
key("02-q07", ["B"])

# ------------------------------------------------------------------ 03 having
kv = "k v", [("a", 5), ("a", 7), ("b", 20), ("c", 3), ("c", 4), ("c", 5), ("d", 6), ("d", 4)]
key("03-q01", len(ask("SELECT k, sum(v) FROM t GROUP BY k HAVING sum(v) > 10 AND count(*) > 1", t=kv)))
fits = set("ABC")  # max(day) >= 3 compares a date with 3, so D is not looked at
for v in itertools.product((1, 2, 3, 4), repeat=4):
    r = ask("SELECT count(*) >= 3, count(x) >= 3, count(DISTINCT x) >= 3 FROM t", t=col(*v))[0]
    fits -= {o for o, x in zip("ABC", r) if bool(x) != (len(set(v)) >= 3)}
key("03-q02", sorted(fits))
kv = "k v", [("a", 10), ("a", 2), ("b", 6), ("b", 6), ("c", 9), ("c", 1), ("c", 1), ("d", 4)]
key("03-q03", len(ask("SELECT k, avg(v) FROM t WHERE v > 1 GROUP BY k HAVING avg(v) > 5", t=kv)))
fits = set("ABCD")
sql = "SELECT city FROM shop WHERE kind = 'food' GROUP BY city HAVING avg(price) < (SELECT avg(price) FROM shop)"
for shops in itertools.combinations_with_replacement(list(itertools.product(("food", "toys"), ("P", "Q"), (1, 2, 5))), 4):
    got = {r[0] for r in ask(sql, shop=("kind city price", shops))}
    every, food = mean([s[2] for s in shops]), mean([s[2] for s in shops if s[0] == "food"])
    here = lambda c, k=None: mean([s[2] for s in shops if s[1] == c and k in (None, s[0])])
    test = {"A": lambda c: here(c, "food") < food, "B": lambda c: here(c, "food") < every, "C": lambda c: here(c) < every, "D": lambda c: here(c, "food") < here(c)}
    fits -= {o for o, f in test.items() if got != {c for c in {s[1] for s in shops} if (o == "C" or here(c, "food") is not None) and f(c)}}
key("03-q04", sorted(fits))
fits = set("ABC")  # D, k = v, is no legal HAVING: v is neither in the key nor inside an aggregate
for rows in itertools.combinations_with_replacement(list(itertools.product((N, 2, 5, 7), (1, 7))), 3):
    for o, c in zip("ABC", ("k > 5", "k IS NOT NULL", "k < 3 OR k = 7")):
        if sorted(ask(f"SELECT k, sum(v) FROM t WHERE {c} GROUP BY k", t=("k v", rows)), key=str) != sorted(ask(f"SELECT k, sum(v) FROM t GROUP BY k HAVING {c}", t=("k v", rows)), key=str):
            fits.discard(o)
key("03-q05", sorted(fits))
key("03-q06", ["A", "C"])  # tests/sql-groups.test.js asks PostgreSQL

# Lesson 4: counting with a condition
five = col(3, 8, 5, 8, 1)
key("04-q01", ask("SELECT count(CASE WHEN x > 4 THEN 1 ELSE 0 END) + sum(CASE WHEN x > 4 THEN 1 ELSE 0 END) FROM t", t=five)[0][0])
forms = {"A": "count(CASE WHEN grade = 'A' THEN 'yes' END)", "B": "count(grade = 'A')",
         "C": "sum(CASE WHEN grade = 'A' THEN 1 ELSE 0 END)", "D": "count(CASE WHEN grade = 'A' THEN 1 ELSE NULL END)"}
right = set(forms)
for rows in itertools.product(("A", "B", None), repeat=3):
    for k, f in forms.items():
        if ask(f"SELECT {f} FROM t", t=("grade", [(r,) for r in rows]))[0][0] != rows.count("A"):
            right.discard(k)
key("04-q02", sorted(right))
sold = [("Pen", "Jan", 5), ("Pen", "Feb", 7), ("Mug", "Feb", 9), ("Cup", "Mar", 4), ("Pen", "Jan", 2)]
key("04-q03", len({r[0] for r in sold}) * 3 - len({r[:2] for r in sold}))
shares = {"A": 3 // 8 * 100.0, "B": 100 * 3 // 8, "C": 100.0 * 3 / 8, "D": round(3 // 8, 3) * 100}
key("04-q04", [next(k for k, v in shares.items() if v == 37.5)])
key("04-q05", ask("SELECT avg(CASE WHEN x THEN 1.0 ELSE 0 END) FROM t", t=col(*[1] * 6, 0, 0, None, None))[0][0])

# Lesson 5: totals after a join
key("05-q01", ask("SELECT sum(p.amount) FROM item i JOIN paid p ON p.order_id = i.order_id WHERE i.order_id = 1",
                  item=("order_id amount", [(1, 100), (1, 200), (1, 300)]), paid=("order_id amount", [(1, 400), (1, 200)]))[0][0])
once = [(1, 3), (2, 8), (3, 10)]
totals = ("avg(x)", "sum(x)", "max(x)", "count(DISTINCT id)")
before, after = (ask(f"SELECT {', '.join(totals)} FROM t", t=("id x", r))[0] for r in (once, once * 2))
key("05-q02", ["ABCD"[i] for i in range(4) if before[i] == after[i]])
folded = "WITH a AS (SELECT k, count(*) AS n FROM r GROUP BY k), b AS (SELECT k, count(*) AS n FROM s GROUP BY k) SELECT count(*) FROM a JOIN b ON a.k = b.k"
key("05-q03", ask(folded, r=("k", [(k,) for k in (1, 1, 2, 3, 3, 3)]), s=("k", [(k,) for k in (1, 2, 2, 4)]))[0][0])
key("05-q04", ask("SELECT avg(s) FROM (SELECT g, sum(x) AS s FROM t GROUP BY g) AS u", t=("g x", [("a", 4), ("a", 6), ("b", 2), ("c", 9), ("c", 3)]))[0][0])
key("05-q05", ask("SELECT avg(n) FROM (SELECT dept.d, count(emp.id) AS n FROM dept LEFT JOIN emp ON emp.d = dept.d GROUP BY dept.d) AS t",
                  dept=("d", [(1,), (2,), (3,), (4,)]), emp=("id d", list(enumerate((1, 1, 1, 2, 2, 3)))))[0][0])
sizes = {"B": "SELECT max(n) FROM (SELECT count(*) AS n FROM t GROUP BY g) AS u", "C": "SELECT max(n) FROM (SELECT count(*) AS n FROM t) AS u",
         "A": "SELECT max(count(*)) FROM t GROUP BY g", "D": "SELECT count(max(g)) FROM t GROUP BY g"}


def runs(sql):
    try:
        return ask(sql, t=("g", [("a",), ("a",), ("b",)]))[0][0]
    except sqlite3.OperationalError:
        return None


key("05-q06", [k for k, s in sizes.items() if runs(s) == 2])

# Lesson 6: subtotals. SQLite has no ROLLUP, so each grouping set is folded here by hand.
def folded_by(rows, sets):
    """The keys of the answer: one set of kept columns after the other; a dropped column is written as `*`."""
    return [k for keep in sets for k in {tuple(r[i] if i in keep else "*" for i in range(len(r))) for r in rows}]


ROLLUP, CUBE = [(0, 1), (0,), ()], [(0, 1), (0,), (1,), ()]
six = [(1, "p"), (1, "q"), (1, "p"), (2, "p"), (3, "q"), (3, "q")]
key("06-q01", len(folded_by(six, ROLLUP)))
key("06-q02", len(folded_by(six, CUBE)))
ways = {"A": [(0, 1), (0,), ()], "B": [(0, 1), (1,), ()], "C": [(0, 1), (0,), ()], "D": CUBE}
key("06-q03", [k for k, sets in ways.items() if sorted(map(str, folded_by(six, sets))) == sorted(map(str, folded_by(six, ROLLUP)))])
key("06-q04", ask("SELECT sum(s) FROM (SELECT a, sum(x) AS s FROM t GROUP BY a UNION ALL SELECT NULL, sum(x) FROM t) AS r", t=("a x", [(1, 10), (1, 5), (2, 15)]))[0][0])
lines = [(c, 0, n) for c, n in ask("SELECT c, count(c) FROM t GROUP BY c", t=("c", [("p",), (N,), (N,)]))] + [(N, 1, 1)]
tests = {"A": lambda c, g, n: c is N, "B": lambda c, g, n: g == 1, "C": lambda c, g, n: n == 0, "D": lambda c, g, n: g == 0}
key("06-q05", [k for k, f in tests.items() if [r for r in lines if f(*r)] == [(N, 1, 1)]])
key("06-q06", int("".join("0" if i in (1,) else "1" for i in range(2)), 2))

left = sorted(set(MINE) - done)
assert not left, f"not worked out: {left}"
print(f"SQL chapter 5: {len(done)} answers agree")
