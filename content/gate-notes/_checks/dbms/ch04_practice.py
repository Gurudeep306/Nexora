"""The answers of chapter 4's own practice questions, worked out from the words of each question."""
import random

from _lib_ra import ask, differ, tables
from _practice import all_answered, answer, choices

# ── select-project ──────────────────────────────────────────────────────────
answer("nx-dbms-04-01-q01", len(ask("π[Q, S](σ[P < 6 ∧ S ≥ 4](r))", r=("P Q S", [(1, "a", 4), (2, "b", 4), (3, "a", 6), (4, "a", 4), (5, "b", 2), (6, "a", 6)]))))
answer("nx-dbms-04-01-q02", 6 * 8 - max(6, 8))  # both ends are reached: ch04_tricks.py, key_or_values
R = {"r": "A* B C"}
answer("nx-dbms-04-01-q03", choices(
    A=all(len(ask("π[A, B](r)", r=("A B C", t))) == len(t) for t in ([(1, 1, 1), (2, 1, 1)], [(1, 1, 1)])), B=differ("σ[B = 1](r)", "r", R, only=lambda db: db["r"][1] and all(x[1] == 1 for x in db["r"][1]), n=20) is not None,
    C=True, D=differ("σ[B = 1](r) ∪ σ[B ≠ 1](r)", "r", R) is None))
long, r = "π[A](σ[B = 1](π[A, B](σ[C = 2](r))))", {"r": "A B C"}
assert differ(long, "π[A](σ[B = 1 ∧ C = 2](r))", r) is None and differ(long, "π[A](σ[B = 1 ∨ C = 2](r))", r)
answer("nx-dbms-04-01-q04", "B")
RS = {"r": "A B", "s": "A B"}
answer("nx-dbms-04-01-q05", choices(**{o: differ(a, b, RS) is None for o, (a, b) in {
    "A": ("π[A](r ∪ s)", "π[A](r) ∪ π[A](s)"), "B": ("π[A](r − s)", "π[A](r) − π[A](s)"), "C": ("σ[A = 1](r − s)", "σ[A = 1](r) − σ[A = 1](s)"), "D": ("σ[A = 1 ∨ B = 1](r)", "σ[A = 1](r) ∪ σ[B = 1](r)")}.items()}))

# ── set-operations ──────────────────────────────────────────────────────────
r, s = set(range(40)), set(range(25, 50))
assert (len(r), len(s), len(r | s)) == (40, 25, 50)
answer("nx-dbms-04-02-q01", len(r - (r - s)))
answer("nx-dbms-04-02-q02", choices(**{o: differ(e, "r ∩ s", RS) is None for o, e in {"A": "s − (s − r)", "B": "(r ∪ s) − (r − s)", "C": "(r ∪ s) − ((r − s) ∪ (s − r))", "D": "r − (s − r)"}.items()}))
answer("nx-dbms-04-02-q03", len(ask("ρ[e1](e) ⋈[e1.name = e2.name ∧ e1.regno ≠ e2.regno] ρ[e2](e)", e=("regno name", list(enumerate(["Asha"] * 3 + ["Ravi"] * 2 + ["Nisha"]))))))
answer("nx-dbms-04-02-q04", 4 - 1)  # why k copies are needed: ch04_tricks.py, fingers
LOOSE = "π[p1.city](σ[p1.city = p2.city ∧ p2.city = p3.city ∧ p1.pid ≠ p2.pid ∧ p2.pid ≠ p3.pid](ρ[p1](P) × ρ[p2](P) × ρ[p3](P)))"
assert {c: (c,) in ask(LOOSE, P=("pid city", [(i, n) for i, n in enumerate("abbccc")])) for c in "abc"} == {"a": False, "b": True, "c": True}
answer("nx-dbms-04-02-q05", "B")

# ── joins ───────────────────────────────────────────────────────────────────
answer("nx-dbms-04-03-q01", len(ask("R ⋈ S ⋈ T", R=("A B", [(1, 1), (2, 1), (3, 2), (4, 3)]), S=("B C", [(1, 5), (2, 5), (2, 6), (4, 6)]), T=("C D", [(5, 7), (5, 8), (6, 7)]))))
RT, some_rows = {"r": "A B", "s": "B C"}, lambda db: db["r"][1] and db["s"][1]
answer("nx-dbms-04-03-q02", choices(
    A=True, B=differ("π[A, r.B, C](r ⋈[r.B = s.B] s)", "r ⋈ s", RT, only=some_rows) is None, C=differ("π[A, B](r ⋈ s)", "r", RT, only=some_rows) is None, D=differ("π[A](r) ⋈ π[C](s)", "π[A](r) × π[C](s)", RT, only=some_rows) is None))
two, q = {"book": "bno* title year", "loan": "bno uno day"}, "π[title](σ[year = 2](book ⋈ loan))"
assert differ(q, "π[title](π[bno, title](σ[year = 2](book)) ⋈ π[bno](loan))", two) is None and differ(q, "π[title](π[title](σ[year = 2](book)) ⋈ π[bno](loan))", two)
answer("nx-dbms-04-03-q03", "B")  # A has the columns of loan, D has closed year
q = "σ[A = 1 ∧ B = 2 ∧ C = 3](r ⋈ s)"
assert [differ(q, e, RT) is None for e in ("σ[A = 1](r) ⋈ σ[C = 3](s)", "σ[A = 1 ∧ B = 2](r) ⋈ σ[C = 3](s)", "σ[A = 1 ∧ B = 2](r) ⋈ σ[B = 2 ∧ C = 3](s)")] == [False, True, True]
answer("nx-dbms-04-03-q04", "C")
three = RT | {"t": "A B"}
answer("nx-dbms-04-03-q05", choices(A=differ("σ[A = 1 ∨ C = 1](r ⋈ s)", "σ[A = 1](r) ⋈ σ[C = 1](s)", three) is None, B=differ("σ[B = 1](r ⋈ s)", "r ⋈ σ[B = 1](s)", three) is None,
    C=differ("σ[A = 1](r − t)", "σ[A = 1](r) − t", three) is None, D=False))

# ── join-sizes ──────────────────────────────────────────────────────────────
answer("nx-dbms-04-04-q01", max(max(h) * 6 for h in ((a, b, c, 10 - a - b - c) for a in range(1, 8) for b in range(1, 8) for c in range(1, 8)) if h[3] > 0))
answer("nx-dbms-04-04-q02", len(ask("R ⋈ S", R=("A B C D", [(i, 0, i, i) for i in range(300)]), S=("A B E", [(i, 0, i) for i in range(70)]))))
two = lambda ref: dict(R=("A B", [(i, 1) for i in range(40)]), S=("C A", [(i, ref(i)) for i in range(90)]))  # noqa: E731
contents = [two(lambda i: i % 40), two(lambda i: 0)]
answer("nx-dbms-04-04-q03", choices(A=all(len(ask("R ⋈ S", **t)) == 90 for t in contents), B=all(len(ask("π[A](R ⋈ S)", **t)) == 40 for t in contents),
    C=all(len(ask("σ[B = 1](R) ⋈ S", **t)) <= 90 for t in contents), D=all(len(ask("π[A, B](R ⋈ S)", **t)) <= 40 for t in contents)))
hall = dict(Seat=("hall no price", [(h, n, 9) for h in range(5) for n in range(100)]), Hall=("hall city", [(h, "x") for h in range(5)]))
assert {len(ask("Sold ⋈ Hall ⋈ Seat", Sold=("ticket hall no", [(i, *f(i)) for i in range(300)]), **hall)) for f in (lambda i: (i % 5, i % 100), lambda i: (0, 0))} == {300}
answer("nx-dbms-04-04-q04", "A")
answer("nx-dbms-04-04-q05", len(ask("Teacher ⋈ Course", Teacher=("tid name", [(i, "n") for i in range(25)]), Course=("cid title tid", [(i, "t", i % 25 if i < 52 else None) for i in range(60)]))))

# ── outer-joins ─────────────────────────────────────────────────────────────
t = dict(r=("A B", [(1, 1), (2, 1), (3, 2), (4, 5)]), s=("B C", [(1, 6), (1, 7), (2, 6), (3, 8)]))
answer("nx-dbms-04-05-q01", sum(len(ask(f"r {o} s", **t)) for o in "⋈⟕⟖⟗"))
answer("nx-dbms-04-05-q02", choices(A=differ("r ⋉ s", "π[A, B](r ⋈ s)", RT) is None, B=differ("r ▷ s", "r − (r ⋉ s)", RT) is None,
    C=all(len(ask("r ⋉ s", **x)) == len(ask("r ⋈ s", **x)) for x in [t]), D=len(ask("r ⟕ s", **t)) >= 4))
two = {"emp": "eid* did", "dept": "did* city"}
refers = lambda db: {e[1] for e in db["emp"][1]} <= {d[0] for d in db["dept"][1]}  # noqa: E731
q = "π[eid, did, city](emp ⋈ σ[city = 1](dept))"
answer("nx-dbms-04-05-q03", [o for o, e in {"A": "σ[city = 1](emp ⟕ dept)", "B": "σ[city = 1](emp ⋈ dept)", "C": "emp ⟕ σ[city = 1](dept)", "D": "σ[¬(eid is null)](σ[city = 1](dept) ⟕ emp)"}.items()
    if differ(q, f"π[eid, did, city]({e})", two, only=refers, n=2000)][0])
big = dict(St=("roll", [(i,) for i in range(100)]), Tk=("roll cid marks", [(i % 70, i // 70, 95 if i < 40 else 50) for i in range(260)]))
answer("nx-dbms-04-05-q04", len(ask("σ[marks > 90](St ⟕ Tk)", **big)) + len(ask("St ⟕ Tk", **big)))
three = RT | {"t": "C D"}
answer("nx-dbms-04-05-q05", choices(A=differ("(r ⟕ s) ⋈ t", "(r ⋈ s) ⋈ t", three) is None, B=differ("(r ⋈ s) ⟕ t", "r ⋈ (s ⟕ t)", three) is None,
    C=differ("r ⟕ (s ⋈ t)", "(r ⟕ s) ⋈ t", three) is None, D=differ("σ[A = 1](r ⟕ s)", "σ[A = 1](r) ⟕ s", three) is None))

# ── division ────────────────────────────────────────────────────────────────
answer("nx-dbms-04-06-q01", len(ask("T ÷ π[Q](σ[P = 1](T))", T=("P Q", [(1, "a"), (1, "b"), (2, "a"), (2, "b"), (2, "c"), (3, "b"), (3, "c"), (4, "a"), (4, "b"), (4, "d"), (5, "a")]))))
four, dbs = {"r": "X Y", "s": "Y", "t": "Y", "q": "X"}, []
rnd = random.Random(6)
dbs = [tables(rnd, four) for _ in range(800)]
holds = lambda f: all(f(lambda e, db=db: ask(e, db=db), db) for db in dbs)  # noqa: E731
answer("nx-dbms-04-06-q02", choices(A=holds(lambda a, _: a("(r ÷ s) × s") <= a("r")), B=holds(lambda a, _: not a("s") <= a("t") or a("r ÷ s") <= a("r ÷ t")),
    C=holds(lambda a, _: not a("s") or a("(q × s) ÷ s") == a("q")), D=holds(lambda a, _: a("r ÷ (s ∪ t)") == a("(r ÷ s) ∩ (r ÷ t)"))))
two = {"L": "person dish", "M": "dish"}
for db in (tables(rnd, two) for _ in range(300)):
    likes, menu = set(db["L"][1]), [d for (d,) in db["M"][1]]
    assert ask("π[person]((π[person](L) × M) − L)", db=db) == {(p,) for p, _ in likes if any((p, d) not in likes for d in menu)}
answer("nx-dbms-04-06-q03", "C")
three, right = {"W": "eid pid", "Pr": "pid* dept", "E": "eid* dept"}, dict.fromkeys("ABCD", True)
P = "π[pid](σ[dept = 1](Pr))"
for db in (tables(rnd, three) for _ in range(3000)):
    mine = {p for p, d in db["Pr"][1] if d == 1}
    work = set(db["W"][1])
    if not mine or not {e for e, _ in work} <= {e[0] for e in db["E"][1]}:
        continue
    want = {(e,) for e, _ in work if all((e, p) in work for p in mine)}
    for o, x in {"A": f"W ÷ {P}", "B": f"π[eid](E) − π[eid]((π[eid](E) × {P}) − W)", "C": f"W ÷ π[pid](W ⋈ {P})", "D": f"π[eid](W ⋈ {P})"}.items():
        right[o] &= ask(x, db=db) == want
answer("nx-dbms-04-06-q04", choices(**right))
answer("nx-dbms-04-06-q05", 10 - (10 * 4 - 34))

# ── writing-queries ─────────────────────────────────────────────────────────
def fits(schemas, sentence, options):
    """Which options give what the sentence says, on random tables. An option that cannot be worked out does not."""
    right = dict.fromkeys(options, True)
    for x in (tables(rnd, schemas) for _ in range(400)):
        want = {(w,) for w in sentence({k: set(rows) for k, (_, rows) in x.items()})}
        for o, e in options.items():
            right[o] &= ask(e, db=x) == want
    return choices(**right)


hospital = {"doctor": "did* name ward", "visit": "did pid", "patient": "pid* name ward"}
answer("nx-dbms-04-07-q01", fits(hospital, lambda t: {n for d, n, _ in t["doctor"] if any((d, p) in t["visit"] for p, who, _ in t["patient"] if who == 1)}, {
    "A": "π[name](doctor ⋈ visit ⋈ σ[name = 1](patient))", "B": "π[name](doctor ⋈ π[did](visit ⋈ π[pid](σ[name = 1](patient))))",
    "C": "π[name](σ[name = 1](doctor ⋈ visit))", "D": "π[name](doctor ⋈ π[did, name](visit ⋈ σ[name = 1](patient)))"})[0])
shop = {"user": "uid* name", "buys": "uid item"}
answer("nx-dbms-04-07-q02", fits(shop, lambda t: {u for u, _ in t["user"] if (u, 1) not in t["buys"]}, {
    "A": "π[uid](σ[item ≠ 1](buys))", "B": "π[uid](buys) − π[uid](σ[item = 1](buys))", "C": "π[uid](user) − π[uid](σ[item = 1](buys))", "D": "π[uid](user) − π[uid](σ[item ≠ 1](buys))"})[0])
A, B, T, truth = "π[roll](σ[c = 1](k))", "π[roll](σ[c ≠ 1](k))", "π[roll](k)", dict.fromkeys("ABCD", True)
for x in (tables(rnd, {"k": "roll c"}) for _ in range(300)):
    has = {}
    for r_, c in x["k"][1]:
        has.setdefault(r_, set()).add(c)
    truth["A"] &= ask(f"{A} − {B}", db=x) == {(r_,) for r_, c in has.items() if c == {1}}
    truth["B"] &= ask(f"{T} − {B}", db=x) == ask(f"{A} − {B}", db=x)
    truth["C"] &= ask(f"{T} − {A}", db=x) == {(r_,) for r_, c in has.items() if 1 not in c}
    truth["D"] &= ask(B, db=x) == {(r_,) for r_, c in has.items() if 1 not in c}
answer("nx-dbms-04-07-q03", choices(**truth))
answer("nx-dbms-04-07-q04", fits({"W": "a b"}, lambda t: {b for _, b in t["W"] if {(1, b), (2, b)} <= t["W"]}, {
    "A": "π[b](σ[a = 1 ∧ a = 2](W))", "B": "π[b](σ[a = 1 ∨ a = 2](W))", "C": "π[b](σ[a = 1](W)) ∩ π[b](σ[a = 2](W))", "D": "π[b](σ[a = 1](W) ∩ σ[a = 2](W))"})[0])
answer("nx-dbms-04-07-q05", len(ask("Emp − π[emp](Task − Done)", Emp=("emp", [(i,) for i in range(1, 6)]), Task=("emp job", [(1, "a"), (1, "b"), (2, "a"), (3, "b"), (3, "c"), (4, "c")]),
    Done=("emp job", [(1, "a"), (2, "a"), (2, "b"), (3, "b"), (3, "c")]))))

# ── reading-queries ─────────────────────────────────────────────────────────
def says(schemas, expr, sentences):
    """Which sentences describe the expression, on random tables."""
    right = dict.fromkeys(sentences, True)
    for x in (tables(rnd, schemas) for _ in range(500)):
        got, t = ask(expr, db=x), {k: set(rows) for k, (_, rows) in x.items()}
        for o, f in sentences.items():
            right[o] &= got == {(w,) for w in f(t)}
    return choices(**right)


more = lambda t, i: sum(b < a for j, a in t["book"] if j == i for _, b in t["book"])  # noqa: E731
prices = lambda t: [p for _, p in t["book"]]  # noqa: E731
answer("nx-dbms-04-08-q01", says({"book": "id* price"}, "π[id](book) − π[id](book ⋈[price < price1] ρ[b(id1, price1)](book))", {
    "A": lambda t: {i for i, p in t["book"] if p == min(prices(t))}, "B": lambda t: {i for i, p in t["book"] if p == max(prices(t))},
    "C": lambda t: {i for i, p in t["book"] if p < max(prices(t))}, "D": lambda t: {i for i, _ in t["book"] if more(t, i) == 1}})[0])
answer("nx-dbms-04-08-q02", len(ask("π[id](emp ⋈[pay < pay1] ρ[b(id1, pay1)](emp))", emp=("id pay", [(1, 10), (2, 20), (3, 20), (4, 30), (5, 30)]))))
near = lambda t, c: [r for _, x, r in t["flat"] if x == c]  # noqa: E731
answer("nx-dbms-04-08-q03", says({"shop": "sid* city rent", "flat": "fid* city rent"}, "π[sid](shop) − π[sid](shop ⋈[shop.city = flat.city ∧ shop.rent ≥ flat.rent] flat)", {
    "A": lambda t: {s for s, _, r in t["shop"] if all(r < x for *_, x in t["flat"])}, "B": lambda t: {s for s, c, r in t["shop"] if any(r < x for x in near(t, c))},
    "C": lambda t: {s for s, c, r in t["shop"] if all(r < x for x in near(t, c))}, "D": lambda t: {s for s, c, r in t["shop"] if all(r >= x for x in near(t, c))}})[0])
staff, X = {"T": "tid* pay", "C": "cid* pay"}, "π[tid](T ⋈[T.pay > C.pay] C)"
clerks = lambda t: [p for _, p in t["C"]]  # noqa: E731
answer("nx-dbms-04-08-q04", says(staff, X, {"A": lambda t: {i for i, p in t["T"] if any(p > c for c in clerks(t))}, "B": lambda t: {i for i, p in t["T"] if all(p > c for c in clerks(t))}})
       + says(staff, f"π[tid](T) − {X}", {"C": lambda t: {i for i, p in t["T"] if all(p <= c for c in clerks(t))}})
       + (["D"] if len(ask(f"π[tid](T) − {X}", T=("tid pay", [(1, 5), (2, 6)]), C=("cid pay", []))) == 2 else []))
tools = [(1, "a"), (1, "b"), (1, "c"), (2, "a"), (2, "c"), (3, "b"), (4, "a"), (4, "b"), (4, "c")]
answer("nx-dbms-04-08-q05", len(ask("π[man]((π[man](has) × need) − has)", need=("tool", [("a",), ("b",), ("c",)]), has=("man tool", tools))))

# ── extended-algebra ────────────────────────────────────────────────────────
graph = {"E": "x y"}
loops = says(graph, "π[x](σ[x = y](E))", {"A": lambda t: {a for a, b in t["E"] if a == b}})
threes = says(graph, "π[p.x](ρ[p](E) ⋈[p.y = q.x] ρ[q](E) ⋈[q.y = r.x ∧ r.y = p.x] ρ[r](E))", {"B": lambda t: {a for a, b in t["E"] for c, d in t["E"] if c == b and (d, a) in t["E"]}})
several = says(graph, "π[p.x](ρ[p](E) ⋈[p.x = q.x ∧ p.y ≠ q.y] ρ[q](E))", {"D": lambda t: {a for a, b in t["E"] if any(c == a and d != b for c, d in t["E"])}})
answer("nx-dbms-04-09-q01", loops + threes + several)  # C makes a number that stands in no row: 0 to 2 arrows among vertices called 10, 11, 12
steps = "ρ[p0](E)" + "".join(f" ⋈[p{i - 1}.y = p{i}.x] ρ[p{i}](E)" for i in range(1, 5))
answer("nx-dbms-04-09-q02", len(ask(f"π[p4.y]({steps})", E=("x y", [(i, i + 1) for i in range(9)]))))
bs = {"r": "A B", "s": "B C"}
want = lambda t: {(a, c) for a, b in t["r"] for d, c in t["s"] if b > d}  # noqa: E731
q3 = {"A": "π[A, C](r ⋈ s)", "B": "π[A, C](σ[r.B > s.B](r × s))", "C": "π[A, C](σ[r.B > s.B](r ⋈[r.B = s.B] s))"}  # D cannot be read: B is closed
answer("nx-dbms-04-09-q03", choices(**{o: all(ask(e, db=x) == want({k: v[1] for k, v in x.items()}) for x in [tables(random.Random(i), bs) for i in range(100)]) for o, e in q3.items()})[0])
sale = [("P", 1, 50), ("P", 2, 20), ("P", 3, 70), ("Q", 1, 90), ("Q", 2, 10), ("R", 1, 60), ("R", 2, 40), ("R", 3, 80)]
answer("nx-dbms-04-09-q04", len(ask("σ[n ≥ 2](γ[shop; count(*) → n](σ[amount > 45](sale)))", sale=("shop day amount", sale))))
pairs = {"A": ("γ[dept; sum(sal) → x](t)", "γ[dept; sum(sal) → x](π[dept, sal](t))"), "B": ("γ[dept; max(sal) → x](t)", "γ[dept; max(sal) → x](π[dept, sal](t))"),
         "C": ("σ[dept = 1](γ[dept; count(*) → n](t))", "γ[dept; count(*) → n](σ[dept = 1](t))"), "D": ("γ[dept; count(*) → n](t)", "γ[dept; count(sal) → n](t)")}
pay = [("id dept sal", [(i, rnd.randint(1, 2), rnd.choice([1, 2, 3, None])) for i in range(rnd.randint(1, 5))]) for _ in range(300)]
answer("nx-dbms-04-09-q05", choices(**{o: all(ask(a, t=t) == ask(b, t=t) for t in pay) for o, (a, b) in pairs.items()}))

all_answered("nx-dbms-04-")
