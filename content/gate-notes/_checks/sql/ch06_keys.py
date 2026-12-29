"""SQL chapter 6: the answers, worked out a second time.

PostgreSQL proves the figures, the live queries and the problems while the notes are built. This file works out the
answers of the past questions and of our own practice questions on another way: with SQLite where it knows the
statement, else with plain Python and three-valued logic. Tables are read from the printed question where it has them.
"""
import itertools
import json
import pathlib
import re
import sqlite3

ROOT = pathlib.Path.cwd()
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
MINE = {q["id"]: q for q in json.loads((ROOT / "content/gate-notes/sql/06-queries-inside-queries/practice.json").read_text())}
done = set()


def key(qid, value):
    """The bank's (or our) answer must be `value`."""
    if qid in BANK:
        want = BANK[qid].get("answer", BANK[qid].get("key"))
    else:
        want = MINE[qid]["answer"]
    a = re.split(r"\s+to\s+|[,;]\s*", want) if isinstance(want, str) else want if isinstance(want, list) else [want]
    b = value if isinstance(value, list) else [value]
    if isinstance(b[0], str):
        assert sorted(map(str, a)) == sorted(b), (qid, want, value)
    else:
        assert all(abs(float(x) - float(b[0])) < 1e-9 for x in a), (qid, want, value)
    done.add(qid)


def own(n):
    return f"nx-sql-06-{n}"


def cell(x):
    x = x.strip().strip("'")
    return None if x == "NULL" else int(x) if re.fullmatch(r"-?\d+", x) else x


def printed(qid):
    """The markdown tables of a question, in order: (columns, rows)."""
    out, block = [], []
    for line in BANK[qid].get("text", BANK[qid].get("question", "")).splitlines() + [""]:
        if line.strip().startswith("|"):
            block.append([c for c in line.strip().strip("|").split("|")])
        elif block:
            out.append(([c.strip().lower() for c in block[0]], [[cell(c) for c in r] for r in block[2:]]))
            block = []
    return out


def db(**tables):
    con = sqlite3.connect(":memory:")
    for name, (cols, rows) in tables.items():
        con.execute(f"CREATE TABLE {name} ({', '.join(cols)})")
        con.executemany(f"INSERT INTO {name} VALUES ({', '.join('?' * len(cols))})", rows)
    return lambda sql: con.execute(sql).fetchall()


def one(col, *vals):
    return [col], [[v] for v in vals]


# Three-valued logic: True, False, None for unknown.
OPS = {">": lambda x, y: x > y, ">=": lambda x, y: x >= y, "<": lambda x, y: x < y, "=": lambda x, y: x == y, "<>": lambda x, y: x != y}


def cmp(x, op, y):
    return None if x is None or y is None else OPS[op](x, y)


def any_(x, op, ys):
    t = [cmp(x, op, y) for y in ys]
    return True if True in t else None if None in t else False


def all_(x, op, ys):
    t = [cmp(x, op, y) for y in ys]
    return False if False in t else None if None in t else True


def not_(t):
    return None if t is None else not t


# ------------------------------------------------------------ lesson 1
t = printed("cse-2020-cs-13")
q = db(catalogue=t[0], suppliers=t[1])
key("cse-2020-cs-13", {4: "A", 5: "B", 0: "C", 2: "D"}[len(q("SELECT s.sno, s.sname FROM suppliers s, catalogue c WHERE s.sno = c.sno AND cost > (SELECT avg(cost) FROM catalogue WHERE pno = 'P4' GROUP BY pno)"))])

q = db(exam=(["roll", "marks"], [[i, m] for i, m in enumerate([40, 50, 60, 70, None])]))
key(own("01-q01"), len(q("SELECT roll FROM exam WHERE marks >= (SELECT avg(marks) FROM exam)")))
q = db(emp=(["name", "salary", "dept_id"], [["a", 10, "Y"], ["b", 0, "Y"]]))
assert q("SELECT name FROM emp WHERE salary > (SELECT salary FROM emp WHERE dept_id = 'X')") == []
key(own("01-q02"), "C")
key(own("01-q03"), ["A", "B", "D"])  # an aggregate without GROUP BY, a whole key, LIMIT 1
q = db(sale=(["shop", "amount"], [["P", 10], ["P", 30], ["Q", 50], ["R", 20], ["R", 20], ["R", 20]]))
key(own("01-q04"), q("SELECT max(s) - min(s) FROM (SELECT sum(amount) AS s FROM sale GROUP BY shop)")[0][0])
q = db(dept=one("d", *range(6)), emp=(["e", "d", "salary"], [[e, e % 4, e] for e in range(40)]))
key(own("01-q05"), {4: "A", 6: "B", 40: "C", 240: "D"}[len(q("SELECT d, (SELECT max(salary) FROM emp WHERE emp.d = dept.d) FROM dept"))])

# ------------------------------------------------------------ lesson 2
t = printed("cse-2025-1-cs-45")
q = db(player=t[0], coach=t[1], team=t[2], members=t[3])
key("cse-2025-1-cs-45", q("SELECT min(p.age) FROM player p WHERE p.pid IN (SELECT m.pid FROM team t, coach c, members m WHERE c.cname = 'Mark' AND t.cid = c.cid AND m.tid = t.tid)")[0][0])

# The latest hires of the departments at 1700: the pairs find exactly them, on every small table.
for rows in itertools.product(itertools.product((1, 2), (5, 6)), repeat=3):
    e = [[i, d, h] for i, (d, h) in enumerate(rows)]
    q = db(e=(["id", "dept", "hired"], e), d=(["dept", "loc"], [[1, 1700], [2, 1700]]))
    got = {r[0] for r in q("SELECT id FROM e WHERE (dept, hired) IN (SELECT dept, max(hired) FROM e JOIN d USING (dept) WHERE loc = 1700 GROUP BY dept)")}
    assert got == {i for i, d, h in e if h == max(y for _, x, y in e if x == d)}
key("cse-2014-1-cs-54", "B")

text = BANK["it-2008-it-74"].get("text", BANK["it-2008-it-74"].get("question", ""))
assert re.search(r"SELECT sch-name, COUNT", text) and re.search(r"GROUP BY school-id;", text)  # printed, and not grouped
key("it-2008-it-74", "D")

for caps in itertools.product((100, 200, 300), repeat=3):
    top = [c == max(caps) for c in caps]
    options = {"A": [all_(c, ">=", caps) for c in caps], "B": [any_(c, ">=", caps) for c in caps], "C": [all_(c, ">", [max(caps)]) for c in caps], "D": [any_(c, ">", [max(caps)]) for c in caps]}
    assert options["A"] == top and not any(options["C"]) and not any(options["D"])
assert [any_(c, ">=", (100, 200)) for c in (100, 200)] == [True, True]
key("cse-2015-3-cs-3", "A")

cols, rows = printed("cse-2017-2-cs-46")[0]
goals = lambda country: [r[2] for r in rows if r[1] == country]
key("cse-2017-2-cs-46", sum(all_(r[2], ">", goals("Spain")) is True and any_(r[2], ">", goals("Germany")) is True for r in rows))

A, B, _ = printed("cse-2012-cs-51")
n = sum(all_(r[2], ">", [b[2] for b in B[1] if b[1] == "Arun"]) is True for r in A[1])
key("cse-2012-cs-51", {4: "A", 3: "B", 0: "C", 1: "D"}[n])

# 2009: the query is "no blue part". No option says so; every other option also fails a supplier of red parts alone, or of nothing.
q = db(s=one("sid", 1, 2, 3, 4), p=(["pid", "color"], [[1, "blue"], [2, "red"]]), c=(["sid", "pid"], [[1, 1], [2, 2], [3, 1], [3, 2]]))
got = [r[0] for r in q("SELECT sid FROM s WHERE sid NOT IN (SELECT sid FROM c WHERE pid NOT IN (SELECT pid FROM p WHERE color <> 'blue'))")]
assert got == [2, 4]  # only red, and nothing at all
means = {"A": {2, 3}, "B": {1, 4}, "C": {1}, "D": {2, 3, 4}}
assert all(set(got) != m for m in means.values())
key("cse-2009-cs-55", "A")

always = {"A", "B", "C"}
for r in itertools.chain.from_iterable(itertools.product((1, 2), repeat=k) for k in (1, 2, 3)):
    for s in itertools.chain.from_iterable(itertools.product((1, 2), repeat=k) for k in (1, 2, 3)):
        q = db(r=one("a", *r), s=one("a", *s))
        want = sorted(q("SELECT * FROM r WHERE a IN (SELECT a FROM s)"))
        for o, sql in {"A": "SELECT r.* FROM r, s WHERE r.a = s.a", "B": "SELECT DISTINCT r.* FROM r, s WHERE r.a = s.a", "C": "SELECT r.* FROM r, (SELECT DISTINCT a FROM s) s1 WHERE r.a = s1.a"}.items():
            if sorted(q(sql)) != want:
                always.discard(o)
key("cse-2014-2-cs-54", sorted(always))

same24, same12, fewer3 = True, True, False
pairs = list(itertools.product("xy", (1, 2)))
for k in range(5):
    for en in itertools.combinations(pairs, k):
        for paid in ([], ["x"], ["y"], ["x", "y"]):
            q = db(enrolled=(["student", "course"], en), paid=(["student", "amount"], [[p, 1] for p in paid]))
            r = [sorted(q(x)) for x in ("SELECT student FROM enrolled WHERE student IN (SELECT student FROM paid)", "SELECT student FROM paid WHERE student IN (SELECT student FROM enrolled)", "SELECT e.student FROM enrolled e, paid p WHERE e.student = p.student", "SELECT student FROM paid WHERE EXISTS (SELECT * FROM enrolled WHERE enrolled.student = paid.student)")]
            same24 &= r[1] == r[3]
            same12 &= r[0] == r[1]
            fewer3 |= len(r[2]) < len(r[1])
assert same24 and not same12 and not fewer3
key("cse-2006-cs-68", "B")

t = printed("it-2005-cs-68")
q = db(student=t[0], hobby=t[1])
row = q("SELECT hostel FROM student NATURAL JOIN hobby WHERE marks >= 75 AND roll BETWEEN 2000 AND 3000")
key("it-2005-cs-68", {6: "A", 4: "B", 2: "C", 0: "D"}[len(row) - len(set(row))])

q = db(R=one("a", 1, 2, 2, 3, None), S=one("a", 2, 3, 3, 5, None))
key(own("02-q01"), len(q("SELECT * FROM R WHERE a IN (SELECT a FROM S)")))
q = db(emp=(["dept", "sal"], [["A", 50], ["A", 50], ["A", 40], ["B", 40], ["B", 30], [None, 90]]))
key(own("02-q02"), len(q("SELECT * FROM emp WHERE (dept, sal) IN (SELECT dept, max(sal) FROM emp GROUP BY dept)")))
lim = (15, 30, 40)
key(own("02-q03"), sum(any_(x, ">", lim) is True and not_(all_(x, ">", lim)) is True for x in (10, 20, 30, 40, 50)))
same = {"A", "B", "C", "D"}
for x in (1, 2, None):
    for k in range(4):
        for s in itertools.product((1, 2, None), repeat=k):
            isin = any_(x, "=", s)
            for o, v in {"A": any_(x, "=", s), "B": any_(x, "<>", s), "C": not_(all_(x, "<>", s)), "D": all_(x, "=", s)}.items():
                if v is not isin:
                    same.discard(o)
key(own("02-q04"), sorted(same))
E = ()
key(own("02-q05"), [o for o, v in {"A": all_(5, ">", E), "B": any_(5, ">", E), "C": all_(5, "<>", E), "D": cmp(5, ">", None)}.items() if v is True])
q = db(A=one("x", 1, 2, 3, 4), B=one("y", 2, None))
key(own("02-q06"), len(q("SELECT x FROM A WHERE x IN (SELECT y FROM B)")) + len(q("SELECT x FROM A WHERE x NOT IN (SELECT y FROM B)")))
q = db(writer=one("wid", *range(5)), book=(["bid", "lang"], [[1, "Hindi"], [2, "Tamil"], [3, "Hindi"]]), wrote=(["wid", "bid"], [[0, 1], [0, 3], [1, 1], [1, 2], [2, 2], [3, 3]]))
got = {r[0] for r in q("SELECT wid FROM writer WHERE wid NOT IN (SELECT wid FROM wrote WHERE bid NOT IN (SELECT bid FROM book WHERE lang = 'Hindi'))")}
says = {"A": {0, 1, 3}, "B": {0, 3, 4}, "C": {0, 3}, "D": {2, 4}}
key(own("02-q07"), [o for o, m in says.items() if m == got])
q = db(R=one("a", 1, 1, 2, 3), S=one("a", 1, 1, 1, 2, 2, 4))
key(own("02-q08"), len(q("SELECT R.a FROM R JOIN S ON R.a = S.a")) - len(q("SELECT a FROM R WHERE a IN (SELECT a FROM S)")))

# ------------------------------------------------------------ lesson 3
for prices in itertools.permutations(range(1, 8)):
    if prices[0] > 3:
        continue
    q = db(book=(["title", "price"], [[i, p] for i, p in enumerate(prices)]))
    assert {prices[r[0]] for r in q("SELECT title FROM book AS b WHERE (SELECT count(*) FROM book AS t WHERE t.price > b.price) < 5")} == {3, 4, 5, 6, 7}
key("cse-2005-cs-77", "D")

equal, right1, right2 = set(), True, True
for n in range(4):
    for bal in itertools.product((1, 2, 3), repeat=n):
        q = db(account=(["customer", "balance"], [[i, b] for i, b in enumerate(bal)]))
        q1 = sorted(q("SELECT a.customer, count(b.customer) FROM account a, account b WHERE a.balance <= b.balance GROUP BY a.customer"))
        q2 = sorted(q("SELECT a.customer, 1 + count(b.customer) FROM account a, account b WHERE a.balance < b.balance GROUP BY a.customer"))
        rank = [(i, 1 + sum(x > b for x in bal)) for i, b in enumerate(bal)]
        equal.add(q1 == q2)
        right1 &= q1 == rank
        right2 &= q2 == rank
true = {k for k, v in {1: equal == {True, False}, 2: right1 and right2, 3: right1 and not right2, 4: not right1 and not right2}.items() if v}
key("cse-2006-cs-67", {(1, 3): "B", (1, 4): "C"}[tuple(sorted(true))])

t = printed("cse-2010-cs-19")
q = db(passenger=t[0], reservation=t[1])
key("cse-2010-cs-19", {(0, 1): "A", (1, 2): "B", (1, 3): "C", (1, 5): "D"}[tuple(sorted(r[0] for r in q("SELECT pid FROM reservation WHERE class = 'AC' AND EXISTS (SELECT * FROM passenger WHERE age > 65 AND passenger.pid = reservation.pid)")))])

options = dict(re.findall(r"^([A-D])\)\s*(SELECT.*);?$", "\n".join(f"{o.get('label', o.get('l'))}) {o.get('text', o.get('t'))}" for o in BANK["cse-2025-2-cs-44"]["options"]), re.M))
assert len(options) == 4, options
good = []
for o, sql in options.items():
    ok = True
    for k in range(4):
        for en in itertools.combinations([(1, 1470), (1, 9), (2, 1470), (3, 9)], k):
            q = db(Students=(["rollno", "name", "age", "cgpa"], [[1, "x", 1, 1], [2, "y", 1, 1], [3, "z", 1, 1]]), Courses=one("courseno", 1470, 9), Enrolled=(["rollno", "courseno", "grade"], [[*e, "A"] for e in en]))
            try:
                ok &= sorted(r[0] for r in q(sql.strip("`").rstrip(";"))) == sorted({1: "x", 2: "y", 3: "z"}[r] for r, c in en if c == 1470)
            except sqlite3.OperationalError:
                ok = False
    if ok:
        good.append(o)
key("cse-2025-2-cs-44", good)

means = {"A": lambda r: "GOOD" in r, "B": lambda r: r.count("GOOD") <= 1, "C": lambda r: "GOOD" not in r, "D": lambda r: set(r) == {"GOOD"}}
fits = set(means)
for k in (1, 2, 3):
    for r in itertools.product(("GOOD", "BAD"), repeat=k):
        q = db(employee=one("empId", 1), customer=(["custId", "salesRepId", "rating"], [[i, 1, x] for i, x in enumerate(r)]))
        hit = bool(q("SELECT empId FROM employee e WHERE NOT EXISTS (SELECT custId FROM customer c WHERE c.salesRepId = e.empId AND c.rating <> 'GOOD')"))
        fits = {o for o in fits if means[o](r) == hit}
key("cse-2014-3-cs-54", sorted(fits))

q1ok = q2ok = True
for d5 in itertools.product((1, 2, 3), repeat=2):
    for mine in (1, 2, 3, 4):
        q = db(employee=(["empId", "department", "salary"], [[1, "5", d5[0]], [2, "5", d5[1]], [3, "4", mine]]))
        want = {i for i, s in ((1, d5[0]), (2, d5[1]), (3, mine)) if s > max(d5)}
        q1ok &= {r[0] for r in q("SELECT e.empId FROM employee e WHERE NOT EXISTS (SELECT * FROM employee s WHERE s.department = '5' AND s.salary >= e.salary)")} == want
        q2ok &= {i for i, s in ((1, d5[0]), (2, d5[1]), (3, mine)) if any_(s, ">", d5)} == want
key("cse-2007-cs-61", {(True, False): "A", (False, True): "B", (True, True): "C", (False, False): "D"}[(q1ok, q2ok)])


def repeated(rows):
    return len(set(rows)) < len(rows)


means = {"A": lambda n: n == 0, "B": lambda n: n == 1, "C": lambda n: n >= 1, "D": lambda n: n >= 2}
fits = set(means)
for n in range(5):
    q = db(supply=(["supplierid", "itemcode"], [["s", i] for i in range(n)] + [["s", 99]]), inventory=(["itemcode", "warehouse"], [[i, "Nagpur"] for i in range(5)] + [[99, "Pune"]]))
    hit = repeated(q("SELECT p.supplierid FROM inventory, supply AS p WHERE p.supplierid = 's' AND p.itemcode = inventory.itemcode AND inventory.warehouse = 'Nagpur'"))
    fits = {o for o in fits if means[o](n) == hit}
key("it-2005-cs-69", sorted(fits))

q = db(t=one("x", 20, 20, 15, 15, 10))
key(own("03-q01"), len(q("SELECT a.x FROM t a WHERE (SELECT count(*) FROM t b WHERE b.x > a.x) < 3")))
q = db(emp=(["name", "dept", "sal"], [["a", 1, 1], ["b", 1, 3], ["c", 2, 10], ["d", 2, 20]]))
got = {r[0] for r in q("SELECT name FROM emp e WHERE sal > (SELECT avg(sal) FROM emp WHERE dept = dept)")}
key(own("03-q02"), [o for o, m in {"A": {"b", "d"}, "B": {"c", "d"}, "C": set()}.items() if m == got])
q = db(student=one("roll", 1, 2, 3), enrolled=(["roll", "course", "marks"], [[1, "x", 50], [2, "x", None]]))
conds = {"A": "EXISTS (SELECT * FROM enrolled e WHERE e.roll = s.roll)", "B": "EXISTS (SELECT NULL FROM enrolled e WHERE e.roll = s.roll)", "C": "(SELECT count(e.marks) FROM enrolled e WHERE e.roll = s.roll) > 0", "D": "(SELECT count(*) FROM enrolled e WHERE e.roll = s.roll) > 0"}
key(own("03-q03"), [o for o, c in conds.items() if q(f"SELECT roll FROM student s WHERE {c} ORDER BY 1") == [(1,), (2,)]])
q = db(R=one("a", 1, 2, 3, 4, 5), S=one("a", 2, 4, 4))
key(own("03-q04"), len(q("SELECT a FROM R WHERE EXISTS (SELECT max(S.a) FROM S WHERE S.a = R.a)")))
q = db(customer=one("cid", 1, 2, 3, 4), bill=(["cid", "status"], [[1, "paid"], [1, "open"], [2, "paid"], [2, "paid"], [3, "open"]]))
got = {r[0] for r in q("SELECT cid FROM customer c WHERE NOT EXISTS (SELECT * FROM bill b WHERE b.cid = c.cid AND b.status <> 'paid')")}
key(own("03-q05"), [o for o, m in {"A": {1, 2}, "B": {2}, "C": {2, 4}, "D": {3, 4}}.items() if m == got])
fits = {"A", "B", "C", "D"}
for d5 in itertools.product((1, 2, 3), repeat=2):
    for x in (1, 2, 3, 4):
        for o, v in {"A": not any(y >= x for y in d5), "B": all_(x, ">", d5), "C": x > max(d5), "D": any_(x, ">", d5)}.items():
            if v != all(x > y for y in d5):
                fits.discard(o)
key(own("03-q06"), sorted(fits))
q = db(supply=(["s", "item"], [r.split() for r in "S1 a,S1 b,S2 a,S3 b,S3 c,S3 d,S4 c,S4 d".split(",")]), cheap=one("item", "a", "b", "c"))
key(own("03-q07"), sum(repeated(q(f"SELECT p.s FROM supply p JOIN cheap c ON c.item = p.item WHERE p.s = '{s}'")) for s in ("S1", "S2", "S3", "S4")))

# ------------------------------------------------------------ lesson 4
t = printed("cse-2022-cs-46")
q = db(Student=t[0], Dept=t[1], Course=t[2], Register=t[3])
key("cse-2022-cs-46", len(q("SELECT * FROM Student AS S WHERE NOT EXISTS (SELECT cNo FROM Course WHERE dNo = 'D01' EXCEPT SELECT cNo FROM Register WHERE sNo = S.sNo)")))

need, has = {"a", "b"}, {1: "ab", 2: "abc", 3: "b", 4: "c", 5: "bad", 6: ""}
key(own("04-q01"), sum(need <= set(h) for h in has.values()))
key(own("04-q06"), sum(set(h) <= need for h in has.values()))
red, blue = {1, 2}, {3}
sailors = {i: set(c) for i, c in enumerate(itertools.chain.from_iterable(itertools.combinations((1, 2, 3), k) for k in range(4)))}
q = db(sailor=one("sid", *sailors), boat=(["bid", "colour"], [[1, "red"], [2, "red"], [3, "blue"]]), reserves=(["sid", "bid"], [[i, b] for i, c in sailors.items() for b in c]))
for name, inner, says in (("04-q02", "NOT EXISTS", {"A": lambda h: red <= h, "B": lambda h: bool(red & h), "C": lambda h: h <= red, "D": lambda h: not red & h}),
                          ("04-q03", "EXISTS", {"A": lambda h: red <= h, "B": lambda h: bool(red & h), "C": lambda h: not red <= h, "D": lambda h: not red & h})):
    got = {r[0] for r in q(f"SELECT s.sid FROM sailor s WHERE NOT EXISTS (SELECT * FROM boat b WHERE b.colour = 'red' AND {inner} (SELECT * FROM reserves r WHERE r.sid = s.sid AND r.bid = b.bid))")}
    key(own(name), [o for o, f in says.items() if {i for i, h in sailors.items() if f(h)} == got])
q = db(need=one("y", "p", "q"), visit=(["x", "y", "day"], [v.split() for v in "1 p 1,1 p 2,2 p 1,2 q 1,3 p 1,3 q 1,3 q 2,4 r 1,4 r 2".split(",")]))
key(own("04-q04"), len(q("SELECT x FROM visit WHERE y IN (SELECT y FROM need) GROUP BY x HAVING count(*) = (SELECT count(*) FROM need)")))
fits = set("ABCD")
for n in (["a"], ["a", "b"]):
    for h in itertools.chain.from_iterable(itertools.combinations_with_replacement("abc", k) for k in range(4)):
        hits = [y for y in h if y in n]
        for o, v in {"A": all(y in h for y in n), "B": len(set(hits)) == len(n), "C": len(hits) == len(n), "D": not set(h) - set(n)}.items():
            if v != (set(n) <= set(h)):
                fits.discard(o)
key(own("04-q05"), sorted(fits))

# ------------------------------------------------------------ lesson 5
t = printed("it-2006-cs-84")
D, R_, C = t
sub = "SELECT R.did FROM C, R WHERE R.cid = C.cid AND C.color = '%s'"
q = db(D=D, R=R_, C=C)
got = [r[0] for r in q(f"SELECT D.dname FROM D WHERE D.did IN ({sub % 'red'} INTERSECT {sub % 'green'})")]
key("it-2006-cs-84", {("Karthikeyan", "Boris"): "A", ("Sachin", "Salman"): "B", ("Karthikeyan", "Boris", "Sachin"): "C", ("Schumacher", "Senna"): "D"}[tuple(got)])


def linear(x, keys):
    """Comparisons to find x from the top; the whole list when it is not there."""
    return keys.index(x) + 1 if x in keys else len(keys)


cars, res, drivers = [(r[0], r[2]) for r in C[1]], [(r[0], r[1]) for r in R_[1]], [r[0] for r in D[1]]
for once in (True, False):  # the red list with and without repeats
    n, lists = 0, []
    for colour in ("red", "green"):
        n += len(cars)
        cids = [c for c, k in cars if k == colour]
        n += sum(linear(c, cids) for _, c in res)
        dids = [d for d, c in res if c in cids]
        lists.append(list(dict.fromkeys(dids)) if once else dids)
    n += sum(linear(d, lists[1]) for d in lists[0])
    n += sum(linear(d, drivers) for d in dict.fromkeys(lists[0]) if d in lists[1])
    assert n == (45 if once else 48) and 44 <= n <= 48, n
key("it-2006-cs-85", "B")

A, B, C3 = {1, 2, 3}, {2, 3, 4}, {3, 4, 5}
key(own("05-q01"), len(A | (B & C3)))
want = "SELECT x FROM R INTERSECT SELECT x FROM S"
fits = {"A": "SELECT x FROM R WHERE x IN (SELECT x FROM S)", "B": "SELECT R.x FROM R JOIN S ON R.x = S.x", "C": "SELECT DISTINCT x FROM R WHERE x IN (SELECT x FROM S)", "D": "SELECT x FROM R EXCEPT SELECT * FROM (SELECT x FROM R EXCEPT SELECT x FROM S)"}
lists = [c for k in range(4) for c in itertools.product((1, 2, None), repeat=k)]
for r in lists:
    for s in lists:
        q = db(R=one("x", *r), S=one("x", *s))
        w = sorted(map(str, q(want)))
        fits = {o: f for o, f in fits.items() if sorted(map(str, q(f))) == w}
key(own("05-q02"), sorted(fits))
key(own("05-q03"), sum(linear(x, [5, 8, 12, 20, 31]) for x in (8, 20)))
R5, S5 = [1, 1, 2, 2, 2, 3], [1, 2, 2, 4, 4]
vals = set(R5) | set(S5)
key(own("05-q04"), sum(max(0, R5.count(v) - S5.count(v)) for v in vals))
real = {"A": len(R5) + len(S5) == 11, "B": len(vals) == 4, "C": sum(min(R5.count(v), S5.count(v)) for v in vals) == 2, "D": len(set(R5) & set(S5)) == 2}
key(own("05-q05"), [o for o, v in real.items() if v])
cols = ["nr", "name"]  # the SQL standard: the first query names the columns
key(own("05-q06"), [o for o, n in {"A": "nr", "B": "roll", "C": "teacher_id", "D": "title"}.items() if n in cols])
q = db(t=(["a", "b"], [[1, 2], [2, 1], [1, 1], [2, 3]]))
key(own("05-q07"), len(q("SELECT a, b FROM t UNION SELECT b, a FROM t")))

# ------------------------------------------------------------ lesson 6
t = printed("cse-2016-2-cs-52")[0]
q = db(water_schemes=t)
key("cse-2016-2-cs-52", len(q("WITH total(name, capacity) AS (SELECT district_name, sum(capacity) FROM water_schemes GROUP BY district_name), total_avg(capacity) AS (SELECT avg(capacity) FROM total) SELECT name FROM total, total_avg WHERE total.capacity >= total_avg.capacity")))

# 2000: a query to write. The two steps give the true lowest balance, for every order of payments.
for pays in itertools.product((50, -20, -70), repeat=3):
    q = db(tr=(["acctno", "date", "amount"], [[1, i, a] for i, a in enumerate(pays)] + [[2, 0, 5]]))
    got = q("WITH tp AS (SELECT a.acctno, a.date, b.amount FROM tr a, tr b WHERE a.acctno = b.acctno AND a.date >= b.date), v AS (SELECT acctno, date, sum(amount) AS balance FROM tp GROUP BY acctno, date) SELECT acctno, min(balance) FROM v GROUP BY acctno ORDER BY 1")
    assert got == [(1, min(itertools.accumulate(pays))), (2, 5)]

q = db(sale=(["shop", "amount"], [["P", 10], ["P", 30], ["Q", 20], ["R", 50], ["R", 10], ["S", 5], ["S", 15]]))
key(own("06-q01"), len(q("WITH t AS (SELECT shop, sum(amount) AS s FROM sale GROUP BY shop), m AS (SELECT avg(s) AS a FROM t) SELECT shop FROM t, m WHERE t.s >= m.a")))


def runs(sql):
    try:
        db(t=one("a", 1))(sql)
        return True
    except sqlite3.OperationalError:
        return False


true = [o for o, ok in {"A": runs("WITH x AS (SELECT a FROM t) SELECT * FROM x") and not runs("SELECT * FROM x"), "B": runs("SELECT * FROM x"), "C": runs("WITH x AS (SELECT a FROM t), y AS (SELECT a FROM x) SELECT * FROM y"), "D": not runs("WITH x AS (SELECT a FROM t) SELECT * FROM x a, x b")}.items() if ok]
key(own("06-q02"), true)
key(own("06-q03"), sum(a > 2 for a in (1, 2, 1, 4, 5, 0)))
q = db(v=(["acct", "day", "amount"], [["A", 1, 40], ["A", 2, 40], ["A", 2, -30], ["A", 3, 40], ["A", 3, -30], ["A", 3, 25]]))
key(own("06-q04"), q("WITH b AS (SELECT acct, day, sum(amount) AS bal FROM v GROUP BY acct, day) SELECT min(bal) FROM b GROUP BY acct")[0][0])
key(own("06-q05"), sum(max(1, min(3, n)) for n in (5, 2, 3, 0)))
orders = [(1, "x", 1), (2, "x", 5), (3, "y", 2)]
want = {("x", 2), ("y", 3)}
latest = max(orders, key=lambda o: o[2])
# C cannot run: without LATERAL a subquery in FROM does not see its neighbour.
forms = {"A": {(latest[1], latest[0])}, "B": {(c, max((o for o in orders if o[1] == c), key=lambda o: o[2])[0]) for c in "xyz" if any(o[1] == c for o in orders)}, "C": None, "D": {(o[1], o[0]) for o in orders}}
key(own("06-q06"), [o for o, f in forms.items() if f == want])

# ------------------------------------------------------------ one question in algebra, calculus and SQL
def small(cols, values, most):
    """Every small table with these columns, rows may repeat."""
    rows = list(itertools.product(values, repeat=cols))
    return [list(t) for n in range(most + 1) for t in itertools.combinations_with_replacement(rows, n)]


def fits(options, tables, want, same=sorted):
    """The options that give what is wanted on every one of the tables."""
    return [o for o, f in options.items() if all(f(t) is not None and same(f(t)) == same(want(t)) for t in tables)]


ask = lambda sql: lambda t: db(r=(["a", "b"], t))(sql)
# D is refused by PostgreSQL: b is neither grouped nor inside an aggregate.
forms = {"A": ask("SELECT a FROM r WHERE b = 5"), "B": ask("SELECT DISTINCT a FROM r WHERE b = 5"), "C": ask("SELECT DISTINCT * FROM r WHERE b = 5"), "D": lambda t: None}
key(own("07-q01"), fits(forms, small(2, (1, 5), 3), lambda t: {(a,) for a, b in t if b == 5}))
r, s = [1, 2, 3, 4], [5, 6, 7]
key(own("07-q02"), len(db(r=(["a"], [[x] for x in r]), s=(["b"], [[x] for x in s]))("SELECT r.a FROM r, s")) - len({a for a, _ in itertools.product(r, s)}))
q = db(t=(["a"], [[1], [2], [None]]))
true = (len(q("SELECT a FROM t WHERE a = 1 OR a <> 1")) == 3, not q("SELECT a FROM t EXCEPT SELECT a FROM t"), not q("SELECT a FROM t WHERE a NOT IN (SELECT a FROM t)"))
key(own("07-q03"), {(True, True, False): "A", (False, True, True): "B", (False, True, False): "C", (True, True, True): "D"}[true])
P = 1  # the passenger; b runs over bookings (pid, status), and every status is known
forms = {
    "A": lambda t: any(p == P and x == "CNF" for p, x in t),
    "B": lambda t: not any(p == P and x != "CNF" for p, x in t),
    "C": lambda t: not any(p != P and x == "CNF" for p, x in t),
    "D": lambda t: not any(p == P and x == "CNF" for p, x in t),
}
key(own("07-q04"), fits(forms, small(2, (1, "CNF", "WL"), 2), lambda t: all(p != P or x == "CNF" for p, x in t), same=bool))
q = db(r=(["a", "b"], [(1, 1), (1, 2), (2, 2), (2, 3), (3, 3)]))
key(own("07-q05"), q("SELECT sum(a) FROM r")[0][0] - q("SELECT sum(a) FROM (SELECT DISTINCT a FROM r) x")[0][0])
forms = {"A": "SELECT id, name FROM emp", "B": "SELECT id, dname FROM emp JOIN dept ON dept = d", "C": "SELECT d, dname FROM emp JOIN dept ON dept = d", "D": "SELECT id FROM emp WHERE dept IN (SELECT d FROM dept)"}
twice = set()
for emp in itertools.product(itertools.product("xy", (1, 2, None)), repeat=2):
    q = db(emp=(["id", "name", "dept"], [(i, *e) for i, e in enumerate(emp)]), dept=(["d", "dname"], [(1, "u"), (2, "u")]))
    twice |= {o for o, sql in forms.items() if len(q(sql)) != len(set(q(sql)))}
key(own("07-q06"), sorted(twice))

# ------------------------------------------------------------ nothing forgotten
CHECKED_BY_HAND = {"cse-2001-b-69-b", "cse-2000-b-22-b"}  # queries to write; PostgreSQL runs them in the lessons
missing = set(MINE) - done
assert not missing, f"not worked out again: {sorted(missing)}"
used = set()
for f in (ROOT / "content/gate-notes/sql/06-queries-inside-queries").glob("*.md"):
    used |= set(re.findall(r':::pyq\{id="([^"]+)"', f.read_text()))
assert used - done - CHECKED_BY_HAND == set(), f"past questions not worked out again: {sorted(used - done - CHECKED_BY_HAND)}"
print(f"{len(done)} answers of chapter 6 agree")
