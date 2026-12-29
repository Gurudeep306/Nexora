"""The answers of chapter 1's own practice questions, worked out from the words of each question."""
from _practice import BANK, all_answered, answer, choices

HELPS = {"copies that disagree": "one place", "writers at once": "locks", "half a change": "log", "a broken rule": "constraints"}


def letter(qid, word):
    """The one option that holds this word."""
    found = [o["l"] for o in BANK[qid]["options"] if word in o["t"].lower()]
    assert len(found) == 1, (qid, word, found)
    return found[0]


# ── files-to-databases ──────────────────────────────────────────────────────
def lost_update(value, *changes):
    """Everybody reads first, then everybody writes."""
    seen = [value for _ in changes]
    for old, change in zip(seen, changes):
        value = change(old)
    return value


assert lost_update(1, lambda n: n - 1, lambda n: n - 1) == 0 != 1 - 2  # two bookings, one seat less
answer("nx-dbms-01-01-q01", letter("nx-dbms-01-01-q01", "concurrent"))
answer("nx-dbms-01-01-q02", choices(A="log" in HELPS.values(), B="constraints" in HELPS.values(), C="spelling" in HELPS.values(), D="locks" in HELPS.values()))
answer("nx-dbms-01-01-q03", letter("nx-dbms-01-01-q03", "postgresql is the dbms"))
# 5 doctors, 8 patients with at least one doctor each, 12 pairs: a tree holds one patient record for each pair.
answer("nx-dbms-01-01-q04", 12 - 8)
OWNERS = {"hierarchical": 1, "network": 2}
answer("nx-dbms-01-01-q05", choices(A=OWNERS["network"] > 1, B=False, C=OWNERS["hierarchical"] == 1, D=True))

# ── three-levels: what a query can notice decides the level ─────────────────
LEVEL = {"file": "internal", "index": "internal", "key": "conceptual", "view": "external", "table": "conceptual"}
answer("nx-dbms-01-02-q01", choices(**{k: LEVEL[x] == "internal" for k, x in zip("ABCD", ("file", "key", "index", "view"))}))
answer("nx-dbms-01-02-q02", letter("nx-dbms-01-02-q02", "5, 1, 1"))

article = [dict(id=1, title="Rain", text="It rained.", fee=300), dict(id=2, title="Sun", text="It shone.", fee=200)]
split_a, split_f = [{k: v for k, v in r.items() if k != "fee"} for r in article], {r["id"]: r["fee"] for r in article}
site = lambda rows: [(r["title"], r["text"]) for r in rows]  # noqa: E731
assert site(article) == site(split_a) and "fee" not in split_a[0]  # the old rule of the website still works, that of the accounts does not
assert [(r["title"], split_f[r["id"]]) for r in split_a] == [(r["title"], r["fee"]) for r in article]
ITEM = [dict(no=1, name="pen", price=5), dict(no=2, name="bag", price=900)]
assert {tuple(r.items()) for r in ITEM} == {tuple(r.items()) for r in sorted(ITEM, key=lambda r: -r["price"])}
answer("nx-dbms-01-02-q03", choices(A=True, B=True, C=False, D=False))
answer("nx-dbms-01-02-q04", letter("nx-dbms-01-02-q04", "accounts office"))
answer("nx-dbms-01-02-q05", letter("nx-dbms-01-02-q05", "physical"))

all_answered("nx-dbms-01-")
