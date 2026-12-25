"""Every db PYQ that is not on SQL is assigned to exactly one problem category in docs/gate/dbms/OUTLINE.md.

Fails if a db question in src/gate/questions.json is missing from the outline, appears in two
places, or if a table names an id that is not a db PYQ of this course. Also checks each lesson's "PYQs: N" line,
the chapter table, and that lesson slugs are unique (the reader needs unique ids in a subject).
"""
import json
import pathlib
import re

ROOT = pathlib.Path.cwd()
OUTLINE = ROOT / "docs" / "gate" / "dbms" / "OUTLINE.md"
BANK = ROOT / "src" / "gate" / "questions.json"

# Filed under SQL in the bank, but about foreign keys and what an update may break: taught in chapter 3. The rest belongs to the SQL course.
KEYS_NOT_SQL = {"cse-2005-cs-76", "cse-2001-a-50", "it-2004-it-78"}
db = {q["id"]: q for q in json.loads(BANK.read_text())["questions"] if q["subject"] == "db" and (q["topic"] != "sql" or q["id"] in KEYS_NOT_SQL)}
chapters, stated, where, lessons = {}, {}, {}, {}
lesson = None
for line in OUTLINE.read_text().splitlines():
    m = re.match(r"^\| (\d+) \| [^|]+ \| `([a-z0-9-]+)` \| [^|]+ \| (\d+) \| (\d+) \| (\d+) \| (\d+) \|$", line)
    if m:
        chapters[int(m.group(1))] = tuple(int(m.group(k)) for k in (3, 4, 5, 6))
        continue
    m = re.match(r"^### dbms-(\d\d)-(\d\d)-([a-z0-9-]+) · ", line)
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
            assert qid in db, f"{lesson}: {qid} is not a db PYQ of this course"
            assert qid not in where, f"{qid} is under both {where[qid]} and {lesson}"
            where[qid] = lesson

missing = sorted(db.keys() - where.keys())
assert not missing, f"{len(missing)} unassigned db PYQs: {missing}"
for slug in lessons:
    n = sum(1 for v in where.values() if v == slug)
    assert stated.get(slug) == n, f"{slug}: says {stated.get(slug)} PYQs, the table has {n}"
for c, row in chapters.items():
    mine = [s for s, v in lessons.items() if v["chapter"] == c]
    ids = [i for i, s in where.items() if s in mine]
    got = (len(mine), sum(lessons[s]["categories"] for s in mine), len(ids), sum(db[i]["year"] >= 2016 for i in ids))
    assert got == row, f"chapter {c}: the table says {row}, the outline has {got}"
print(f"{len(where)} db PYQs assigned across {len(lessons)} lessons; unassigned: 0")
