"""The figures of chapter 1. Run `python3 content/gate-notes/_checks/dbms/_figs01.py` after a change."""
from _figs import Figures

FIGS = Figures("01")
add = FIGS.add


def sheet(name, cols, rows, **marks):
    """One small table of a step; marks name rows ("Asha") or cells ("Asha.city"), separated by blanks."""
    return {"name": name, "cols": cols.split(), "rows": rows, **{k: v if k == "id" or isinstance(v, list) else v.split() for k, v in marks.items()}}


def step(title, why, *tables, result=None, arrows=None):
    return {"title": title, "why": why, **({"result": result} if result else {}), "tables": list(tables), **({"arrows": arrows} if arrows else {})}


# ── files-to-databases ──────────────────────────────────────────────────────
add("middle", "intro/middle", "From three files to one keeper", "Look at step 2 and step 3: two different kinds of trouble.")
add("files", "intro/files", "Four ways to lose a fact", "Choose what happens. The last step always shows the same moment in a database.", wide=True)
add("models", "intro/models", "The same facts in three models", "Ask both questions in each model.", wide=True)

F, L = "name class", "name books"
add("ex-spelling", "intro/rows", "One student, two spellings", steps=[
    step("Two files, two typists", "The office wrote S. Kumar, the library wrote Suresh Kumar. It is one student.", sheet("office", F, [["S. Kumar", "CS-2"]], ids=["S"]), sheet("library", L, [["Suresh Kumar", 3]], ids=["S"])),
    step("Who may graduate?", "The program looks for S. Kumar in the library file and finds nobody.", sheet("office", F, [["S. Kumar", "CS-2"]], ids=["S"], now="S"), sheet("library", L, [["Suresh Kumar", 3]], ids=["S"], bad="S.name"), result="0 books? wrong"),
    step("One name, and a number", "The name stands once. The library stores only the roll number, which nobody spells in two ways.", sheet("student", "roll name", [[7, "Suresh Kumar"]], id="office", now="7.roll"), sheet("loans", "roll books", [[7, 3]], id="library", now="7.roll"), result="3 books"),
])
add("ex-seat", "intro/rows", "The last seat", steps=[
    step("One seat is left", "Two students open the page at the same moment.", sheet("course", "title free", [["Robotics", 1]]), sheet("screens", "who sees", [["Asha", "?"], ["Omar", "?"]])),
    step("Both read", "Both programs read the same number: 1 is more than 0, so go on.", sheet("course", "title free", [["Robotics", 1]], seen="Robotics.free"), sheet("screens", "who sees", [["Asha", 1], ["Omar", 1]], now="Asha.sees Omar.sees")),
    step("Asha books", "1 − 1 = 0 is written, and a mail confirms the seat.", sheet("course", "title free", [["Robotics", 0]], now="Robotics.free"), sheet("screens", "who sees", [["Asha", "booked"], ["Omar", 1]], done="Asha")),
    step("Omar books too", "Omar’s program does not look again. It also writes 1 − 1 = 0.", sheet("course", "title free", [["Robotics", 0]], bad="Robotics.free"), sheet("screens", "who sees", [["Asha", "booked"], ["Omar", "booked"]], bad="Omar"), result="2 people on 1 seat"),
])
OLD, NEW = ["Asha", "Pune", 500], ["Asha", "98450", "Pune", 500]
add("ex-layout", "intro/rows", "A new field in the file", steps=[
    step("The program knows the places", "It was written for this file: the third field is the money that is due.", sheet("file", "f1 f2 f3", [OLD], ids=["r"], now="r.f3"), result="due = 500"),
    step("Someone adds the phone", "The new field goes in after the name. All fields behind it move by one.", sheet("file", "f1 f2 f3 f4", [NEW], ids=["r"], now="r.f2")),
    step("The old program runs", "It still reads the third field, and gets a city where it wants money.", sheet("file", "f1 f2 f3 f4", [NEW], ids=["r"], bad="r.f3"), result="due = Pune"),
    step("With a DBMS", "The program asks for due by its name. Where due is stored is looked up at that moment.", sheet("student", "name phone city due", [NEW], id="file", ids=["r"], now="r.due"), result="due = 500"),
])
add("ex-folders", "intro/rows", "One report, two folders", steps=[
    step("A tree of folders", "The report belongs to the project and to the course. In a tree it can hang in one folder only.", sheet("project", "file size", [["report", "v1"]]), sheet("course", "file size", [])),
    step("So it is copied", "Now both folders have it.", sheet("project", "file size", [["report", "v1"]]), sheet("course", "file size", [["report", "v1"]], now="report"), result="2 copies"),
    step("One copy is changed", "Which one is right? The tree does not say.", sheet("project", "file size", [["report", "v2"]], now="report"), sheet("course", "file size", [["report", "v1"]], bad="report")),
    step("A shortcut instead", "The second folder keeps only a pointer to the file. Hierarchical databases call this a virtual record.", sheet("project", "file size", [["report", "v2"]]), sheet("course", "file size", [["report", "see project"]], done="report"), result="1 copy, 1 pointer"),
])
TAKES = {"S1": ["C1", "C2"], "S2": ["C1", "C2", "C3"], "S3": ["C1"], "S4": ["C3"]}
LINKS = [(s, c) for s, cs in TAKES.items() for c in cs]
add("ex-tree", "intro/rows", "Counting the records of a tree", steps=[
    step("Four students on top", "They are the roots. Each is stored once.", sheet("roots", "student", [[s] for s in TAKES], now=" ".join(TAKES)), result="4 records"),
    step("A child for each course taken", "Every line of the diagram brings one record of a course with it.", sheet("roots", "student", [[s] for s in TAKES]), sheet("children", "under course", LINKS, ids=[s + c for s, c in LINKS], now=" ".join(s + c for s, c in LINKS)), result="4 + 7 = 11 records"),
    step("Only three are different", "C1 stands three times, C2 and C3 twice. All beyond the first are copies.", sheet("roots", "student", [[s] for s in TAKES]), sheet("children", "under course", LINKS, ids=[s + c for s, c in LINKS], bad=" ".join(s + c for i, (s, c) in enumerate(LINKS) if c in [x for _, x in LINKS[:i]])), result="7 − 3 = 4 copies"),
])
# ── three-levels ────────────────────────────────────────────────────────────
add("sink", "intro/sink", "One question on three levels", "The guard at the gate wants to know where Nisha’s building is.", wide=True)
add("place", "intro/sort", "Your turn: put them on their level", ask="On which level does each of these live?", options=["external", "conceptual", "internal"], items=[
    {"name": "A view with name and building", "is": "external", "why": "it is what one kind of user sees."},
    {"name": "The table student and its key", "is": "conceptual", "why": "it says what is stored, not how."},
    {"name": "An index on roll", "is": "internal", "why": "it only makes finding faster. No answer changes."},
    {"name": "A rule: marks from 0 to 100", "is": "conceptual", "why": "it is about the data itself, for all users."},
    {"name": "Block 1 holds the rows 3 and 4", "is": "internal", "why": "it says where rows lie on the disk."},
])
INDEX = dict(name="A new index", level=2, before="one plain file", after="file and an index", map="It now knows a second way to the rows.", still="The tables have the same columns and rows, so views and programs are untouched. Only the speed changes.")
SPLIT = dict(name="A table is split", level=1, before="student with address", after="student, address", map="The view now joins the two new tables. Its columns stay the same.", still="Programs that read the view notice nothing.")
DROP = dict(name="A column is dropped", level=1, before="student with phone", after="student, no phone", map="", still="", breaks="The phone is gone. No rewritten mapping can bring it back, so each program that shows it must change.")
add("shift", "intro/shift", "A change, and how far it is felt", "Choose a change. See which mapping is rewritten.", shifts=[INDEX, SPLIT, DROP])
add("ex-new-disk", "intro/shift", "The files move to a faster disk", shifts=[dict(name="Files on a new disk", level=2, before="files on disk 1", after="files on disk 2", map="It is told the new place of each file.", still="No table changed, and no program ever knew the disk.")])
add("ex-rename", "intro/shift", "A column gets a new name", shifts=[dict(name="cgpa becomes grade", level=1, before="student(…, cgpa)", after="student(…, grade)", map="The view says: show grade under the name cgpa.", still="Programs that ask the view still ask for cgpa, and get it.")])
B = "roll name dept"
STUD = [[1, "Asha", "CS"], [2, "Ravi", "CS"], [3, "Nisha", "EE"]]
add("ex-two-views", "intro/rows", "Two views of one table", steps=[
    step("One table is stored", "It stands on the conceptual level, once.", sheet("student", "roll name dept cgpa", [[1, "Asha", "CS", 9.1], [3, "Nisha", "EE", 8.2]])),
    step("The library’s view", "Three columns and no marks. The rows are taken from the table when somebody asks.", sheet("student", "roll name dept cgpa", [[1, "Asha", "CS", 9.1], [3, "Nisha", "EE", 8.2]], seen="1 3"), sheet("library", B, [[1, "Asha", "CS"], [3, "Nisha", "EE"]], now="1 3")),
    step("The CS office’s view", "Another window on the same rows: only CS, but with marks.", sheet("student", "roll name dept cgpa", [[1, "Asha", "CS", 9.1], [3, "Nisha", "EE", 8.2]], seen="1"), sheet("library", B, [[1, "Asha", "CS"], [3, "Nisha", "EE"]]), sheet("cs", "roll name cgpa", [[1, "Asha", 9.1]], now="1"), result="2 external schemas, 1 conceptual"),
])
add("ex-reorder", "intro/rows", "The rows are stored in another order", steps=[
    step("Sorted by roll", "This is how the file lies on the disk.", sheet("file", B, STUD)),
    step("Grouped by department", "The administrator changes the file, because most questions ask for one department.", sheet("file", B, sorted(STUD, key=lambda r: (r[2], r[1]), reverse=True), now="3")),
    step("The same table", "A table has no order. The question “which students are in CS?” has the same answer as before.", sheet("file", B, sorted(STUD, key=lambda r: (r[2], r[1]), reverse=True)), sheet("answer", B, [r for r in STUD if r[2] == "CS"], done="1 2"), result="only the internal schema changed"),
])

# ── inside-a-dbms ───────────────────────────────────────────────────────────
def stop(at, title, why, carry, notes=None, via=None, result=None):
    return {"at": at, "title": title, "why": why, "carry": carry, **({"notes": notes} if notes else {}), **({"via": via} if via else {}), **({"result": result} if result else {})}


QUERY = dict(name="A question", stops=[
    stop("user", "You ask", "Which students are in CS? You say what you want, not how to find it.", "SQL"),
    stop("parser", "Is it a sentence?", "The parser checks the grammar and cuts the text into a tree.", "SQL"),
    stop("catalog", "Do the names exist?", "The catalog is the table about the tables: names, columns, types, indexes, rights.", "names?", {"catalog": "student: yes"}),
    stop("opt", "Many ways, one answer", "Read all rows, or use an index? The optimiser estimates each way and takes the cheapest.", "plan", {"opt": "by index"}, via=["parser"]),
    stop("exec", "The plan runs", "The executor asks for one row after another. It never touches the disk itself.", "next row"),
    stop("buffer", "Is the block in memory?", "The buffer manager looks among the blocks it holds. This one is missing.", "block 0?", {"buffer": "missing"}),
    stop("disk", "One block is read", "The slowest step of the whole way. A block comes with all its rows.", "block 0", {"buffer": ""}),
    stop("user", "The answer", "Block to buffer, rows to the executor, result to you. Ask again, and the block is there already.", "rows", {"buffer": "block 0"}, via=["buffer", "exec", "opt", "parser"], result="Asha, Ravi, Divya"),
])
UPDATE = dict(name="A change", stops=[
    stop("user", "You change a mark", "Roll 4 gets 58 in place of 55.", "SQL"),
    stop("exec", "The same way in", "Parser, catalog and optimiser work as before. A change has to find its row too.", "plan", via=["parser", "opt"]),
    stop("locks", "First a lock", "Nobody else may write this row until the change is finished.", "lock row 4", {"locks": "row 4: yours"}),
    stop("buffer", "The block in memory", "The block is read if needed. Then the mark changes, in memory only.", "58", {"buffer": "58"}, via=["exec"]),
    stop("log", "Written down first", "The old and the new value go to the log before the block may go to the disk.", "55 → 58", {"log": "55 → 58"}),
    stop("user", "Done", "You get your answer as soon as the log is safe. The block itself is written later.", "done", {"locks": ""}, via=["buffer", "exec", "opt", "parser"], result="committed"),
])
CRASH = dict(name="A crash", stops=[
    stop("buffer", "58 is only in memory", "The change is committed, but the block on the disk still says 55.", "58", {"buffer": "58", "log": "55 → 58", "disk": "55"}),
    stop("disk", "The power fails", "Memory is empty after the restart. The disk has the old mark.", "?", {"buffer": "", "disk": "55"}, result="is 58 lost?"),
    stop("log", "The log remembers", "It was written before you got your answer. It names the old and the new value.", "55 → 58", via=["buffer"]),
    stop("buffer", "Done again", "The block is read and the logged change is repeated.", "58", {"buffer": "58"}),
    stop("disk", "Nothing is missing", "A committed change survives, because the log came first.", "58", {"disk": "58"}, result="58"),
])
add("journey", "intro/journey", "Three trips through a DBMS", "Follow the question first. Then change something, then pull the plug.", wide=True, trips=[QUERY, UPDATE, CRASH])
add("ex-typo", "intro/journey", "A wrong column name", trips=[dict(name="A wrong name", stops=[
    stop("user", "A typing mistake", "The question asks for the column rol of student.", "rol"),
    stop("parser", "The grammar is fine", "It is a well-formed sentence: the parser can cut it up.", "rol"),
    stop("catalog", "No such column", "The catalog lists roll, name, dept_id, year and cgpa. There is no rol.", "rol?", {"catalog": "no rol"}),
    stop("user", "An error comes back", "The optimiser, the executor and the disk never heard of it.", "error", via=["parser"], result="0 blocks read"),
])])
add("ex-twice", "intro/journey", "The same question twice", trips=[dict(name="Twice", stops=[
    stop("exec", "First time", "The executor wants a row of block 0.", "row 1"),
    stop("disk", "Not in memory", "The buffer manager fetches the block.", "block 0", via=["buffer"], result="1 disk read"),
    stop("exec", "The row goes back", "The block stays in the buffer.", "row 1", {"buffer": "block 0"}, via=["buffer"]),
    stop("buffer", "Second time", "The same block is wanted, and it is there.", "row 1"),
    stop("exec", "No disk at all", "This is why the second run of a question is often much faster.", "row 1", result="still 1 disk read"),
])])
add("kinds", "intro/kinds", "What does the order change?", "Look at the database afterwards, not at the words.", orders=[
    dict(text="make a table for clubs", kind="DDL", where="catalog", why="A new table is a new entry in the catalog. No row of data exists yet."),
    dict(text="add the chess club", kind="DML", where="data", why="One more row. The catalog is as before."),
    dict(text="list all clubs", kind="query", where="nothing", why="Reading belongs to the DML too, although nothing is different afterwards."),
    dict(text="let the clerk read clubs", kind="DCL", where="rights", why="Who may do what is stored as well, beside the tables."),
    dict(text="add a column for the fee", kind="DDL", where="catalog", why="The form of the table changes, so its entry in the catalog does."),
])
add("jobs", "intro/sort", "Your turn: who does it?", ask="Which part does this job?", options=["optimiser", "buffer manager", "log", "catalog"], items=[
    {"name": "Choose between two indexes", "is": "optimiser", "why": "a choice between ways is a plan."},
    {"name": "Keep a block for the next reader", "is": "buffer manager", "why": "blocks in memory are its business."},
    {"name": "Know the type of a column", "is": "catalog", "why": "data about tables is in the catalog."},
    {"name": "Take back half a transfer", "is": "log", "why": "only the log still knows the old value."},
])
add("ex-empty", "intro/kinds", "Three ways to lose the clubs", orders=[
    dict(text="delete the chess club", kind="DML", where="data", why="One row goes."),
    dict(text="delete all rows", kind="DML", where="data", why="The table is empty, but it is still there, with its columns."),
    dict(text="remove the table", kind="DDL", where="catalog", why="Now the entry in the catalog is gone too, and with it all rows."),
])
add("ex-who", "intro/sort", "Who gives this order?", ask="Who usually does this?", options=["end user", "programmer", "administrator"], items=[
    {"name": "Pay a bill on the phone", "is": "end user", "why": "somebody who only uses a finished program."},
    {"name": "Write the program behind the button", "is": "programmer", "why": "an application programmer puts queries into programs."},
    {"name": "Give the clerk a right", "is": "administrator", "why": "rights and storage are the work of the DBA."},
])

if __name__ == "__main__":
    FIGS.write()
