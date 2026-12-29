"""The figures of the two sheets of chapter 15. Run `python3 content/gate-notes/_checks/dbms/_figs15s.py` after a change."""
from _figs import Figures

FIGS = Figures("15")
add = FIGS.add

# ── formula-sheet: the smallest case decides between two versions ──
add("sheet-doubt", "dependencies/switches", "Two columns, or three?", "Two columns: both versions give 2. Take the case with three.", tables=[
    dict(name="Two columns", schema="AB", keys=["A"]), dict(name="Three columns", schema="ABC", keys=["A"])])
LEAF = dict(form="leaf", block=42, key=10, ptr=6, rec=8)
add("sheet-leaf", "index/node", "Two pairs in a leaf", "42 bytes are 2 pairs and one link.", **LEAF)
add("sheet-ex-node", "index/insert", "The first split", "Look at the right node after 30.", fixed=True, rules=dict(type="b", order=3), tries=["10 20 30"])
WAYS = ["r1(X) w1(X)", "w2(X)"]
add("sheet-ex-mix", "schedules/ways", "Three places for one step", programs=WAYS, count="all")

# ── trick-sheet: one word breaks the condition ──
GATES = [dict(name="One key", schema="ABC", fds="A -> B; B -> C"), dict(name="Two keys", schema="ABC", fds="AB -> C; C -> B")]
add("sheet-fails", "forms/gates", "One key, two keys", "Take the second table. Which gate lets C → B pass?", tables=GATES)
ORDERS = {"r": dict(cols="id* cust", rows=[[1, 1], [2, 1], [3, 2], [4, 9]]), "s": dict(cols="cust* city", rows=[[1, "Delhi"], [2, "Jaipur"]])}
add("sheet-ex-lonely", "algebra/run", "Customer 9 is nowhere", tables=ORDERS, tree=False, ask=[dict(name="join", expr="r ⋈ s")])
CIRCLE = "r1(X) w2(X) w1(X) w3(X)"
add("sheet-ex-circle", "schedules/sees", "A circle, and still in order", cases=[dict(name="Three writers", schedule=CIRCLE)])

if __name__ == "__main__":
    FIGS.write()
