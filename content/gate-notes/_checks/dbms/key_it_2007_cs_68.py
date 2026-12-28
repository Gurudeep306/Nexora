"""it-2007-cs-68: which rewriting of the query is legal, equal and cheap. The bank's key A was set without an official one.

branch(b-name, b-city, assets), account(a-num, b-name, bal), depositor(c-name, a-num). A selection may only name columns its table has.
"""
import itertools
import random

from dbmslib import key

BRANCH, ACCOUNT, DEPOSITOR = {"b-name", "b-city", "assets"}, {"a-num", "b-name", "bal"}, {"c-name", "a-num"}
# C selects on b-city inside account, D on b-city and bal inside depositor.
illegal = {"C": not {"b-city", "bal"} <= ACCOUNT, "D": not {"b-city", "bal"} <= DEPOSITOR}
assert illegal == {"C": True, "D": True}

rnd = random.Random(68)


def join(left, right):
    """Rows are dicts."""
    out = []
    for a, b in itertools.product(left, right):
        if all(a[c] == b[c] for c in a.keys() & b.keys()):
            out.append({**a, **b})
    return out


def agra(rows):
    return [r for r in rows if r["b-city"] == "Agra"]


def empty(rows):
    return [r for r in rows if r["bal"] == 0]


def names(rows):
    return {r["c-name"] for r in rows}


for _ in range(40):
    branch = [{"b-name": b, "b-city": rnd.choice(["Agra", "Pune", "Delhi", "Surat"]), "assets": b} for b in range(6)]
    account = [{"a-num": a, "b-name": rnd.randrange(6), "bal": rnd.choice([0, 0, 5])} for a in range(40)]
    depositor = [{"c-name": f"c{rnd.randrange(30)}", "a-num": a} for a in range(40)]
    asked = names(empty(agra(join(branch, join(account, depositor)))))
    a1 = join(agra(branch), account)
    a2 = empty(a1)
    b1 = join(empty(account), depositor)
    assert names(join(a2, depositor)) == asked == names(join(agra(branch), b1))
    # A joins depositor with the accounts of Agra that are empty; B joins it with the empty accounts of every city.
    assert len(a2) <= len(empty(account)) and len(join(a2, depositor)) <= len(b1)
key("it-2007-cs-68", "A")
print("it-2007-cs-68: C and D are no legal queries, A and B are equal, A keeps the smaller results")
