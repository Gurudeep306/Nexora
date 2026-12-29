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
add("seat", "intro/seat", "One seat, two counters", "Read from top to bottom: what stands higher happened earlier.", wide=True)
add("files", "intro/files", "Three more ways to lose a fact", "Choose what happens. The last step always shows the same moment in a database.", wide=True)
add("models", "intro/models", "The same facts in three models", "Ask both questions in each model.", wide=True)

add("ex-spelling", "intro/rows", "One passenger, two spellings", steps=[
    step("Two files, two typists", "The booking counter wrote Ravi Kumar, the refund desk wrote R. Kumar. It is one passenger.", sheet("booking", "name pnr", [["Ravi Kumar", 4113]], ids=["R"]), sheet("refund", "name amount", [["R. Kumar", 310]], ids=["R"])),
    step("Was the money sent back?", "The program looks for Ravi Kumar in the refund file and finds nobody.", sheet("booking", "name pnr", [["Ravi Kumar", 4113]], ids=["R"], now="R"), sheet("refund", "name amount", [["R. Kumar", 310]], ids=["R"], bad="R.name"), result="no refund? wrong"),
    step("One name, and a number", "The name stands once. The other tables hold only the number, which nobody spells in two ways.", sheet("passenger", "pid name", [[2, "Ravi Kumar"]], id="booking", now="2.pid"), sheet("payment", "pid amount", [[2, -310]], id="refund", now="2.pid"), result="310 sent back"),
])
OLD, NEW = ["Asha", "Delhi", 540], ["Asha", "90000", "Delhi", 540]
add("ex-layout", "intro/rows", "A new field in the file", steps=[
    step("The program knows the places", "It was written for this file: the third field is the amount to pay.", sheet("file", "f1 f2 f3", [OLD], ids=["r"], now="r.f3"), result="amount = 540"),
    step("Someone adds the phone", "The new field goes in after the name. All fields behind it move by one.", sheet("file", "f1 f2 f3 f4", [NEW], ids=["r"], now="r.f2")),
    step("The old program runs", "It still reads the third field, and gets a city where it wants money.", sheet("file", "f1 f2 f3 f4", [NEW], ids=["r"], bad="r.f3"), result="amount = Delhi"),
    step("With a DBMS", "The program asks for amount by its name. Where amount is stored is looked up at that moment.", sheet("booking", "name phone city amount", [NEW], id="file", ids=["r"], now="r.amount"), result="amount = 540"),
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

if __name__ == "__main__":
    FIGS.write()
