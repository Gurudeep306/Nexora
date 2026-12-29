"""Chapter 4, lesson 4, "Where is the operand?"."""
from _isa import find, leads
from _practice import answer, choices
from _tricks import proves
from coalib import key, options, pick


def ea(mode, regs=None, mem=None, pc=0, **o):
    """(effective address, operand) of one operand; a place that nobody mentions holds 0."""
    class Memory(dict):
        def __missing__(self, _):
            return 0
    return find({"mode": mode, **o}, regs or {}, Memory(mem or {}), pc)


MEM = {40: 100, 60: 7, 100: 9}
assert ea("direct", mem=MEM, a=40)[1] == 100
assert ea("indirect", mem=MEM, a=40)[:3] == (100, 9, 2)
assert ea("displacement", {"R2": 60}, MEM, a=40, reg="R2")[:3] == (100, 9, 1)
assert 25 * 4 == 100


def letters(qid, *parts):
    """The options that contain all these pairs, whatever dash or space they are written with."""
    def plain(t):
        return "".join(c for c in t.replace("–", "-").replace(")", ";") if c not in " ($").lower()
    return [k for k, t in options(qid).items() if all(plain(p) in plain(t) for p in parts)]


# In each mode: what an instruction holds, and whether something is added to find the address.
HOLDS = {"immediate": ("operand", False), "direct": ("address", False), "indirect": ("address of the address", False), "register-indirect": ("register", False), "displacement": ("register", True)}


@proves("trick-inside", "cse-2002-a-24")
def inside_the_instruction():
    """Absolute is the one mode whose instruction holds the address of the operand."""
    told = {"A": "operand", "B": "address", "C": "register", "D": "nothing"}
    pick("cse-2002-a-24", {k: v == HOLDS["direct"][0] for k, v in told.items()})
    assert ea("direct", a=500)[0] == 500 and [m for m, (_, adds) in HOLDS.items() if adds] == ["displacement"]


@proves("trick-step", "cse-2008-cs-33", "ex-auto", "ex-pcauto", "cse-1993-ii-b-10")
def use_first_then_step():
    """The step is the size of an item; the address is the register as it was; the pair (R)+ and -(R) gives a stack."""
    after = {size: ea("auto-increment", {"R2": 2000}, reg="R2", size=size) for size in (1, 4)}
    assert all(a[0] == 2000 for a in after.values()) and [a[3]["R2"] for a in after.values()] == [2001, 2004]
    moves, start = [], 500
    for where in (start, start + 100):  # does (R)+ alone find its data after a move? The register would have to be changed.
        moves.append(ea("auto-increment", {"R2": start}, reg="R2")[0] == where)
    truth = {"I": all(moves), "II": after[4][0] != 2000, "III": after[1][3]["R2"] != after[4][3]["R2"]}
    pick("cse-2008-cs-33", {"A": truth == {"I": True, "II": False, "III": False}, "B": truth["II"] and not truth["III"], "C": truth["III"] and not truth["II"], "D": truth["II"] and truth["III"]})
    first = ea("auto-increment", {"R2": 2000}, reg="R2", size=4)
    second = ea("auto-increment", {"R2": first[3]["R2"]}, reg="R2", size=4)
    assert (first[0], second[0], second[3]["R2"]) == (2000, 2004, 2008)
    e = ea("auto-increment", pc=300 + 1, reg="PC")
    assert (e[0], e[3]["PC"]) == (301, 302)
    e = ea("auto-increment", pc=2000 + 1, reg="PC")
    key("cse-1993-ii-b-10", f"(a) {e[0]}; (b) {e[3]['PC']}")
    down = ea("auto-decrement", {"R2": 2004}, reg="R2", size=4)
    assert down[0] == 2000


@proves("ex-disp", "cse-2011-cs-21")
def register_plus_constant():
    """Of the four names only one stands for an addition of a register and a constant."""
    assert ea("displacement", {"R2": 600}, a=16, reg="R2")[0] == 616
    adds = {"A": False, "B": False, "C": False, "D": True}  # C scales a register; no constant of the instruction is added
    pick("cse-2011-cs-21", adds)


@proves("trick-pairs", "cse-2026-1-cs-4", "cse-2005-cs-66", "cse-2001-a-34", "cse-2000-a-1-10")
def two_sure_pairs():
    """In all four matching questions two pairs leave one option. One pair alone would not be enough in 2026."""
    key("cse-2026-1-cs-4", *letters("cse-2026-1-cs-4", "P-4", "Q-2"))
    assert len(letters("cse-2026-1-cs-4", "P-4")) == 2
    key("cse-2005-cs-66", *letters("cse-2005-cs-66", "2, c", "3, a"))
    key("cse-2001-a-34", *letters("cse-2001-a-34", "Y, I)", "Z, II)"))
    key("cse-2000-a-1-10", *letters("cse-2000-a-1-10", "X - 2", "Y - 3"))


@proves("ex-struct", "ex-array", "ex-local", "cse-2017-1-cs-11", "cse-1999-a-48")
def data_and_their_modes():
    """Fields, items, and copies of a variable that lie at changing addresses."""
    assert ea("displacement", {"R1": 1000}, a=80, reg="R1")[0] == 1080
    assert ea("base-index", {"R1": 3000, "R2": 3}, reg="R1", index="R2", size=8)[0] == 3024
    frames = [ea("displacement", {"FP": fp}, a=-8, reg="FP")[0] for fp in (9000, 8960, 8920)]
    assert len(set(frames)) == 3 and len({ea("direct", a=8992)[0] for _ in range(3)}) == 1
    grade = 100 * 4
    reach = {"A": ea("auto-increment", {"R1": 1000}, reg="R1")[0], "B": ea("auto-decrement", {"R1": 1000}, reg="R1")[0], "C": None, "D": ea("displacement", {"R1": 1000}, a=grade, reg="R1")[0]}
    pick("cse-2017-1-cs-11", {k: v == 1000 + grade for k, v in reach.items()})
    changes = dict(A={7, 9}, B={3000 + 8 * i for i in range(4)}, C={1000 + 80, 2000 + 80}, D=set(frames))  # addresses that one line of the program must reach
    pick("cse-1999-a-48", {k: len(v) > 1 for k, v in changes.items()})


SURVIVES = {how: leads(how, 200, 4, 30, 40)[1] for how in ("absolute", "relative", "base", "indirect")}
BASE_CHANGED = leads("base", 200, 4, 30, 40, True)[1]


@proves("trick-distance", "cse-1998-a-19", "cse-2004-cs-20", "cse-1996-a-16", "it-2006-cs-39")
def a_distance_survives():
    """The words of a program are copied; only PC-relative needs nothing, base needs its register, address and pointer lead to the old place."""
    assert SURVIVES == {"absolute": False, "relative": True, "base": False, "indirect": False} and BASE_CHANGED
    pick("cse-1998-a-19", {"A": SURVIVES["indirect"], "B": False, "C": SURVIVES["base"], "D": SURVIVES["relative"]})
    fit = {"i": SURVIVES["absolute"], "ii": BASE_CHANGED, "iii": SURVIVES["relative"], "iv": SURVIVES["indirect"]}
    good = {k for k, v in fit.items() if v}
    pick("cse-2004-cs-20", {k: set(t.replace("(", "").replace(")", "").replace(",", " ").replace("and", " ").split()) == good for k, t in options("cse-2004-cs-20").items()})
    pick("cse-1996-a-16", {"A": False, "B": SURVIVES["relative"], "C": False, "D": False})
    additions = {"relative": 1, "absolute": 0}
    pick("it-2006-cs-39", {"A": False, "B": False, "C": not SURVIVES["relative"], "D": not additions["relative"] < additions["absolute"]})


@proves("ex-slide-abs", "ex-slide-base", "ex-fixed")
def three_moves():
    """An old address, a corrected base, and a target that does not move."""
    assert leads("absolute", 200, 6, 30, 40) == (230, False)
    assert leads("base", 100, 8, 40, 80, True) == (220, True)
    offset = 60000 - 5004
    assert 5004 + 1000 + offset == 61000 != 60000


assert (180 - 104, 604 + 76) == (76, 680)
r1 = ea("auto-increment", {"R1": 500}, {500: 520, 504: 7, 508: 11, 520: 13}, reg="R1", size=4)
r3 = ea("displacement", {"R1": r1[3]["R1"]}, {500: 520, 504: 7, 508: 11, 520: 13}, a=4, reg="R1")
answer("nx-coa-04-04-q01", r1[1] + r3[1])
answer("nx-coa-04-04-q02", ea("base-index", {"B": 2048, "I": 17}, reg="B", index="I", size=8)[0])
answer("nx-coa-04-04-q03", "B")
answer("nx-coa-04-04-q04", choices(A=leads("absolute", 4000, 3, 100, 3000)[1], B=leads("relative", 4000, 3, 100, 3000)[1], C=leads("base", 4000, 3, 100, 3000, True)[1], D=leads("indirect", 4000, 3, 100, 3000)[1]))
regs = {"R1": 300, "R2": 4}
answer("nx-coa-04-04-q05", choices(A=ea("base-index", regs, reg="R1", index="R2")[2] == 1, B=ea("immediate", a=300)[2] == 1, C=ea("auto-increment", regs, reg="R1")[2] == 1, D=ea("indirect", a=300)[2] == 1))
