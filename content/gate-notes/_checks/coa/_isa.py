"""Instructions, written apart from the site's engine: fields, growing opcodes, one statement on five machines,
addressing modes, byte order, the stack, calls, and the small assembly languages of old questions.

The engine is client/src/motion/computer/rules/{fields,addresses,modes,stack,toy}.ts; tests/computer-isa.test.js gives both
the same random work and compares the answers. As a program it reads a JSON list of [name, arguments] and prints the results.
"""
import ast
import json
import re
import sys


# ---------------------------------------------------------------- the bits of an instruction
def bits_for(n):
    """The fewest bits that give n things a code of their own."""
    return max(n - 1, 0).bit_length()


def stored(bits, unit):
    return -(-bits // unit) * unit


def open_codes(width, kinds):
    """[(operand bits, used)] with the most operand bits first: how many codes each kind finds open.
    Counted in words, not in opcodes: every instruction of a kind uses up 2^(operand bits) of the 2^width words."""
    left, out = 2 ** width, []
    for operands, used in kinds:
        out.append(left // 2 ** operands)
        left -= used * 2 ** operands
        if left < 0:
            return None
    return out


def shortest(kinds):
    """(fixed opcode, instruction with a fixed opcode, instruction with a growing one): tried out, length by length."""
    op = bits_for(sum(u for _, u in kinds))
    grow = next(w for w in range(max(o for o, _ in kinds), 99) if sum(u * 2 ** o for o, u in kinds) <= 2 ** w)
    return op, op + max(o for o, _ in kinds), grow


# ---------------------------------------------------------------- one statement on five machines
def tree(src):
    """Python's own parser reads the statement; its precedence is the one we want, and ** binds from the right."""
    to, e = src.split("=")
    return to.strip(), ast.parse(e.strip().replace("^", "**"), mode="eval").body


OPS = {ast.Add: "ADD", ast.Sub: "SUB", ast.Mult: "MUL", ast.Pow: "POW"}


def cost(src, style):
    """(instructions, data trips) of the straightforward program, worked out from the tree and not by writing it."""
    _, t = tree(src)

    def leaves(e):
        return 1 if isinstance(e, ast.Name) else leaves(e.left) + leaves(e.right)

    def inner(e):
        return 0 if isinstance(e, ast.Name) else 1 + inner(e.left) + inner(e.right)

    def spills(e):
        """Times a one-address machine must put a value aside."""
        if isinstance(e, ast.Name):
            return 0
        if isinstance(e.right, ast.Name):
            return spills(e.left)
        if isinstance(e.left, ast.Name) and isinstance(e.op, (ast.Add, ast.Mult)):
            return spills(e.right)
        return 1 + spills(e.left) + spills(e.right)

    def held(e):
        """Right operands that are plain names: they need no MOV on a two-address machine."""
        return 0 if isinstance(e, ast.Name) else isinstance(e.right, ast.Name) + held(e.left) + (0 if isinstance(e.right, ast.Name) else held(e.right))

    n, k = leaves(t), inner(t)
    if style == "0":
        return n + k + 1, n + 1
    if style == "ls":
        return n + k + 1, n + 1
    if style == "3":
        return max(k, 1), n + 1
    if style == "2":
        return n - held(t) + k + 1, n + 1
    s = spills(t)
    if isinstance(t, ast.Name):
        return 2, 2
    # LOAD once for each run of the accumulator, an instruction for each operation, STORE for the end and for every value put aside.
    return (1 + s) + k + (1 + s), n + 2 * s + 1


# ---------------------------------------------------------------- where is the operand?
def find(o, regs, mem, pc):
    """(effective address or None, operand, trips to memory, registers afterwards)"""
    regs, size, a = dict(regs, PC=pc), o.get("size", 1), o.get("a", 0)
    r = o.get("reg")
    mode = o["mode"]
    if mode == "immediate":
        return None, a, 0, regs
    if mode == "register":
        return None, regs[r], 0, regs
    trips = 1
    if mode == "direct":
        ea = a
    elif mode == "indirect":
        ea, trips = mem[a], 2
    elif mode == "register-indirect":
        ea = regs[r]
    elif mode == "displacement":
        ea = regs[r] + a
    elif mode == "relative":
        ea = pc + a
    elif mode == "base-index":
        ea = regs[r] + regs[o["index"]] * size
    elif mode == "auto-increment":
        ea = regs[r]
        regs[r] += size
    else:
        regs[r] -= size
        ea = regs[r]
    return ea, mem[ea], trips, regs


def find_json(o, regs, mem, pc):
    """`find` with the names that JSON gives to addresses."""
    return find(o, regs, {int(k): v for k, v in mem.items()}, pc)


def leads(how, start, at, target, by, new_base=False):
    """Where the instruction leads after the move. The words of the program are really copied."""
    data = object()
    cells = {start + target: data, start + 1: start + target}
    field = {"absolute": start + target, "relative": target - at - 1, "base": target, "indirect": start + 1}[how]
    after = {a + by: v for a, v in cells.items()}
    if how == "absolute":
        ea = field
    elif how == "relative":
        ea = start + by + at + 1 + field
    elif how == "base":
        ea = (start + by if new_base else start) + field
    else:
        ea = after[start + by + 1]  # the pointer is found by its new place, but was copied with its old content
    return ea, after.get(ea) is data


def offset(branch, target, size):
    return target * size - (branch * size + size)


def to_bytes(v, n, order):
    return list(v.to_bytes(n, order))


# ---------------------------------------------------------------- the stack
class Stack:
    def __init__(self, sp, grows="down", at="top"):
        self.sp, self.step, self.top, self.mem = sp, 1 if grows == "up" else -1, at == "top", {}

    def push(self, v, size=1):
        if self.top:
            self.sp += self.step * size
        self.mem[self.sp] = v
        at = self.sp
        if not self.top:
            self.sp += self.step * size
        return at

    def pop(self, size=1):
        if not self.top:
            self.sp -= self.step * size
        v = self.mem[self.sp]
        if self.top:
            self.sp -= self.step * size
        return v


def calls(todo, pc, sp, call, size, psw=0, grows="down", at="top"):
    """(PC, SP, everything ever written) after calls (an address) and returns (None)."""
    s = Stack(sp, grows, at)
    for to in todo:
        if to is None:
            if psw:
                s.pop(psw)
            pc = s.pop(size)
        else:
            s.push(pc + call, size)
            if psw:
                s.push("PSW", psw)
            pc = to
    return pc, s.sp, s.mem


def window_registers(windows, ins, local, glob):
    """Counted one by one: a register belongs to a ring of windows, and "out" is the "in" of the next."""
    seen = {("g", i) for i in range(glob)}
    for w in range(windows):
        seen |= {("in", w, i) for i in range(ins)} | {("local", w, i) for i in range(local)} | {("in", (w + 1) % windows, i) for i in range(ins)}
    return len(seen)


# ---------------------------------------------------------------- small programs
def toy(src, regs=None, mem=None, bits=16, carry=0, most=2000, tell=None):
    """Runs a program of the small languages. Returns registers, memory, data reads, data writes, instructions run and the carry."""
    regs, mem, labels, code = dict(regs or {}), {int(k): v for k, v in (mem or {}).items()}, {}, []
    for raw in src.split("\n"):
        t = raw.split(";")[0].strip()
        if m := re.match(r"([A-Za-z]\w*)\s*:\s*", t):
            labels[m[1].upper()] = len(code)
            t = t[m.end():]
        if t:
            op, _, rest = t.partition(" ")
            code.append((op.upper(), [a.strip().upper() for a in rest.split(",")] if rest.strip() else []))
    mask, n, reads, writes, zero, at = 2 ** bits - 1, 0, 0, 0, False, 0

    def addr(o):
        if m := re.fullmatch(r"\((\d+)\)", o):
            return int(m[1])
        if m := re.fullmatch(r"(-?\d+)?\(([A-Z]\d?)\)(\+?)", o):
            v = regs.get(m[2], 0)
            if m[3]:
                regs[m[2]] = v + 1 & mask
            return v + int(m[1] or 0) & mask
        if m := re.fullmatch(r"-\(([A-Z]\d?)\)", o):
            regs[m[1]] = regs.get(m[1], 0) - 1 & mask
            return regs[m[1]]
        return None

    while at < len(code) and n < most:
        op, a = code[at]
        n += 1
        at += 1

        def value(o, where):
            nonlocal reads
            if where is not None:
                reads += 1
                return mem.get(where, 0)
            return int(o.strip("#")) & mask if re.fullmatch(r"#?-?\d+", o) else regs.get(o, 0)

        def put(o, where, v):
            nonlocal writes
            if where is not None:
                writes += 1
                mem[where] = v & mask
            else:
                regs[o] = v & mask
            return v & mask == 0

        if op == "HALT":
            break
        if op == "MOV":
            v = value(a[1], addr(a[1]))
            put(a[0], addr(a[0]), v)
        elif op in ("ADD", "SUB", "MUL", "AND", "OR", "XOR"):
            b = value(a[1], addr(a[1]))
            w = addr(a[0])
            x = value(a[0], w)
            zero = put(a[0], w, {"ADD": x + b, "SUB": x - b, "MUL": x * b, "AND": x & b, "OR": x | b, "XOR": x ^ b}[op])
        elif op in ("INC", "DEC"):
            w = addr(a[0])
            zero = put(a[0], w, value(a[0], w) + (1 if op == "INC" else -1))
        elif op == "CMP":
            x, y = value(a[0], addr(a[0])), value(a[1], addr(a[1]))
            zero, carry = x == y, int(x < y)
        elif op == "SHR":
            zero = put(a[0], None, regs.get(a[0], 0) >> 1)
        elif op == "SHL":
            zero = put(a[0], None, regs.get(a[0], 0) << 1)
        elif op in ("RRC", "RLC"):
            ring = f"{carry}{regs.get(a[0], 0):0{bits}b}"  # the carry stands in front of the register, and the ring is turned
            ring = ring[-1] + ring[:-1] if op == "RRC" else ring[1:] + ring[0]
            carry = int(ring[0])
            zero = put(a[0], None, int(ring[1:], 2))
        elif op == "JMP" or op == "JZ" and zero or op in ("JNZ", "BNZ") and not zero or op == "JC" and carry:
            at = labels[a[0]]
        if tell is not None:
            tell.append((op, dict(regs)))
    return dict(regs=regs, mem=mem, reads=reads, writes=writes, steps=n, carry=carry)


if __name__ == "__main__":
    print(json.dumps([globals()[name](*args) for name, args in json.load(sys.stdin)]))
