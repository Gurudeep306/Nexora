"""Chapter 5: every trick where it works and where it is said to fail, every folded example, and each past question with its trick.

Calculus is worked out by _lib_rc.py (every variable tries everything), algebra by _lib_ra.py, SQL by a real database (SQLite).
"""
import random
import sqlite3

import _lib_rc as rc
from _figs05 import FIGS
from _lib_ra import ask, of_figure, tables
from _tricks import finish, proves
from dbmslib import key

rnd = random.Random(5)
RS = {"r": "A B", "s": "A B"}


def in_sql(query, db):
    """What a real database answers."""
    con = sqlite3.connect(":memory:")
    for name, (cols, rows) in db.items():
        cols = [c.replace("*", "") for c in (cols.split() if isinstance(cols, str) else cols)]
        con.execute(f"create table {name} ({', '.join(cols)})")
        con.executemany(f"insert into {name} values ({', '.join('?' * len(cols))})", rows)
    return con.execute(query).fetchall()


def run(text, db):
    """Calculus in braces, SQL behind the word select, algebra otherwise."""
    db = {n: (c.split() if isinstance(c, str) else c, rows) for n, (c, rows) in db.items()}
    if text.startswith("{"):
        return rc.answer(text, db=db)
    return set(in_sql(text, db)) if text.lower().startswith("select") else ask(text, db=db)


def differ(a, b, schemas, only=lambda db: True, n=150, **sizes):
    """A database on which the two queries differ, or None."""
    for _ in range(n):
        db = tables(rnd, schemas, **sizes)
        if only(db) and run(a, db) != run(b, db):
            return db
    return None


def shown(name, k=0):
    """The answer of a figure's query."""
    d = FIGS[name]
    return rc.answer(d["ask"][k]["query"], db=of_figure(d["tables"]))


def names(rows):
    return {r[0] for r in rows}


def endless(text, schemas, n=60, some=False):
    """Does the answer grow with the world: on every random database, or with some=True on at least one?"""
    grown = [rc.grows(text, db=tables(rnd, schemas)) for _ in range(n)]
    return any(grown) if some else all(grown)


# ─────────────────────────────────────────────────────────── 1  tuple-calculus
@proves("trick-ranges-first", "cse-2025-1-cs-29")
def the_team_mi():
    """Two options ask a team for pname. Of the two that can be read, only the one with the tie gives the players of MI."""
    schema = {"players": "pid* pname tid", "teams": "tid* tname"}
    q = "{{ p.pname | p ∈ {0} ∧ ∃t ∈ {1} ({2}t.tname = 1) }}"
    options = {"A": ("players", "teams", "p.tid = t.tid ∧ "), "B": ("teams", "players", "p.tid = t.tid ∧ "), "C": ("players", "teams", ""), "D": ("teams", "players", "")}
    good = []
    for o, parts in options.items():
        columns = {"players": {"pid", "pname", "tid"}, "teams": {"tid", "tname"}}
        if not ({"pname"} <= columns[parts[0]] and {"tname"} <= columns[parts[1]]):
            continue
        dbs = [tables(rnd, schema) for _ in range(200)]
        if all(run(q.format(*parts), db) == {(p[1],) for p in db["players"][1] if (p[2], 1) in db["teams"][1]} for db in dbs):
            good.append(o)
    key("cse-2025-1-cs-29", "".join(good))


@proves("trick-and-or", "cse-1999-a-19", "ex-both-tests")
def two_tests_on_one_row():
    """∧ is ∩, ∨ is ∪, ¬ is −. With a second variable ∃ is a join, not an intersection of the two tables."""
    q = "{ t | t ∈ r ∧ (t.A = 1 ∧ t.B = 2) }"
    options = {"A": "σ[A = 1 ∨ B = 2](r)", "B": "σ[A = 1](r) ∪ σ[B = 2](r)", "C": "σ[A = 1](r) ∩ σ[B = 2](r)", "D": "σ[A = 1](r) − σ[B = 2](r)"}
    key("cse-1999-a-19", "".join(o for o, e in options.items() if differ(q, e, {"r": "A B"}, most=5) is None))
    assert differ("{ t | t ∈ r ∧ (t.A = 1 ∨ t.B = 2) }", options["B"], {"r": "A B"}) is None
    assert differ("{ t | t ∈ r ∧ ¬(t.A = 1) }", "r − σ[A = 1](r)", {"r": "A B"}) is None
    tied = "{ t.A | t ∈ r ∧ ∃u ∈ s (u.B = t.B) }"
    assert differ(tied, "π[A](r ∩ s)", RS) and differ(tied, "π[r.A](σ[r.B = s.B](r × s))", RS) is None
    assert shown("tup-x-both") == {(10, 20)} and len(shown("tup-x-both", 1)) == 3


@proves("ex-nobody", "ex-free-two")
def none_and_two():
    """¬∃ is the antijoin; two free variables without a tie are a product, with the tie the join."""
    assert shown("tup-x-none") == {("Omar",)}
    schema = {"p": "pid name", "b": "pid train"}
    assert differ("{ x | x ∈ p ∧ ¬∃y ∈ b (y.pid = x.pid) }", "p ▷ b", schema) is None
    db = of_figure(FIGS["tup-walk"]["tables"]) | {"booking": of_figure(FIGS["tup-lab"]["tables"])["booking"]}
    pairs = {(p[1], b[1]) for p in db["passenger"][1] for b in db["booking"][1]}
    assert len(pairs) == 8 == len(names(db["passenger"][1] and [(p[1],) for p in db["passenger"][1]])) * len({b[1] for b in db["booking"][1]})
    assert len(ask("π[name, train](passenger × π[train](booking))", db=db)) == 8


@proves("trick-checklist", "cse-2013-cs-35")
def four_languages():
    """The four queries of 2013 on random tables against the sentence, and what happens when the tie is missing."""
    schema = {"Students": "rollno* sname", "Courses": "courseno* cname", "Registration": "rollno courseno percent"}
    q = {"I": "select distinct S.sname from Students as S, Registration as R where R.rollno = S.rollno and R.courseno = 1 and R.percent > 2",
         "II": "π[sname](σ[courseno = 1 ∧ percent > 2](Registration ⋈ Students))",
         "III": "{ T.sname | ∃S ∈ Students (∃R ∈ Registration (S.rollno = R.rollno ∧ R.courseno = 1 ∧ R.percent > 2 ∧ T.sname = S.sname)) }",
         "IV": "{ ⟨n⟩ | ∃i, m (⟨i, n⟩ ∈ Students ∧ ⟨i, 1, m⟩ ∈ Registration ∧ m > 2) }"}
    right = set(q)
    for _ in range(200):
        db = tables(rnd, schema)
        want = {(s[1],) for s in db["Students"][1] for r in db["Registration"][1] if r[0] == s[0] and r[1] == 1 and r[2] > 2}
        right -= {k for k, text in q.items() if run(text, db) != want}
    key("cse-2013-cs-35", {("I", "II", "III", "IV"): "A", ("I", "II", "III"): "B", ("I", "II", "IV"): "C", ("II", "III", "IV"): "D"}[tuple(sorted(right, key=list(q).index))])
    assert differ(q["II"], q["I"].replace("R.rollno = S.rollno and", ""), schema)


@proves("trick-distinct")
def copies():
    """Two passengers called Asha: 2 rows in SQL, 1 in calculus. With a key shown there are no copies."""
    db = {"p": ("pid name", [(1, "Asha"), (2, "Asha")])}
    assert len(in_sql("select name from p", db)) == 2 and len(rc.answer("{ x.name | x ∈ p }", db=db)) == 1
    assert len(in_sql("select pid from p", db)) == len(rc.answer("{ x.pid | x ∈ p }", db=db))


@proves("ex-to-calculus", "ex-minus", "ex-self")
def algebra_and_back():
    """The three translations on random tables, and the minus without a table in front of it never ends."""
    assert differ("{ t.A | t ∈ r ∧ t.B = 2 }", "π[A](σ[B = 2](r))", RS) is None
    assert differ("{ t | t ∈ r ∧ ¬(t ∈ s) }", "r − s", RS) is None and endless("{ t | ¬(t ∈ s) }", {"s": "A"})
    emp = {"emp": "id* sal"}
    q = "{ x.id | x ∈ emp ∧ ∃y ∈ emp (y.sal > x.sal) }"
    assert differ(q, "π[emp.id](emp ⋈[emp.sal < b.sal] ρ[b](emp))", emp) is None
    assert differ(q, "select id from emp where sal < (select max(sal) from emp)", emp) is None


# ─────────────────────────────────────────────────────────── 2  for-all
@proves("trick-two-nots", "cse-2008-cs-15", "ex-false-both")
def one_not_or_two():
    """Every test on r is a set of rows that pass; the four formulas are compared with “every row passes” for all of them, with rows outside r as well."""
    world = range(4)
    right = {"I", "II", "III", "IV"}
    for r in range(16):
        for p in range(16):
            rows, passes = [x for x in world if r >> x & 1], lambda t: p >> t & 1
            others = [x for x in world if x not in rows]
            truth = {"I": not any(passes(t) for t in rows), "II": any(passes(t) for t in others), "III": not any(not passes(t) for t in rows), "IV": any(not passes(t) for t in others)}
            right -= {k for k, v in truth.items() if v != all(passes(t) for t in rows)}
            assert (not all(passes(t) for t in rows)) == any(not passes(t) for t in rows)
    key("cse-2008-cs-15", {("III",): "C", ("I",): "A", ("II",): "B", ("III", "IV"): "D"}[tuple(sorted(right))])
    fares = [r[1] for r in of_figure(FIGS["all-x-outside"]["ask"][0]["tables"])["r"][1]]
    assert fares == [500, 700] and not all(f < 600 for f in fares) and any(f < 600 for f in fares)


@proves("trick-wedge", "ex-not-all", "ex-two-levels")
def if_then():
    """⇒ behind ∀ against ∧; “not all” against its counterexample; ¬ in front of ∀∃."""
    s = {"p": "pid*", "b": "pid fare"}
    good, bad = ("{{ x | x ∈ p ∧ ∀y ∈ b (y.pid = x.pid {} y.fare > 2) }}".format(o) for o in "⇒∧")
    assert differ(good, "{ x | x ∈ p ∧ ¬∃y ∈ b (y.pid = x.pid ∧ ¬(y.fare > 2)) }", s) is None and differ(good, bad, s)
    db = differ(good, bad, s, only=lambda d: d["b"][1] and len(d["p"][1]) > 1 and len({y[0] for y in d["b"][1]}) > 1)
    assert run(bad, db) == set()  # nobody owns every booking
    assert shown("all-x-not") == {("Ravi",)}
    assert differ("{ x | x ∈ p ∧ ¬∀y ∈ b (∃z ∈ c (z.k = y.fare ∧ y.pid = x.pid)) }", "{ x | x ∈ p ∧ ∃y ∈ b (∀z ∈ c (¬(z.k = y.fare ∧ y.pid = x.pid))) }", s | {"c": "k"}) is None


@proves("trick-build-counter", "trick-empty-passes", "cse-2007-cs-60", "ex-other-then")
def the_forbidden_row():
    """The query of 2007 on random staffs against the four sentences; somebody without subordinates is in."""
    schema = {"employee": "name* sex boss"}
    q = "{ e.name | e ∈ employee ∧ ∀x ∈ employee (x.boss ≠ e.name ∨ x.sex = 1) }"
    below = lambda e, rows: [x for x in rows if x[2] == e[0]]  # noqa: E731
    sentences = {"A": lambda e, rows: any(b[0] == e[2] and b[1] == 1 for b in rows), "B": lambda e, rows: not any(x[1] == 1 for x in below(e, rows)),
                 "C": lambda e, rows: not any(x[1] != 1 for x in below(e, rows)), "D": lambda e, rows: any(b[0] == e[2] and b[1] != 1 for b in rows)}
    right, empty = set(sentences), 0
    for _ in range(300):
        db = tables(rnd, schema)
        rows = db["employee"][1]
        got = names(run(q, db))
        right -= {o for o, says in sentences.items() if got != {e[0] for e in rows if says(e, rows)}}
        lonely = {e[0] for e in rows if not below(e, rows)}
        empty += len(lonely)
        assert lonely <= got
    assert empty
    key("cse-2007-cs-60", "".join(right))
    staff = of_figure(FIGS["all-x-boss"]["tables"])["emp"][1]
    assert {x[0] for x in staff if x[2] == "Zoya"} == {"Ravi", "Omar"} and all(x[1] == "m" for x in staff if x[2] == "Zoya")
    assert "Zoya" not in {e[0] for e in staff if not any(x[1] == "m" for x in below(e, staff))}


@proves("ex-with-division", "ex-swap")
def the_order_of_the_quantifiers():
    """∀∃ is the division while a train exists; ∃∀ is stronger."""
    s = {"p": "pid*", "b": "pid train", "t": "train"}
    q = "{ x | x ∈ p ∧ ∀u ∈ t (∃y ∈ b (y.pid = x.pid ∧ y.train = u.train)) }"
    known = lambda d: {y[0] for y in d["b"][1]} <= names(d["p"][1])  # noqa: E731
    assert differ(q, "b ÷ t", s, only=lambda d: known(d) and d["t"][1], n=600) is None
    none = {"p": ("pid", [(1,), (2,)]), "b": ("pid train", []), "t": ("train", [])}
    assert run(q, none) == {(1,), (2,)} and run("b ÷ t", none) == set()
    seen = set()
    for bits in range(16):
        P = lambda t, y: bits >> (2 * t + y) & 1  # noqa: E731
        f, g = all(any(P(t, y) for y in (0, 1)) for t in (0, 1)), any(all(P(t, y) for t in (0, 1)) for y in (0, 1))
        assert f or not g
        seen.add((f, g))
    assert (True, False) in seen


@proves("trick-what-is-fixed", "it-2008-it-75", "ex-with-gamma", "ex-at-limit", "ex-no-entry")
def shares():
    """The query of 2008 built from its two sets, against the sentences of B, C and D; the limits; a school without entries."""
    def query(enrol, result):
        pas = lambda x: any(b[0] == x[1] and b[1] == x[2] and b[2] > 35 for b in result)  # noqa: E731
        return {t for t in {e[0] for e in enrol} if len({x for x in enrol if x[0] == t and pas(x)}) / len({x for x in enrol if x[0] == t}) * 100 > 35}
    right = set("ABCD")
    for _ in range(400):
        enrol = list({("PQ"[n > 3], n, rnd.choice("MS")) for n in rnd.choices(range(1, 7), k=rnd.randint(1, 8))})
        result = [(n, e, rnd.choice([20, 35, 36, 80])) for _, n, e in enrol]
        got, marks = query(enrol, result), {(n, e): m for n, e, m in result}
        ok = lambda x: marks[x[1], x[2]] > 35  # noqa: E731
        def rate(x):
            x = list(x)
            return sum(map(ok, x)) / len(x) * 100
        schools = {e[0] for e in enrol}
        says = {"A": set(), "B": {t for t in schools if rate(x for x in enrol if x[0] == t) >= 0}, "C": {t for t in schools if rate(x for x in enrol if x[0] == t) > 35},
                "D": {t for t in schools if all(rate(x for x in enrol if x[0] == t and x[2] == e) > 35 for e in {x[2] for x in enrol if x[0] == t})}}
        right -= {o for o in says if says[o] != got}
        assert "Z" not in got  # a school without a row in Enrolment is never a candidate
    key("it-2008-it-75", "".join(right))
    two = "{ x.pid | x ∈ p ∧ ∃y ∈ b (∃z ∈ b (y.pid = x.pid ∧ z.pid = x.pid ∧ y.train ≠ z.train)) }"
    assert differ(two, "select pid from b where pid in (select pid from p) group by pid having count(distinct train) >= 2", {"p": "pid*", "b": "pid train"}) is None
    e = of_figure(FIGS["all-x-limit"]["tables"])["e"][1]
    share = {s: sum(m > 35 for t, m in e if t == s) / sum(t == s for t, _ in e) for s in "PQ"}
    assert share == {"P": 1 / 2, "Q": 2 / 3}


# ─────────────────────────────────────────────────────────── 3  safe-queries
@proves("trick-twice", "cse-2026-1-cs-33", "ex-other-column", "ex-same-letter", "ex-three-atoms")
def the_shared_letter():
    """The four options of 2026 against the query; a letter twice in one atom is a selection; three atoms are a path of three arrows."""
    s = {"R": "P Q", "S": "X Y"}
    q = "{ ⟨u⟩ | ∃v, w (⟨u, v⟩ ∈ R ∧ ⟨v, w⟩ ∈ S) }"
    options = {"A": "π[P](R ⋈[R.P = S.X] S)", "B": "π[P](S ⋈[S.X = R.Q] R)", "C": "π[P](R ⋈[R.P = S.Y] S)", "D": "π[P](S ⋈[S.Y = R.Q] R)"}
    key("cse-2026-1-cs-33", "".join(o for o, e in options.items() if differ(q, e, s) is None))
    assert (shown("dom-x-back"), shown("dom-x-back", 1)) == ({(1,)}, {(3,)}) and shown("dom-x-same") == {(1,), (3,)}
    assert differ("{ ⟨u⟩ | ⟨u, u⟩ ∈ R }", "π[P](σ[P = Q](R))", s) is None
    for _ in range(100):
        db = tables(rnd, {"E": "a b"})
        E = db["E"][1]
        assert run("{ ⟨x, y⟩ | ∃u, v (⟨x, u⟩ ∈ E ∧ ⟨u, v⟩ ∈ E ∧ ⟨v, y⟩ ∈ E) }", db) == {(a, f) for a, b in E for c, d in E for e, f in E if b == c and d == e}


SAFE = {"A": "{ t | ∃u ∈ r (t.A = u.A) ∧ ¬∃w ∈ s (t.A = w.A) }", "B": "{ t | ∀u ∈ r (u.A = 1 ⇒ ∃w ∈ s (t.A = w.A ∧ w.A = u.A)) }", "C": "{ t | ¬(t ∈ r) }", "D": "{ t | ∃u ∈ r (t.A = u.A) ∧ ∃w ∈ s (t.A = w.A) }"}


@proves("trick-point", "cse-2001-a-49", "ex-depends", "ex-or-side", "ex-above-all")
def no_table_under_the_finger():
    """The four options of 2001 in a growing world: C grows for every database, B for some, A and D never."""
    s = {"r": "A", "s": "A"}
    always = {o: endless(q, s) for o, q in SAFE.items()}
    key("cse-2001-a-49", "".join(o for o, x in always.items() if x))
    assert [endless(SAFE[o], s, some=True) for o in "ABD"] == [False, True, False]
    assert rc.grows(SAFE["B"], r=("A", [(2,)]), s=("A", [(1,)])) and not rc.grows(SAFE["B"], r=("A", [(1,)]), s=("A", [(1,)]))
    assert endless("{ t | t ∈ r ∨ ¬(t ∈ s) }", s) and not endless("{ t | t ∈ r ∧ ¬(t ∈ s) }", s, some=True)
    above = "{ t | ∀u ∈ r (t.A > u.A) }"
    assert endless(above, s) and all(rc.answer("{ t | t ∈ r ∧ ∀u ∈ r (t.A > u.A) }", db=tables(rnd, s)) == set() for _ in range(50))


@proves("cse-2017-1-cs-41")
def the_key_of_2017():
    """The official key D takes every quantifier over a table as safe. Read strictly, only (III) ends: _errata/dbms-05.md."""
    s = {"EMP": "EmpName DeptId", "DEPT": "DeptId"}
    q = "{{ t | ∃u ∈ EMP (t.EmpName = u.EmpName ∧ {}v ∈ DEPT (t.DeptId {} v.DeptId)) }}"
    three = [q.format(*x) for x in ("∀≠", "∃≠", "∃=")]
    assert [endless(x, s, some=True) for x in three] == [True, True, False]
    # The reading of the key: t[DeptId] is a value of the database. Then no query notices a larger world.
    tied = [x.replace("t.EmpName = u.EmpName", "t.EmpName = u.EmpName ∧ t.DeptId = u.DeptId") for x in three]
    assert not any(endless(x, s, some=True) for x in tied)
    key("cse-2017-1-cs-41", "D")


@proves("trick-safe-word", "it-2006-cs-15", "cse-2002-a-20", "ex-which-operator", "ex-ring", "ex-sql-more")
def the_same_power():
    """All basic operators have a safe formula in both calculi with the same answers on random tables. An unsafe query has an answer
    that grows with the world, and algebra never does. The other direction is Codd's theorem. SQL reaches any distance, calculus does not."""
    three = [("σ[B = 2](r)", "{ t | t ∈ r ∧ t.B = 2 }", "{ ⟨a, b⟩ | ⟨a, b⟩ ∈ r ∧ b = 2 }"), ("π[A](r)", "{ t.A | t ∈ r }", "{ ⟨a⟩ | ∃b (⟨a, b⟩ ∈ r) }"),
             ("r ∪ s", "{ t | t ∈ r ∨ t ∈ s }", "{ ⟨a, b⟩ | ⟨a, b⟩ ∈ r ∨ ⟨a, b⟩ ∈ s }"), ("r − s", "{ t | t ∈ r ∧ ¬(t ∈ s) }", "{ ⟨a, b⟩ | ⟨a, b⟩ ∈ r ∧ ¬(⟨a, b⟩ ∈ s) }"),
             ("π[r.A](r ⋈[r.B = s.B] s)", "{ t.A | t ∈ r ∧ ∃u ∈ s (u.B = t.B) }", "{ ⟨a⟩ | ∃b, c (⟨a, b⟩ ∈ r ∧ ⟨c, b⟩ ∈ s) }")]
    for algebra, tup, dom in three:
        assert differ(algebra, tup, RS) is None and differ(algebra, dom, RS) is None and not endless(tup, RS, n=20, some=True)
    for _ in range(50):  # the product
        db = tables(rnd, {"r": "A", "s": "B"})
        assert run("{ ⟨a, b⟩ | ⟨a⟩ ∈ r ∧ ⟨b⟩ ∈ s }", db) == ask("r × s", db=db)
    assert endless("{ t | ¬(t ∈ r) }", {"r": "A"})
    key("it-2006-cs-15", "D")
    key("cse-2002-a-20", "C")
    want = "{ t | t ∈ r ∧ ¬∃u ∈ s (u.B = t.B) }"
    rs = {"r": "A B", "s": "B C"}
    assert differ(want, "r ▷ s", rs) is None and differ(want, "r − π[A, B](r ⋈ s)", rs) is None
    chain = {"E": ("a b", [(i, i + 1) for i in range(9)])}
    assert len(in_sql("with recursive w(x) as (select 0 union select b from E, w where a = x) select x from w", chain)) == 10


if __name__ == "__main__":
    finish("05-relational-calculus")
