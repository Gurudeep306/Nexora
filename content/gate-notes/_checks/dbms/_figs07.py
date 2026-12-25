"""The figures of chapter 7. Run `python3 content/gate-notes/_checks/dbms/_figs07.py` after a change."""
from _figs import Figures

FIGS = Figures("07")
add = FIGS.add

# ── closure ─────────────────────────────────────────────────────────────────
FORM = dict(schema="roll, name, dept, building, course, marks", fds="roll -> name, dept; dept -> building; roll, course -> marks")
add("form", "dependencies/closure", "A form that fills itself", "Start with roll and course, then with the department alone.", wide=True, from_=["roll, course", "roll", "dept"], **FORM)
add("agree", "dependencies/agree", "Two rows with the same roll number", "A question mark is a value that nothing has fixed yet.", wide=True, cols=["roll", "name", "dept", "building", "course", "marks"], fds=FORM["fds"], from_="roll",
    one=[1, "Asha", "CS", "Block A", "C1", 88], other=[1, "Asha", "CS", "Block A", "C2", 75])
add("follow", "dependencies/closure", "Does it give E?", "Then try AB. Which arrow is missing there?", schema="ABCDE", fds="D -> E; BC -> D; A -> B", from_=["AC", "AB"], want="E")
add("inside", "dependencies/inside", "Your turn: fill the bag", schema="PQRST", fds="P -> Q; QR -> S; S -> T", from_="PR", ask="What is the closure of PR?", options=["PQR", "PQRS", "PQRST", "PRST"])
add("ex-nothing-fires", "dependencies/closure", "Nothing fires", schema="ABCD", fds="A -> B; BC -> D", from_="B")
add("ex-unlucky-order", "dependencies/closure", "An unlucky order", schema="ABCDE", fds="D -> E; C -> D; B -> C; A -> B", from_="A")
add("ex-one-by-one", "dependencies/closure", "One closure for each option", schema="PQRST", fds="PQ -> R; S -> T; R -> S", from_=["PQ", "PR", "QS"])
add("key", "dependencies/key", "Is it a key?", "Test ABC next: it reaches everything too.", schema="ABCDE", fds="AB -> C; C -> D; B -> E", from_=["AB", "ABC", "AC"])
add("ex-whole", "dependencies/key", "One dependency only", schema="ABC", fds="A -> B", from_=["ABC", "AC"])
add("ex-spare", "dependencies/key", "One attribute too many", schema="ABCD", fds="A -> B; B -> C; C -> D", from_="AC")
add("ex-two-keys", "dependencies/key", "Four sets, one table", schema="ABCD", fds="AB -> CD; C -> A", from_=["AB", "BC", "AC", "ABC"])
add("lab", "dependencies/lab", "Your own table", "Type dependencies like AB -> C, one on each line, and a set to start with.", tries=[
    dict(name="A chain", schema="", fds="A -> B; B -> C; C -> D", from_="A"),
    dict(name="A circle", schema="", fds="AB -> C; C -> D; D -> A", from_="BC"),
    dict(name="Two parts", schema="", fds="A -> B; CD -> E; E -> C", from_="AD"),
])
for t in FIGS["lab"]["tries"]:
    t["from"] = t.pop("from_")
    del t["schema"]

if __name__ == "__main__":
    FIGS.write()
