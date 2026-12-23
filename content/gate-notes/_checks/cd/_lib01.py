"""Chapter 1: which phase stops a line of C, the forms of an assignment, the symbol table with nested blocks, and the
linker, loader and assembler. The figures have their own code (client/src/motion/compiler/pipeline/);
tests/compiler-scanner.test.js compares the two on the same inputs.
"""
import re

from _lib02 import LexicalError, scan

TYPES = {"int": 4, "char": 1, "float": 4, "double": 8, "void": 0}
LIBRARY = {"printf", "scanf", "abs", "sqrt"}


class _Stop(Exception):
    pass


def phase(text):
    """The first phase that refuses a line: scanner, parser, types, linker, or None. A recursive-descent parser that
    checks types on the tree it builds, for declarations, expressions, calls, if, while, for and blocks."""
    try:
        toks = scan(text)
    except LexicalError:
        return "scanner"
    toks = [(k, t) for k, t, _ in toks] + [("end", "")]
    pos = 0
    peek = lambda k=0: toks[min(pos + k, len(toks) - 1)]

    def take(want=None):
        nonlocal pos
        if want is not None and peek()[1] != want or peek()[0] == "end":
            raise _Stop
        pos += 1
        return toks[pos - 1]

    levels = [["||"], ["&&"], ["|"], ["^"], ["&"], ["==", "!="], ["<", ">", "<=", ">="], ["<<", ">>"], ["+", "-"], ["*", "/", "%"]]

    def primary():
        k, t = take()
        if t == "(":
            x = comma()
            take(")")
        elif k in ("name", "number", "string", "character"):
            x = (k, t)
        else:
            raise _Stop
        while peek()[1] in ("(", "[", "++", "--"):
            op = take()[1]
            if op == "(":
                args = []
                while peek()[1] != ")":
                    args.append(assign())
                    if peek()[1] == ",":
                        take()
                        if peek()[1] == ")":
                            raise _Stop
                    elif peek()[1] != ")":
                        raise _Stop
                take(")")
                x = ("call", x, args)
            elif op == "[":
                i = comma()
                take("]")
                x = ("index", x, i)
            else:
                x = ("step", x)
        return x

    def unary():
        if peek()[1] in ("+", "-", "!", "~", "*", "&", "++", "--") and peek()[0] == "sign":
            op = take()[1]
            return ("step", unary()) if op in ("++", "--") else ("unary", op, unary())
        return primary()

    def binary(i=0):
        if i == len(levels):
            return unary()
        x = binary(i + 1)
        while peek()[1] in levels[i]:
            x = ("binary", take()[1], x, binary(i + 1))
        return x

    def assign():
        x = binary()
        if re.fullmatch(r"=|\+=|-=|\*=|/=|%=|&=|\|=|\^=|<<=|>>=", peek()[1]):
            return ("assign", take()[1], x, assign())
        return x

    def comma():
        x = assign()
        while peek()[1] == ",":
            take()
            x = ("binary", ",", x, assign())
        return x

    def statement():
        t = peek()[1]
        if t in TYPES or peek()[0] == peek(1)[0] == "name":
            kind, out = take()[1], []
            while True:
                stars = 0
                while peek()[1] == "*":
                    take()
                    stars += 1
                if peek()[0] != "name":
                    raise _Stop
                name, init = take()[1], None
                if peek()[1] == "[":
                    take()
                    if peek()[1] != "]":
                        comma()
                    take("]")
                    stars += 1
                    fixed = True
                else:
                    fixed = False
                if peek()[1] == "=":
                    take()
                    init = assign()
                out.append((name, stars, fixed, init))
                if peek()[1] != ",":
                    break
                take()
            take(";")
            return ("declare", kind, out)
        if t == ";":
            take()
            return ("block", [])
        if t == "{":
            take()
            body = []
            while peek()[1] != "}":
                body.append(statement())
            take()
            return ("block", body)
        if t in ("if", "while"):
            take()
            take("(")
            x = comma()
            take(")")
            body = [statement()]
            if t == "if" and peek()[1] == "else":
                take()
                body.append(statement())
            return ("loop" if t == "while" else "if", [x], body)
        if t == "for":
            take()
            take("(")
            parts = []
            for end in (";", ";", ")"):
                if peek()[1] != end:
                    parts.append(comma())
                take(end)
            return ("loop", parts, [statement()])
        if t == "break":
            take()
            take(";")
            return ("break",)
        if t == "return":
            take()
            x = None if peek()[1] == ";" else comma()
            take(";")
            return ("block", []) if x is None else ("expr", x)
        x = comma()
        take(";")
        return ("expr", x)

    try:
        program = []
        while peek()[0] != "end":
            program.append(statement())
    except _Stop:
        return "parser"

    scopes, unknown = [{}], []

    def look(name):
        for s in reversed(scopes):
            if name in s:
                return s[name]
        if name in LIBRARY:
            return ("function", 0, True)
        raise _Stop

    whole = lambda t: t[0] in ("int", "char") and t[1] == 0
    number = lambda t: t[1] == 0 and t[0] != "function"
    place = lambda x: x[0] in ("name", "index") or x[:2] == ("unary", "*")

    def need(ok):
        if not ok:
            raise _Stop

    def typed(x):
        kind = x[0]
        if kind == "number":
            return ("int" if re.fullmatch(r"\d+|0[xX].*", x[1]) else "double", 0, False)
        if kind == "character":
            return ("char", 0, False)
        if kind == "string":
            return ("char", 1, False)
        if kind == "name":
            return look(x[1])
        if kind == "step":
            t = typed(x[1])
            need(place(x[1]) and not t[2])
            return t
        if kind == "unary":
            t = typed(x[2])
            if x[1] == "&":
                need(place(x[2]))
                return (t[0], t[1] + 1, False)
            if x[1] == "*":
                need(t[1] > 0)
                return (t[0], t[1] - 1, False)
            if x[1] == "!":
                return ("int", 0, False)
            need(number(t) and (x[1] != "~" or whole(t)))
            return t
        if kind == "index":
            t = typed(x[1])
            need(t[1] > 0 and number(typed(x[2])))
            return (t[0], t[1] - 1, False)
        if kind == "call":
            need(x[1][0] == "name")
            name = x[1][1]
            for a in x[2]:
                if any(name in s for s in scopes) or name in LIBRARY:
                    break
                typed(a)
            if not any(name in s for s in scopes) and name not in LIBRARY:
                unknown.append(name)
                return ("int", 0, False)
            need(look(name)[0] == "function")
            for a in x[2]:
                typed(a)
            need(name not in ("abs", "sqrt") or len(x[2]) == 1)
            return ("double" if name == "sqrt" else "int", 0, False)
        if kind == "assign":
            left, right = typed(x[2]), typed(x[3])
            need(place(x[2]) and not left[2])
            if x[1] == "=":
                fits(left, right, x[3])
            else:
                need(number(left) and number(right))
            return left
        op, left, right = x[1], typed(x[2]), typed(x[3])
        if op == ",":
            return right
        if op in ("&&", "||"):
            return ("int", 0, False)
        if op in ("==", "!=", "<", ">", "<=", ">="):
            zero = lambda e: e == ("number", "0")
            same = left[1] and left[:2] == right[:2]
            need(number(left) and number(right) or same or left[1] and zero(x[3]) or right[1] and zero(x[2]))
            return ("int", 0, False)
        if op in "+-" and left[1] and whole(right):
            return (left[0], left[1], False)
        if op == "+" and right[1] and whole(left):
            return (right[0], right[1], False)
        if op == "-" and left[1] and left[:2] == right[:2]:
            return ("int", 0, False)
        need(number(left) and number(right))
        need(op not in ("%", "&", "|", "^", "<<", ">>") or whole(left) and whole(right))
        return ("int" if whole(left) and whole(right) else "double", 0, False)

    def fits(to, what, tree):
        need(number(to) and number(what) or to[1] and (tree == ("number", "0") or to[:2] == what[:2]))

    def run(body, loop):
        for s in body:
            if s[0] == "declare":
                need(s[1] in TYPES)
                for name, stars, fixed, init in s[2]:
                    need(name not in scopes[-1] and (s[1] != "void" or stars))
                    scopes[-1][name] = (s[1], stars, fixed)
                    if init:
                        fits(scopes[-1][name], typed(init), init)
            elif s[0] == "expr":
                typed(s[1])
            elif s[0] == "break":
                need(loop)
            else:
                parts, inner = (s[1], s[2]) if len(s) == 3 else ([], s[1])
                for x in parts:
                    typed(x)
                scopes.append({})
                run(inner, loop or s[0] == "loop")
                scopes.pop()

    try:
        run(program, False)
    except _Stop:
        return "types"
    return "linker" if unknown else None


# ------------------------------------------------------------------ the forms of an assignment

def three_address(line):
    """The tokens, the names in order of appearance, and the lines of three-address code before and after the
    optimizer; every variable is real, so a whole number that meets one is converted (real)."""
    toks = [t for t in re.findall(r"[A-Za-z_]\w*|\d+(?:\.\d+)?|[-+*/()=]", line)]
    names = list(dict.fromkeys(t for t in toks if re.match(r"[A-Za-z_]", t)))
    code, pos = [], 2

    def new(rhs, **k):
        code.append({"to": f"t{len(code) + 1}", "rhs": rhs, **k})
        return code[-1]["to"]

    def factor():
        nonlocal pos
        t = toks[pos]
        pos += 1
        if t == "(":
            x = level(0)
            pos += 1
            return x
        return (t, "real" if re.match(r"[A-Za-z_]", t) or "." in t else "int")

    def level(i):
        nonlocal pos
        if i == 2:
            return factor()
        x = level(i + 1)
        while pos < len(toks) and toks[pos] in ("+-", "*/")[i]:
            op = toks[pos]
            pos += 1
            x = ("(tree)", op, x, level(i + 1))
        return x

    kind = lambda x: x[1] if len(x) == 2 else ("int" if kind(x[2]) == kind(x[3]) == "int" else "real")

    def emit(x, want):
        if len(x) == 2:
            value = x[0]
        else:
            inner = kind(x)
            value = new((emit(x[2], inner), x[1], emit(x[3], inner)))
        return new(("real", value)) if want == "real" and kind(x) == "int" else value

    last = emit(level(0), "real")
    show = lambda r: f"real({r[1]})" if r[0] == "real" and len(r) == 2 else " ".join(r)
    return {"tokens": toks, "names": names, "code": [f"{c['to']} = {show(c['rhs'])}" for c in code] + [f"{toks[0]} = {last}"]}


# ------------------------------------------------------------------ the symbol table

def offsets(types):
    at, out = 0, []
    for t in types:
        while at % TYPES[t]:
            at += 1
        out.append(at)
        at += TYPES[t]
    return out


def meaning(lines):
    """[(line, name, line of its declaration or None, tables searched)] for each use of a name. Closed blocks are
    crossed out by hand: for each use, the declarations above it whose block is still open."""
    path, paths, blocks = [0], [], 0
    for text in lines:
        if text.strip() == "{":
            blocks += 1
            path = path + [blocks]
        elif text.strip() == "}":
            path = path[:-1]
        paths.append(path)
    declared, out = [], []
    for i, text in enumerate(lines):
        m = re.match(r"\s*(int|char|float|double)\b(.*)", text)
        here, uses = [], []
        if m:
            for part in m[2].rstrip("; ").split(","):
                left, _, right = part.partition("=")
                here.append(left.strip())
                uses += re.findall(r"[A-Za-z_]\w*", right)
        elif text.strip() not in "{}":
            uses = re.findall(r"[A-Za-z_]\w*", text)
        for u in uses:
            open_ = [(paths[i].index(b) if b in paths[i] else -1, n) for n, name, b in declared if name == u]
            open_ = [x for x in open_ if x[0] >= 0]
            depth, line = max(open_, default=(None, None))
            out.append((i + 1, u, line, len(paths[i]) - depth if line else len(paths[i])))
        declared += [(i + 1, n, paths[i][-1]) for n in here]
    return out


def tree_looks(names, goal):
    """The entries looked at in a binary search tree made by inserting the names in order."""
    lo, hi, looks = "", "\uffff", 0
    for n in names:  # an entry is on the way exactly when it lies between the neighbours met so far
        if lo < n < hi:
            looks += 1
            if n == goal:
                return looks
            lo, hi = (n, hi) if n < goal else (lo, n)
    return None


def hash_looks(names, goal, buckets):
    place = lambda n: sum(ord(c) - 96 for c in n) % buckets
    return [n for n in names if place(n) == place(goal)].index(goal) + 1


# ------------------------------------------------------------------ after the compiler

def address(files, name, base=0):
    """files: [(length, {name: place})], linked in this order."""
    before = 0
    for length, defines in files:
        if name in defines:
            return base + before + defines[name]
        before += length
    return None


def two_passes(lines, origin):
    """({label: address}, labels used before their line)"""
    label = lambda t: t.split(":")[0].strip() if ":" in t else None
    where = {label(t): origin + i for i, t in enumerate(lines) if label(t)}
    early = {w for i, t in enumerate(lines) for w in t.split(":")[-1].split()[1:] if where.get(w, -1) > origin + i}
    return where, early
