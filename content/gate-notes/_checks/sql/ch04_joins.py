#!/usr/bin/env python3
"""Chapter 4 (joining tables): the answers, worked out by a second database.

The notes build asks PostgreSQL. This file asks SQLite, and compares with the keys in
practice.json and in the question bank. Run: python3 content/gate-notes/_checks/sql/ch04_joins.py
"""
import itertools, json, pathlib, random, re, sqlite3

ROOT = pathlib.Path(__file__).resolve().parents[4]
CH = ROOT / 'content/gate-notes/sql/04-joining-tables'
PRACTICE = {q['id'].replace('nx-sql-04-', ''): q for q in json.loads((CH / 'practice.json').read_text())}
BANK = {q['id']: q for q in json.loads((ROOT / 'src/gate/questions.json').read_text())['questions']}
random.seed(4)
done = []


def rows(sql, **tables):
    """The rows of a query. A table is (columns, rows)."""
    db = sqlite3.connect(':memory:')
    for name, (cols, data) in tables.items():
        db.execute(f'CREATE TABLE {name} ({cols})')
        if data:
            db.executemany(f"INSERT INTO {name} VALUES ({','.join('?' * len(data[0]))})", data)
    return db.execute(sql).fetchall()


def key(qid, got):
    q = PRACTICE.get(qid) or BANK[qid]
    want = q['answer']
    same = float(want) == float(got) if q['type'] == 'NAT' else sorted(want) == sorted(got)
    assert same, f'{qid}: the key says {want}, SQLite says {got}'
    done.append(qid)


def code(q):
    return re.search(r'```sql\n(.*?)\n?```', q['text'], re.S).group(1)


def one(*v):
    return [(x,) for x in v]


def some(n, *domains):
    """n random rows; a domain is a list of values."""
    return [tuple(random.choice(d) for d in domains) for _ in range(random.randint(*n))]


def always(claim, tries=400):
    return all(claim() for _ in range(tries))


N = None
FEW = [1, 2, 3, N]

# ── 1 Joining two tables ────────────────────────────────────────────────────────────────────
r = rows('SELECT * FROM emp, dept', emp=('a, b, c, k', [(i, 0, 0, 0) for i in range(12)]), dept=('k, x, y', [(i, 0, 0) for i in range(5)]))
key('01-q01', len(r) * len(r[0]))
key('01-q05', len(rows('SELECT 1 FROM r JOIN s ON r.x = s.x', r=('x', one(1, 2, 2, 3, 3, 3)), s=('x', one(2, 3, 3, 4, N)))))
r = rows("SELECT e.eid FROM emp e, dept d WHERE d.city = 'Pune' AND e.salary > 50000",
         emp=('eid, did, salary', [(1, 1, 60000), (2, 9, 70000), (3, 1, 1)]), dept=('did, city', [(1, 'Pune'), (2, 'Pune'), (3, 'Pune'), (9, 'Delhi')]))
assert sorted(r) == one(1, 1, 1, 2, 2, 2)
key('01-q04', 'C')
r = rows('SELECT 1 FROM orders JOIN customer USING (cid)', orders=('oid, cid', [(i, random.randint(1, 300)) for i in range(1000)]), customer=('cid', one(*range(1, 301))))
assert len(r) == 1000
key('01-q06', 'B')

# ── 2 Three tables and more ─────────────────────────────────────────────────────────────────
r = rows(code(PRACTICE['02-q03']), flight=('no, from_id, to_id', [(1, 1, 2), (2, 2, 2), (3, 2, 1)]), airport=('id, city', [(1, 'A'), (2, 'B')]))
assert r == [(2, 'B')]
key('02-q03', 'C')
T = dict(student=('roll', one(1, 2, 3)), enrolled=('roll, course_id', [(1, 'A'), (1, 'B'), (2, 'A'), (3, 'A'), (3, 'B'), (3, 'C')]))
key('02-q04', len(rows('SELECT s.roll FROM student s JOIN enrolled e ON e.roll = s.roll', **T)) - len(rows('SELECT DISTINCT s.roll FROM student s JOIN enrolled e ON e.roll = s.roll', **T)))


def no_repeat(sql):
    def claim():
        t = dict(emp=('eid, name, did', [(i, random.choice('xy'), random.choice(FEW)) for i in range(4)]),
                 dept=('did, city', [(i, random.choice('PQ')) for i in (1, 2, 3)]),
                 works=('eid, pid', random.sample(list(itertools.product(range(4), range(3))), random.randint(1, 8))))
        got = rows(sql, **t)
        return len(got) == len(set(got))
    return always(claim)


key('02-q05', [o['l'] for o in PRACTICE['02-q05']['options'] if no_repeat(o['t'].strip('`'))])

# ── 3 Outer joins ───────────────────────────────────────────────────────────────────────────
key('03-q01', len(rows('SELECT 1 FROM r FULL JOIN s ON r.x = s.x', r=('x', one(1, 2, 2, 3, N)), s=('x', one(2, 2, 3, 5, N)))))


def outer(kind, claim):
    def test():
        r, s = some((1, 6), FEW), one(*random.sample(range(1, 7), random.randint(1, 5)))
        return claim(len(rows(f'SELECT 1 FROM r {kind} JOIN s ON r.k = s.k', r=('k', r), s=('k', s))), len(r), len(s))
    return always(test)


key('03-q02', [l for l, k, c in (('A', 'LEFT', lambda x, m, n: x == m), ('B', 'RIGHT', lambda x, m, n: x == n),
                                 ('C', '', lambda x, m, n: x <= m), ('D', 'FULL', lambda x, m, n: x >= max(m, n))) if outer(k, c)])
LOAN = dict(member=('mid', one(1, 2, 3)), loan=('lid, mid, returned', [(1, 1, N), (2, 2, '2026-01-01')]))
key('03-q03', [o['l'] for o in PRACTICE['03-q03']['options']
               if rows(f"SELECT m.mid FROM member m LEFT JOIN loan l ON l.mid = m.mid {o['t'].strip('`')}", **LOAN) == [(3,)]])


def like_inner(where):
    def claim():
        t = dict(emp=('eid, did, age', [(i, random.choice(FEW), random.choice([20, 40])) for i in range(4)]),
                 dept=('did, city', [(i, random.choice(['Pune', 'Delhi', N])) for i in (1, 2)]))
        a, b = (rows(f'SELECT e.eid, d.city FROM emp e {k} JOIN dept d ON d.did = e.did {where}', **t) for k in ('LEFT', ''))
        return sorted(a, key=str) == sorted(b, key=str)
    return always(claim)


key('03-q04', [o['l'] for o in PRACTICE['03-q04']['options'] if like_inner(o['t'].strip('`'))])
r = rows(code(PRACTICE['03-q05']), s=('id, year, did', [(1, 1, 'A'), (2, 3, 'A'), (3, 3, 'B'), (4, 2, 'B'), (5, 3, N)]), d=('did, city', [('A', 'Pune'), ('B', 'Delhi'), ('C', 'Agra')]))
key('03-q05', sum(x[1] is None for x in r))
a, b = rows(code(PRACTICE['03-q06']), dept=('did', one(10, 20, 30, 40)), emp=('eid, did', [(1, 10), (2, 10), (3, 10), (4, 20), (5, 20), (6, N)]))[0]
key('03-q06', a - b)

# ── 4 Self joins ────────────────────────────────────────────────────────────────────────────
P = dict(person=('id, name, mother_id', [(1, 'Asha', 2), (2, 'Lata', 3), (3, 'Mira', N), (4, 'Ravi', 2)]))
key('04-q01', [o['l'] for o in PRACTICE['04-q01']['options'] if sorted(rows(o['t'].strip('`'), **P)) == [('Asha', 'Lata'), ('Lata', 'Mira'), ('Ravi', 'Lata')]])
key('04-q02', len(rows(code(PRACTICE['04-q02']), emp=('eid, mid', [(1, N), (2, 1), (3, 1), (4, 2), (5, 2), (6, 4)]))))
key('04-q03', len(rows('SELECT 1 FROM t a JOIN t b ON a.city = b.city AND a.id < b.id', t=('id, city', list(enumerate(['P'] * 4 + ['D'] * 3 + [N] * 2))))))
S = lambda p: dict(score=('player, points', list(enumerate(p))))
BETTER = 'FROM score a LEFT JOIN score b ON b.points > a.points'
true = []
if always(lambda: (lambda p: sorted(rows(f'SELECT a.player {BETTER} WHERE b.player IS NULL', **S(p))) == [(i,) for i, x in enumerate(p) if x == max(p)])(random.choices(range(5), k=5))):
    true += ['A', 'B']
if max(rows(f'SELECT count(b.player), a.points {BETTER} GROUP BY a.player', **S([1, 2, 3, 4, 5])))[1] == 5:
    true.append('C')
if len(rows(f'SELECT 1 {BETTER}', **S([1, 2, 3, 4, 5]))) == 11:
    true.append('D')
key('04-q04', true)
key('04-q05', len(rows('SELECT 1 FROM flight f JOIN flight g ON f.b = g.a', flight=('a, b', [tuple(x) for x in 'XY ZY WY YX YV VW'.split()]))))

# ── 5 Natural joins, ranges, periods ────────────────────────────────────────────────────────
key('05-q01', len(rows('SELECT * FROM R NATURAL JOIN S', R=('a, b, c, d', [(1, 2, 3, 4)]), S=('c, d, e', [(3, 4, 5)]))[0]))
key('05-q02', len(rows('SELECT * FROM R NATURAL JOIN S', R=('a, b', [(1, 5), (2, 5), (3, 6), (4, N)]), S=('b, c', [(5, 7), (5, 8), (6, 7), (N, 9)]))))
key('05-q03', len(rows('SELECT 1 FROM v JOIN s ON v.x BETWEEN s.lo AND s.hi', v=('x', one(5, 10, 15, 20)), s=('lo, hi', [(0, 10), (10, 20), (15, 30)]))))
key('05-q04', len(rows('SELECT 1 FROM t a JOIN t b ON b.k <= a.k', t=('id, k', list(enumerate([3, 5, 5, 8, 9]))))))


def is_overlap(cond):
    """Every pair of periods within 7 hours: is the condition true exactly when they share an hour?"""
    spans = [(a, b) for a in range(7) for b in range(a + 1, 8)]
    got = set(rows(f'SELECT a.start_at, a.end_at, b.start_at, b.end_at FROM p a, p b WHERE {cond}', p=('start_at, end_at', spans)))
    return got == {x + y for x in spans for y in spans if set(range(*x)) & set(range(*y))}


key('05-q05', [o['l'] for o in PRACTICE['05-q05']['options'] if is_overlap(o['t'].strip('`'))])
key('05-q06', len(rows(code(PRACTICE['05-q06']), meeting=('id, start_at, end_at', [(1, 1, 4), (2, 3, 5), (3, 4, 6), (4, 5, 8), (5, 7, 9)]))))

# ── Past questions with one right letter ────────────────────────────────────────────────────


def same_as_r(r_clean, s_kind):
    def claim():
        r, s = some((1, 4), [1, 2], [1, 2]), some((0, 3), [1, 2], [1])
        if r_clean: r = list(set(r))
        if s_kind == 'clean': s = list(set(s))
        if s_kind == 'filled': s = s or [(1, 1)]
        if s_kind == 'size': s = [(i, i) for i in range(len(r))]
        return sorted(rows('SELECT DISTINCT w, x FROM r, s', r=('w, x', r), s=('y, z', s))) == sorted(r)
    return always(claim)


key('cse-2000-a-2-25', [l for l, a, b in (('A', True, 'filled'), ('B', True, 'clean'), ('C', False, 'clean'), ('D', False, 'size')) if same_as_r(a, b)])
r = rows('SELECT * FROM student, department', student=('roll_no, name, dept_id', [(1, 'Nvin', N), (2, 'Mukesh', N), (3, 'Gita', 1)]), department=('dept_id, dept_name', [(1, 'M'), (2, 'P')]))
key('it-2004-it-74', [o['l'] for o in BANK['it-2004-it-74']['options'] if [int(x) for x in re.findall(r'\d+', o['t'])] == [len(r), len(r[0])]])
Q = [f'SELECT B.isbn, S.copies FROM Book B {k} JOIN Stock S ON B.isbn = S.isbn' for k in ('INNER', 'LEFT OUTER', 'RIGHT OUTER', 'FULL OUTER')]


def superset(i):
    def claim():
        t = dict(Book=('isbn', one(*random.sample(range(5), random.randint(1, 4)))), Stock=('isbn, copies', [(x, 1) for x in random.sample(range(5), random.randint(1, 4))]))
        out = [set(rows(q, **t)) for q in Q]
        return all(out[i] >= o for o in out)
    return always(claim)


key('cse-2018-cs-12', ['ABCD'[i] for i in range(4) if superset(i)])
LOANS = ('Borrower, Bank_Manager, Loan_Amount', [('Ramesh', 'Sunderajan', 10000), ('Suresh', 'Ramgopal', 5000), ('Mahesh', 'Sunderajan', 7000)])
n = rows('SELECT count(*) FROM (SELECT Borrower, Bank_Manager FROM Loan_Records) S NATURAL JOIN (SELECT Bank_Manager, Loan_Amount FROM Loan_Records) T', Loan_Records=LOANS)[0][0]
key('cse-2011-cs-46', [o['l'] for o in BANK['cse-2011-cs-46']['options'] if o['t'] == str(n)])

# ── Past questions with a written answer: the query gives what a plain loop gives ────────────


def written(qid, sql, tables, loop):
    def claim():
        t = tables()
        return sorted(rows(sql, **t)) == sorted(loop(*(d for _, d in t.values())))
    assert always(claim, 200), f'{qid}: the written answer and the loop differ'
    done.append(qid)


AB, D3 = ['a', 'b'], [1, 2, 3]
written('cse-2001-b-69-c', BANK['cse-2001-b-69-c']['answer'],
        lambda: dict(examinee=('regno, score', [(i, random.choice([80, 81, 95, 40])) for i in D3]), appears=('regno, centr_code', some((1, 5), D3, AB))),
        lambda e, a: {(c,) for n, c in a if dict(e)[n] > 80})
written('cse-1998-a-59-a', BANK['cse-1998-a-59-a']['answer'],
        lambda: dict(FREQUENTS=('student, parlor', some((1, 4), D3, AB)), SERVES=('parlor, ice_cream', some((1, 4), AB, D3)), LIKES=('student, ice_cream', some((1, 4), D3, D3))),
        lambda f, s, l: {(st,) for st, p in f for q, i in s if p == q and (st, i) in l})
written('cse-2000-b-22-a', BANK['cse-2000-b-22-a']['answer'].split(' AS ', 1)[1].replace('transaction ', 'tr '),
        lambda: dict(tr=('transno, acctno, date, amount', [(i, random.choice(AB), random.choice(D3), random.choice([5, -2])) for i in range(4)])),
        lambda t: [(x[1], x[2], y[3]) for x in t for y in t if x[1] == y[1] and y[2] <= x[2]])


def two_steps(r):
    return rows('SELECT x.A, y.B FROM R x, R y WHERE x.B = y.A', R=('A, B', r))


R0 = [(1, 2), (2, 3), (2, 4), (4, 5), (6, 7), (6, 8), (9, 10)]
before, after = two_steps(R0), two_steps(R0 + [(2, 11), (11, 6)])
new = [x for x in after if x not in before]
for qid, got in (('cse-2002-b-65-b-i', before), ('cse-2002-b-65-b-ii', new)):
    want = {tuple(map(int, x)) for x in re.findall(r'\((\d+), ?(\d+)\)', BANK[qid]['answer'])}
    assert set(got) == want, f'{qid}: {sorted(got)}'
    done.append(qid)

read = {'02-q01': 'a tree on five tables has four edges', '02-q02': 'read from the schema', '01-q02': 'reasoned', '01-q03': 'reasoned', '04-q06': 'an error'}
left = sorted(set(PRACTICE) - set(done) - set(read))
assert not left, f'not checked: {left}'
print(f'chapter 4: {len(done)} answers agree with SQLite {sqlite3.sqlite_version}; by reading: {", ".join(sorted(read))}')
