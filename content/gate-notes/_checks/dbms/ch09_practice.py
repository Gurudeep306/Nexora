"""The answers of chapter 9's own practice questions, worked out from the words of each question."""
from _lib_storage import Page, faults, lay, pool, worst_halvings
from _practice import all_answered, answer, choices, near

P = "nx-dbms-09-"
# ── disks-and-pages ─────────────────────────────────────────────────────────
near(P + "01-q01", 4 + 60000 / 15000 / 2 + 0.05)
answer(P + "01-q02", round(200 * (8 + 4 + 0.1) - (8 + 4 + 200 * 0.1)))


def one(seek=8, rpm=7200, rate=100, block=4096):
    return seek + 30000 / rpm + block / (rate * 1000)


ways = {"A": one(rate=200), "B": one(block=2048), "C": one(rpm=14400), "D": one(block=8192)}
answer(P + "01-q03", min(ways, key=ways.get))
answer(P + "01-q04", choices(A=one() > 1, B=False, C=one(block=8192) >= 2 * one(), D=True))
whole = next(b for b in (1, 2, 4, 8) if 99_999 <= 2 ** (8 * b - 1) - 1)
answer(P + "01-q05", 50_000 * (len("-99999") - whole))
holds = {"A": 2**8 - 1, "B": 2**15 - 1, "C": 2**16 - 1, "D": 2**31 - 1}
answer(P + "01-q06", min((o for o, m in holds.items() if m >= 60_000), key=holds.get))

# ── records-in-blocks ───────────────────────────────────────────────────────
answer(P + "02-q01", lay(45_000, 120, 2048))
answer(P + "02-q02", max(r for r in range(1, 200) if lay(6000, r, 1024) <= 500))
answer(P + "02-q03", choices(A=1000 % 400 == 200, B=lay(5, 400, 1000, True) == 2, C=False, D=lay(1000, 400, 1000) - lay(1000, 400, 1000, True) == 100))
page = Page(2048, 48, 6)
n = 0
while page.add(f"r{n}", 74) is not None:
    n += 1
answer(P + "02-q04", n)
page = Page(200, 10, 5)
for name in "ABC":
    page.add(name, 30)
before = [page.begins(i) for i in range(3)]
page.drop(1)
page.press()
assert [page.begins(0), page.begins(2)] == [before[0], before[2] + 30] and page.slots == ["A", None, "C"]
answer(P + "02-q05", "B")
answer(P + "02-q06", {25: "A", 40: "B", 90: "C", 95: "D"}[30 + 40 + 25 - 5])

# ── file-organisations ──────────────────────────────────────────────────────
answer(P + "03-q01", "A")
answer(P + "03-q02", 50 * 400 + 1000 * 2)
answer(P + "03-q03", choices(A=True, B=False, C=False, D=True))
answer(P + "03-q04", worst_halvings(lay(60_000, 150, 1024)))
answer(P + "03-q05", worst_halvings(2000) + 250 // 10 - 1)
answer(P + "03-q06", max(b for b in range(1, 1000) if worst_halvings(b) <= 7) * 12)

# ── buffer-manager ──────────────────────────────────────────────────────────
answer(P + "04-q01", faults("1 2 3 4 2 5 1 2 3".split(), 4, "LRU"))
answer(P + "04-q02", sum(pool(["read A", "change B", "change C", "read A", "read B"], 2)))
answer(P + "04-q03", choices(A=True, B=False, C=False, D=True))
answer(P + "04-q04", faults(list(range(30)) * 10, 29, "LRU"))
five = list(range(5)) * 6
answer(P + "04-q05", choices(A=faults(five, 5, "LRU") == 5, B=faults(five, 4, "LRU") == len(five), C=faults(five, 4, "FIFO") == len(five), D=faults(five, 4, "MRU") == len(five)))

all_answered(P)
