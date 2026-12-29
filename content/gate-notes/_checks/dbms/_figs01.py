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
add("sink", "intro/sink", "One question on three levels", "The conductor of train 29101 wants to know who sits in C1-13.", wide=True)
add("place", "intro/sort", "Your turn: put them on their level", ask="On which level does each of these live?", options=["external", "conceptual", "internal"], items=[
    {"name": "The conductor’s list of seats", "is": "external", "why": "it is a view: what one kind of user sees."},
    {"name": "The table booking and its key", "is": "conceptual", "why": "it says what is stored, not how."},
    {"name": "An index on pnr", "is": "internal", "why": "it only makes finding faster. No answer changes."},
    {"name": "A rule: every fare is above 0", "is": "conceptual", "why": "it is about the data itself, for all users."},
    {"name": "Block 1 holds the rows 3 and 4", "is": "internal", "why": "it says where rows lie on the disk."},
])
add("change", "intro/change", "A change on Friday, the same list on Monday?", "Say which mapping must be rewritten before you go on.", wide=True, goals=[
    {"ask": "Find a change of the tables that the conductor never notices.", "wants": "both", "why": "Splitting loses nothing: a join gives the old rows back, so one new rule for the view is enough."},
    {"ask": "Find the change that no mapping can hide.", "wants": "break", "why": "A view shows stored facts in another form. What is deleted cannot be shown."}])
add("ex-new-disk", "intro/shift", "The files move to a faster disk", shifts=[dict(name="Files on a new disk", level=2, before="files on disk 1", after="files on disk 2", map="It is told the new place of each file.", still="No table changed, and no program ever knew the disk.")])
add("ex-rename", "intro/shift", "A column gets a new name", shifts=[dict(name="cgpa becomes grade", level=1, before="student(…, cgpa)", after="student(…, grade)", map="The view says: show grade under the name cgpa.", still="Programs that ask the view still ask for cgpa, and get it.")])
BOOK, BC = [[4101, 29101, "Asha", 540], [4102, 29205, "Asha", 1180], [4104, 29101, "Ravi", 540]], "pnr train_no name paid"
add("ex-two-views", "intro/rows", "Two views of one table", steps=[
    step("One table is stored", "To keep the picture small, it has the name and the money in it.", sheet("sold", BC, BOOK)),
    step("The conductor’s view", "Only train 29101, and no money. The rows are taken from the table when somebody asks.", sheet("sold", BC, BOOK, seen="4101 4104"), sheet("conductor", "pnr name", [[4101, "Asha"], [4104, "Ravi"]], now="4101 4104")),
    step("The cashier’s view", "Another window on the same table: all trains, but no names.", sheet("sold", BC, BOOK, seen="4101 4102 4104"), sheet("conductor", "pnr name", [[4101, "Asha"], [4104, "Ravi"]]), sheet("cashier", "pnr paid", [[4101, 540], [4102, 1180], [4104, 540]], now="4101 4102 4104"), result="2 external schemas, 1 conceptual"),
])
FILE, FC = [[4101, 29101, "CNF"], [4102, 29205, "CNF"], [4104, 29101, "CNF"]], "pnr train_no status"
BYTRAIN = sorted(FILE, key=lambda r: r[1])
add("ex-reorder", "intro/rows", "The rows are stored in another order", steps=[
    step("Sorted by pnr", "This is how the file lies on the disk.", sheet("file", FC, FILE)),
    step("Grouped by train", "The administrator changes the file, because most questions ask for one train.", sheet("file", FC, BYTRAIN, now="4104")),
    step("The same table", "A table has no order. “Which bookings are for 29101?” has the same answer as before.", sheet("file", FC, BYTRAIN), sheet("answer", FC, [r for r in FILE if r[1] == 29101], done="4101 4104"), result="only the internal schema changed"),
])

# ── journey: no lesson of this chapter uses it; it waits for “the life of a query” in the extra chapters ───────────────────────────────────────────────────────────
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

if __name__ == "__main__":
    FIGS.write()
