"""Chapter 7: semantic rules carried out a second way, independent of the figures.

    s = Scheme(["E → E1 + T { E.val = E1.val + T.val }", ...])
    s.value("2 + 3", "val")        the attribute at the root
    s.output("a + b")              what the actions print, as a list
    s.table("int a, b")            the symbol table
    s.reductions("a + b")          the rules a bottom-up parser reduces by, in order
    s.kind()                       "S", "L" or "": S-attributed, L-attributed only, or neither
    s.graph("3 * 5")               attribute -> the attributes it needs, over one tree

The figures walk the tree and set values on the way (client/src/motion/compiler/attributes/scheme.ts). Here every value
is worked out on demand from the values it needs, with Python's own expressions, on trees from cdlib.
"""
import itertools
import re

from cdlib import Grammar

CONST = {w: w for w in ("int", "float", "real", "bool", "error")} | {"true": True, "false": False}


class Text(str):
    """Text whose join, written ||, puts a space between."""
    def __matmul__(self, other):
        return Text(" ".join(x for x in (str(self), show(other)) if x))


class Number(float):
    """A number that was read; || takes it as text."""
    def __matmul__(self, other):
        return Text(show(self)) @ other


def show(v):
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return f"{round(v, 4):g}" if abs(v) < 1e5 else str(v)
    return str(v)


class Node:
    def __init__(self, sym, rule=None, kids=(), text=None):
        self.sym, self.rule, self.kids, self.text, self.up, self.memo = sym, rule, list(kids), text, None, {}
        for k in self.kids:
            k.up = self

    def all(self):
        yield self
        for k in self.kids:
            yield from k.all()


class Rule:
    def __init__(self, left, right, base):
        self.left, self.names, self.acts = left, [], []
        for piece in re.findall(r"\{[^}]*\}|[^\s{]+", right):
            if piece[0] == "{":
                self.acts += [(len(self.names), a.strip()) for a in piece[1:-1].split(";") if a.strip()]
            elif piece != "ε":
                self.names.append(piece)
        self.right = tuple(base(n) for n in self.names)
        self.text = f"{left} → {' '.join(self.names) or 'ε'}"
        self.sets = {}
        for at, a in self.acts:
            m = re.match(r"(\w+'?)\.(\w+)\s*=(?!=)\s*(.*)$", a)
            if m:
                self.sets[m[1], m[2]] = (at, m[3])


REF = r"(?<![\w'])([A-Za-z]\w*'?)\.([a-z]\w*)"


def refs(expr):
    return list(dict.fromkeys(re.findall(REF, re.sub(r"'[^']*'(?!\.)", "", expr))))


def python(expr):
    """The expression in Python's words: c ? a : b, || and ^ are the only differences."""
    m = split_if(expr)
    if m:
        return f"(({python(m[1])}) if ({python(m[0])}) else ({python(m[2])}))"
    expr = re.sub(r"\(([^()]*(?:\([^()]*\)[^()]*)*)\)", lambda m: "(" + python(m[1]) + ")" if "?" in m[1] else m[0], expr)
    quoted = []
    expr = re.sub(r"'[^']*'(?!\.)", lambda m: quoted.append(m[0]) or f"Q{len(quoted) - 1}Q", expr)
    expr = re.sub(REF, r'v("\1", "\2")', expr).replace("||", "@").replace("^", "**")
    expr = re.sub(r"\btype\(", "type_(", expr)
    return re.sub(r"Q(\d+)Q", lambda m: f"Text({quoted[int(m[1])]})", expr)


def split_if(expr):
    deep, quote, q = 0, False, None
    for i, c in enumerate(expr):
        if c == "'":
            quote = not quote
        if quote:
            continue
        deep += (c == "(") - (c == ")")
        if not deep and c == "?" and q is None:
            q = i
        elif not deep and c == ":" and q is not None:
            return expr[:q], expr[q + 1:i], expr[i + 1:]
    return None


class Scheme:
    def __init__(self, lines, names=None):
        parts = [re.match(r"\s*(\S+)\s*→(.*)$", line).groups() for line in lines]
        lefts = [p[0] for p in parts]
        base = lambda n: n if n in lefts else re.sub(r"\d$", "", n) if re.sub(r"\d$", "", n) in lefts else n
        self.names = dict(names or {})
        self.rules = [Rule(left, right, base) for left, right in parts]
        self.g = Grammar(*[f"{r.left} -> {' '.join(r.right) or 'ε'}" for r in self.rules])
        assert [r for _, r in self.g.rules] == [r.right for r in self.rules], "a rule was read differently"

    # ---------------------------------------------------------------- the tree

    def tokens(self, text):
        fixed = sorted((t for t in self.g.terminals if t not in ("id", "num")), key=len, reverse=True)
        out = []
        while text := text.strip():
            word = re.match(r"[A-Za-z]\w*", text) if "id" in self.g.terminals else None
            number = re.match(r"\d+(\.\d+)?", text) if "num" in self.g.terminals else None
            hit = next((t for t in fixed if text.startswith(t) and not (word and word[0] != t)), None)
            lexeme = hit or (word or number)[0]
            out.append((hit or ("id" if word else "num"), lexeme))
            text = text[len(lexeme):]
        return out

    def tree(self, text):
        toks = self.tokens(text)
        found = self.g.trees([k for k, _ in toks], 2)
        assert len(found) == 1, f"{text}: {len(found)} trees"
        words = iter(t for _, t in toks)

        def build(t):
            if isinstance(t, str):
                return Node(t, text=next(words))
            kids = [build(k) for k in t[1:]]
            rule = next(r for r in self.rules if r.left == t[0] and r.right == tuple(k.sym for k in kids))
            return Node(t[0], rule, kids)
        return build(found[0])

    # --------------------------------------------------------------- the values

    def at(self, node, who):
        """The node that a name of the node's rule stands for."""
        return node if who == node.rule.left else node.kids[node.rule.names.index(who)]

    def setter(self, node, attr):
        """The use of a rule that sets this attribute, and the expression."""
        if node.rule and (node.rule.left, attr) in node.rule.sets:
            return node, node.rule.sets[node.rule.left, attr][1]
        if node.up:
            name = node.up.rule.names[[k is node for k in node.up.kids].index(True)]
            if (name, attr) in node.up.rule.sets:
                return node.up, node.up.rule.sets[name, attr][1]
        return None

    def get(self, node, attr, names=None, busy=()):
        if attr in node.memo:
            return node.memo[attr]
        assert (node, attr) not in busy, "a circle"
        if node.text is not None:
            return Number(node.text) if attr == "val" and re.match(r"\d", node.text) else Text(node.text)
        at = self.setter(node, attr)
        assert at, f"nothing sets {node.sym}.{attr}"
        node.memo[attr] = self.work(at[0], at[1], names, (*busy, (node, attr)))
        return node.memo[attr]

    def work(self, node, expr, names=None, busy=()):
        known = self.names if names is None else names
        env = {**CONST, "Text": Text, "max": max, "min": min, "type_": lambda n: known.get(str(n), "error"), "v": lambda who, attr: self.get(self.at(node, who), attr, names, busy)}
        return eval(python(expr), {"__builtins__": {}}, env)  # the rules are written in this repository

    def value(self, text, attr):
        return self.get(self.tree(text), attr)

    # -------------------------------------------------------------- the actions

    def doing(self, node):
        """Every action that is not an assignment, in the order of one walk."""
        for i in range(len(node.kids) + 1):
            for at, act in node.rule.acts:
                if at == i and not re.match(r"\w+'?\.\w+\s*=(?!=)", act):
                    yield node, act
            if i < len(node.kids) and node.kids[i].rule:
                yield from self.doing(node.kids[i])

    def output(self, text):
        out = []
        for node, act in self.doing(self.tree(text)):
            if act.startswith("print"):
                out += show(self.work(node, act[5:].strip())).split()
        return out

    def table(self, text):
        out = {}
        for node, act in self.doing(self.tree(text)):
            m = re.match(r"add\((.*),([^,]*)\)$", act)
            if m:
                for name in str(self.work(node, m[1], out)).split():
                    out[name] = str(self.work(node, m[2], out))
        return out

    def reductions(self, text):
        def go(n):
            return [r for k in n.kids if k.rule for r in go(k)] + [n.rule.text]
        return go(self.tree(text))

    def stack_heights(self, text):
        """How many symbols the parser's stack holds after each move."""
        out = []

        def go(n, below):
            for i, k in enumerate(n.kids):
                go(k, below + i)
            out.append(below + 1)
        go(self.tree(text), 0)
        return out

    # -------------------------------------------------------------- the classes

    def judge(self):
        """For each assignment: may it stand in an S-attributed, an L-attributed definition?"""
        made = {(r.left, a) for r in self.rules for (who, a) in r.sets if who == r.left}
        out = []
        for r in self.rules:
            base = dict(zip(r.names, r.right)) | {r.left: r.left}
            for (who, attr), (_, expr) in r.sets.items():
                if who == r.left:
                    out.append((r, f"{who}.{attr}", True, True))
                    continue
                me = r.names.index(who)
                fine = all(((r.left, a) not in made) if w == r.left else r.names.index(w) < me or (r.names.index(w) == me and (base[w], a) not in made) for w, a in refs(expr))
                out.append((r, f"{who}.{attr}", False, fine))
        return out

    def kind(self):
        j = self.judge()
        return "S" if all(x[2] for x in j) else "L" if all(x[3] for x in j) else ""

    def graph(self, text):
        """Over one tree: each attribute of a variable with the attributes of variables that it needs."""
        root = self.tree(text)
        need = {}
        number = {id(n): i for i, n in enumerate(root.all())}
        for n in root.all():
            for (who, attr), (_, expr) in (n.rule.sets if n.rule else {}).items():
                need[number[id(self.at(n, who))], attr] = {(number[id(self.at(n, w))], a) for w, a in refs(expr) if self.at(n, w).rule}
        for k in {k for v in need.values() for k in v}:
            need.setdefault(k, set())
        return need


def free(lines):
    """A definition shown without the rules of its children: only `kind` and `judge` make sense."""
    s = Scheme.__new__(Scheme)
    parts = [re.match(r"\s*(\S+)\s*→(.*)$", line).groups() for line in lines]
    lefts = [p[0] for p in parts]
    s.rules = [Rule(left, right, lambda n: n if n in lefts else re.sub(r"\d$", "", n) if re.sub(r"\d$", "", n) in lefts else n) for left, right in parts]
    return s


def orders(need):
    """How many orders put every attribute after what it needs: every order is tried."""
    keys = list(need)
    return sum(all(p.index(a) < p.index(k) for k in keys for a in need[k]) for p in itertools.permutations(keys))


def run_ll(scheme, text):
    """The same output from a top-down parser: predict a rule, run its actions when they reach the top of the stack."""
    g = scheme.g
    table = g.ll1_table()
    assert not g.ll1_conflicts(), "not LL(1)"
    toks = [*scheme.tokens(text), ("$", "$")]
    stack, out, i, last = [g.start], [], 0, None
    while stack:
        top = stack.pop()
        if isinstance(top, tuple):
            m = re.match(r"print\s+(?:'([^']*)'|(\d+)|\w+\.\w+)$", top[1])
            out.append(m[1] or m[2] or last)
        elif top in g.vars:
            r = scheme.rules[table[top, toks[i][0]][0] - 1]
            line = []
            for k in range(len(r.right) + 1):
                line += [("do", a) for at, a in r.acts if at == k]
                line += r.right[k:k + 1]
            stack += line[::-1]
        else:
            assert top == toks[i][0]
            last = toks[i][1]
            i += 1
    assert toks[i][0] == "$"
    return out
