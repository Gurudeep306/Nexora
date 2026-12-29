"""The sample database of the course, and tables one can compute with. The same rows as client/src/motion/database/college.ts and the
SQL course's college.sql: tests/database-figures.test.js runs `python3 college.py --json` and compares."""
import json
import sys

COLUMNS = {
    "department": ("dept_id", "name", "building"),
    "teacher": ("teacher_id", "name", "dept_id", "salary", "head_id"),
    "student": ("roll", "name", "dept_id", "year", "cgpa"),
    "course": ("course_id", "title", "dept_id", "credits", "teacher_id"),
    "enrolled": ("roll", "course_id", "marks"),
    "prereq": ("course_id", "needs_id"),
}
ROWS = {
    "department": [("CS", "Computer Science", "Block A"), ("EE", "Electrical", "Block B"), ("ME", "Mechanical", "Block C"), ("CH", "Chemistry", "Block D")],
    "teacher": [("T1", "Meera", "CS", 90000, None), ("T2", "Arun", "CS", 70000, "T1"), ("T3", "Leela", "EE", 80000, None), ("T4", "John", "ME", 60000, None), ("T5", "Kabir", "CS", 70000, "T1")],
    "student": [(1, "Asha", "CS", 2, 9.1), (2, "Ravi", "CS", 2, 8.2), (3, "Nisha", "EE", 3, 8.2), (4, "Omar", "ME", 1, 6.9), (5, "Divya", "CS", 3, 9.4), (6, "Kiran", "EE", 2, 7.5), (7, "Ravi", "ME", 3, 7.1), (8, "Zoya", None, 1, 8.8)],
    "course": [("C1", "Databases", "CS", 4, "T1"), ("C2", "Networks", "CS", 3, "T2"), ("C3", "Algorithms", "CS", 4, "T1"), ("C4", "Circuits", "EE", 3, "T3"), ("C5", "Machines", "ME", 3, "T4"), ("C6", "Robotics", "ME", 2, None)],
    "enrolled": [(1, "C1", 88), (1, "C2", 75), (1, "C3", 91), (2, "C1", 64), (2, "C3", None), (3, "C1", 71), (3, "C4", 82), (4, "C5", 55), (5, "C1", 95), (5, "C2", 89), (5, "C3", 90), (6, "C4", 67)],
    "prereq": [("C1", "C3"), ("C2", "C3"), ("C5", "C4"), ("C6", "C5")],
}
KEYS = {"department": ["dept_id"], "teacher": ["teacher_id"], "student": ["roll"], "course": ["course_id"], "enrolled": ["roll", "course_id"], "prereq": ["course_id", "needs_id"]}
FOREIGN = [("teacher", "dept_id", "department"), ("teacher", "head_id", "teacher"), ("student", "dept_id", "department"), ("course", "dept_id", "department"), ("course", "teacher_id", "teacher"),
           ("enrolled", "roll", "student"), ("enrolled", "course_id", "course"), ("prereq", "course_id", "course"), ("prereq", "needs_id", "course")]


def rows(name):
    """The rows of a table as dictionaries."""
    return [dict(zip(COLUMNS[name], r)) for r in ROWS[name]]


# The database keeps its own rules: keys are unique and never empty, and every foreign key meets a row.
for table_, key_ in KEYS.items():
    ids = [tuple(r[k] for k in key_) for r in rows(table_)]
    assert len(set(ids)) == len(ids) and all(v is not None for i in ids for v in i), table_
for table_, column, other in FOREIGN:
    there = {r[KEYS[other][0]] for r in rows(other)}
    assert all(r[column] is None or r[column] in there for r in rows(table_)), (table_, column)

if __name__ == "__main__":
    print(json.dumps({"columns": COLUMNS, "rows": ROWS}) if "--json" in sys.argv else f"{sum(map(len, ROWS.values()))} rows in {len(ROWS)} tables keep every key and foreign key")
