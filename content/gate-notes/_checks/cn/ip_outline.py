"""docs/gate/cn/parts/ip-and-support.md places each of its past questions exactly once, and its table counts are right."""
import json
import pathlib
import re

text = pathlib.Path("docs/gate/cn/parts/ip-and-support.md").read_text(encoding="utf-8")
bank = json.loads(pathlib.Path("src/gate/questions.json").read_text(encoding="utf-8"))["questions"]
mine = {q["id"] for q in bank if q["subject"] == "cn" and q["topic"] in ("ip", "support")} | {"cse-2021-1-cs-8"}
where, categories, lesson, table = {}, {}, None, False
for line in text.splitlines():
    if line.startswith("## "):
        m = re.match(r"## (P\d) · ", line)
        lesson = m and m.group(1)
    if line.startswith("| Category "):
        table = True
    elif not line.startswith("|"):
        table = False
    elif table and lesson and not line.startswith("|--"):
        categories[lesson] = categories.get(lesson, 0) + 1
        for q in re.findall(r"`((?:cse|it)-\d{4}-[a-z0-9-]+)`(?!\*)", line):
            assert q in mine, f"{q} is not of this part"
            assert q not in where, f"{q} is under {where[q]} and {lesson}"
            where[q] = lesson
assert not mine - where.keys(), f"not placed: {sorted(mine - where.keys())}"
rows = re.findall(r"^\| (P\d) \| [^|]+ \| (\d+) \| (\d+) \|$", text, re.M)
assert len(rows) == 9
for p, c, n in rows:
    got = categories[p], sum(v == p for v in where.values())
    assert got == (int(c), int(n)), f"{p}: the table says {c}, {n}, the lesson has {got}"
print(f"{len(where)} past questions in {len(rows)} lessons and {sum(categories.values())} categories")
