"""Chapter 4, lesson 7, "The stack and calls"."""
from _isa import Stack, calls, window_registers
from _practice import answer
from _tricks import proves
from coalib import key, pick


def saved(windows, routines):
    """The windows that go to memory: a ring of W holds W - 1 routines. Played through, the oldest leaves first."""
    inside, out = [], 0
    for r in range(routines):
        if len(inside) == windows - 1:
            inside.pop(0)
            out += 1
        inside.append(r)
    return out


s = Stack(0)
regs = []
for op in (4, 7, None, 5, 1, None, None):
    regs.append(s.pop()) if op is None else s.push(op)
assert regs == [7, 1, 5] and s.pop() == 4


@proves("trick-pair", "it-2008-it-38", "cse-1995-a-2")
def pop_is_push_backwards():
    """The four options on the stack 5, 7; and LIFO, by taking off what was pushed."""
    def add(source, destination):
        """destination <- source + destination, on places 10: 5, 11: 7 with X = 11. Returns whether 12 is the only word left, with X on it."""
        mem, x = {9: 0, 10: 5, 11: 7, 12: 99}, 11
        got = []
        for mode in (source, destination):
            x -= mode == "-(X)"
            got.append(x)
            x += {"(X)+": 1, "(X)-": -1}.get(mode, 0)
        mem[got[1]] = mem[got[0]] + mem[got[1]]
        return x == 10 and mem[10] == 12
    pick("it-2008-it-38", {"A": add("(X)-", "(X)"), "B": add("(X)", "(X)-"), "C": add("-(X)", "(X)+"), "D": add("-(X)", "(X)")})
    st = Stack(50)
    for v in (1, 2, 3):
        st.push(v)
    lifo = [st.pop() for _ in range(3)] == [3, 2, 1]
    pick("cse-1995-a-2", {"A": False, "B": False, "C": lifo, "D": False})
    # A pair that does not fit: push = write, move; pop = read, move back reads the free place.
    st = Stack(50, "down", "free")
    st.push(8)
    assert st.sp not in st.mem


@proves("ex-pushes", "ex-free", "ex-postfix")
def three_stacks():
    """SP and the top word under both conventions; MUL and SUB on a stack."""
    st = Stack(100)
    st.push(5), st.push(8), st.pop(), st.push(2)
    assert (st.sp, st.mem[98]) == (98, 2)
    st = Stack(200, "up", "free")
    st.push(4), st.push(6), st.push(1)
    assert st.pop() == 1 and st.sp == 202 and st.mem[201] == 6
    st, most, n = [], 0, 0
    for op in (9, 2, 3, "MUL", "SUB"):
        if isinstance(op, int):
            st.append(op)
        else:
            b, a = st.pop(), st.pop()
            st.append(a * b if op == "MUL" else a - b)
        most = max(most, len(st))
    assert (st, most) == ([3], 3)


pc, sp, mem = calls([800], 200, 5000, 4, 4)
pc2, sp2, mem2 = calls([900], 820, sp, 4, 4)
assert mem == {4996: 204} and mem2 == {4992: 824} and sp2 == 4992


@proves("trick-pushed", "cse-2015-2-cs-42")
def only_what_is_pushed():
    """SP does not depend on the length of the CALL, the pushed address does."""
    pc, sp, mem = calls([0x1234], 0x5FA0, 0x016E, 4, 2, 2, "up")
    pick("cse-2015-2-cs-42", {k: v == sp for k, v in dict(A=0x016A, B=0x016C, C=0x0170, D=0x0172).items()})
    longer = calls([0x1234], 0x5FA0, 0x016E, 8, 2, 2, "up")
    assert longer[1] == sp and longer[2] != mem
    assert calls([0x1234], 0x5FA0, 0x016E, 4, 2, 2, "down")[1] == 0x016A


@proves("trick-anyreg", "cse-2001-a-10")
def a_stack_without_sp():
    """Nested calls and an interrupt with nothing but a list of places and a counter kept in one of them."""
    mem = {0: 100}  # place 0 plays the pointer

    def push(v):
        mem[0] -= 1
        mem[mem[0]] = v

    def pop():
        v = mem[mem[0]]
        mem[0] += 1
        return v
    push(204), push(824), push(901)  # call, nested call, interrupt
    back = [pop(), pop(), pop()] == [901, 824, 204]
    pick("cse-2001-a-10", {"A": not back, "B": not back, "C": not back, "D": back})


@proves("ex-call-one", "ex-call-nest", "ex-call-hex")
def three_calls():
    """With PSW, nested with a return, and upward in hexadecimal."""
    assert calls([1200], 800, 6000, 4, 2, 2)[1] == 5996
    pc, sp, mem = calls([300], 100, 900, 2, 2)
    pc, sp2, _ = calls([500], 306, sp, 2, 2)
    assert (mem[898], sp2) == (102, 896) and (306 + 2, sp2 + 2) == (308, 898)
    pc, sp, mem = calls([0x5000], 0x3FFC, 0x01FE, 4, 2, 2, "up")
    assert sp == 0x0202 and mem[0x0200] == 0x4000


@proves("trick-hatch", "cse-2008-cs-37", "ex-win-count", "ex-win-spill", "ex-win-trips")
def through_the_hatch():
    """Parameters and locals need no trip while the windows last; fetches do not change; deep calls save whole windows."""
    def trips(params, locals_, fetches, overlap):
        return {"I": 0 if overlap else 2 * (params + locals_), "III": fetches}
    fewer = {k: trips(3, 8, 50, True)[k] < trips(3, 8, 50, False)[k] for k in ("I", "III")}
    assert saved(8, 7) == 0 < saved(8, 9)  # II: windows still have to be saved
    pick("cse-2008-cs-37", {"A": fewer["I"] and not fewer["III"], "B": not fewer["I"], "C": fewer["III"], "D": all(fewer.values())})
    assert window_registers(5, 4, 6, 10) == 60 and 10 + 5 * (4 + 6 + 4) == 80
    assert saved(3, 5) == 3
    assert 1000 * (2 * 8 + 2 * 3) == 22000


assert window_registers(8, 6, 10, 10) == 138 == 10 + 8 * 16 and 10 + 10 + 6 + 6 == 32
st = Stack(8000)
for op in "+++-+-+":
    st.push(0, 4) if op == "+" else st.pop(4)
answer("nx-coa-04-07-q01", st.sp)


def matches(pop):
    """Push 1, 2 by "write, then SP - 1", then take twice with this pop."""
    mem, sp = {}, 50
    for v in (1, 2):
        mem[sp] = v
        sp -= 1
    got = []
    for _ in range(2):
        for move in pop:
            if move == "read":
                got.append(mem.get(sp))
            else:
                sp += move
    return got == [2, 1] and sp == 50


answer("nx-coa-04-07-q02", *[k for k, p in dict(A=("read", 1), B=("read", -1), C=(1, "read"), D=(-1, "read")).items() if matches(p)])
pile = [at + 3 for at in (1500, 2040, 2610)]
answer("nx-coa-04-07-q03", pile[-2])
answer("nx-coa-04-07-q04", calls([1, 2, 3, 4, None], 0, 3000, 3, 4, 2, "up")[1])
answer("nx-coa-04-07-q05", window_registers(6, 8, 8, 8))
