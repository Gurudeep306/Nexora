"""Every SQL PYQ is assigned to exactly one problem category in docs/gate/sql/OUTLINE.md.

Three questions about references belong to the DBMS course. Fails if another db/sql question in src/gate/questions.json is missing from the outline, appears in two
places, or if a table names an id that is not an SQL PYQ. Also checks each lesson's "PYQs: N" line,
the chapter table, and that lesson slugs are unique (the reader needs unique ids in a subject).
"""
import json
import pathlib
import re

ROOT = pathlib.Path.cwd()
OUTLINE = ROOT / "docs" / "gate" / "sql" / "OUTLINE.md"
BANK = ROOT / "src" / "gate" / "questions.json"

DBMS = {"cse-2001-a-50", "cse-2005-cs-76", "it-2004-it-78"}
sql = {q["id"]: q for q in json.loads(BANK.read_text())["questions"] if (q["subject"], q["topic"]) == ("db", "sql") and q["id"] not in DBMS}
chapters, stated, where, lessons = {}, {}, {}, {}
lesson = None
for line in OUTLINE.read_text().splitlines():
    m = re.match(r"^\| (\d+) \| [^|]+ \| `([a-z0-9-]+)` \| [^|]+ \| (\d+) \| (\d+) \| (\d+) \| (\d+) \|$", line)
    if m:
        chapters[int(m.group(1))] = tuple(int(m.group(k)) for k in (3, 4, 5, 6))
        continue
    m = re.match(r"^### sql-(\d\d)-(\d\d)-([a-z0-9-]+) · ", line)
    if m:
        lesson = m.group(3)
        assert lesson not in lessons, f"lesson slug {lesson} is used twice"
        lessons[lesson] = {"chapter": int(m.group(1)), "categories": 0}
        continue
    m = re.match(r"^- PYQs: (\d+)$", line)
    if m:
        stated[lesson] = int(m.group(1))
        continue
    if lesson and line.startswith("| ") and not line.startswith("| Category "):
        lessons[lesson]["categories"] += 1
        for qid in re.findall(r"`((?:cse|it)-\d{4}[a-z0-9-]+)`", line):
            assert qid in sql, f"{lesson}: {qid} is not an SQL PYQ of this course"
            assert qid not in where, f"{qid} is under both {where[qid]} and {lesson}"
            where[qid] = lesson

missing = sorted(sql.keys() - where.keys())
assert not missing, f"{len(missing)} unassigned SQL PYQs: {missing}"
for slug in lessons:
    n = sum(1 for v in where.values() if v == slug)
    assert stated.get(slug) == n, f"{slug}: says {stated.get(slug)} PYQs, the table has {n}"
for c, row in chapters.items():
    mine = [s for s, v in lessons.items() if v["chapter"] == c]
    ids = [i for i, s in where.items() if s in mine]
    got = (len(mine), sum(lessons[s]["categories"] for s in mine), len(ids), sum(sql[i]["year"] >= 2016 for i in ids))
    assert got == row, f"chapter {c}: the table says {row}, the outline has {got}"
print(f"{len(where)} SQL PYQs assigned across {len(lessons)} lessons; unassigned: 0")
