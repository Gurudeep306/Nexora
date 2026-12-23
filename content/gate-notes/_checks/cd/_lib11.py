"""Chapter 11's own tools: three-address code cut into blocks, run, and drawn as a DAG.

A second method beside the figures' engine (`client/src/motion/compiler/blocks/`): blocks come from the edges
between single lines, DAG values are compared as numbers at random points, paths are walked one by one.

    python3 content/gate-notes/_checks/cd/_lib11.py < jobs.json    # answers for tests/compiler-blocks.test.js
"""
import json
import random
import re
import sys

PRIME = (1 << 61) - 1
COMMUTES = {"+", "*", "&", "|", "^"}
ATOM = r"[A-Za-z_]\w*(?:\[[^\]]+\])?|\*\s?[A-Za-z_]\w*|-?\d+(?:\.\d+)?"


def parse(lines):
    """[(label or number, kind, …)]: ('jump', target, cond), ('end',), ('use', name) or ('set', dst, op, args)."""
    out, name = [], {}
    for i, raw in enumerate(lines):
        s, mark = raw.strip(), str(i + 1)
        lead = re.match(r"(\w+)\s*:\s*(.*)$", s)
        if lead:
            mark, s = lead.groups()
        name[mark] = i
        jump = re.match(r"(?:if (.+) )?goto (\w+)$", s)
        copy = re.match(rf"({ATOM}) = ({ATOM})$", s)
        two = re.match(rf"({ATOM}) = ({ATOM}) (\*\*|<<|>>|[-+*/%&|^]) ({ATOM})$", s)
        one = re.match(rf"({ATOM}) = (-|!)([A-Za-z_]\w*)$", s)
        if jump:
            cond = re.match(rf"({ATOM}) (<=|>=|==|!=|<|>) ({ATOM})$", jump[1]) if jump[1] else None
            assert not jump[1] or cond, raw
            out.append(("jump", jump[2], cond.groups() if cond else None))
        elif s.split()[0] in ("return", "halt", "exit"):
            out.append(("end",))
        elif s.split()[0] in ("print", "param"):
            out.append(("use", s.split()[1]))
        elif copy:
            out.append(("set", copy[1], "", [copy[2]]))
        elif two:
            out.append(("set", two[1], two[3], [two[2], two[4]]))
        elif one:
            out.append(("set", one[1], "neg" if one[2] == "-" else "not", [one[3]]))
        else:
            raise ValueError(f"cannot read {raw!r}")
    return [(k[0], name[k[1]], k[2]) if k[0] == "jump" else k for k in out]


def flow(lines):
    """(blocks as lists of line numbers from 1, edges between block numbers from 1, blocks that end the program)."""
    code = parse(lines)
    n = len(code)
    after = {i: ({code[i][1]} | ({i + 1} if code[i][2] and i + 1 < n else set())) if code[i][0] == "jump" else set() if code[i][0] == "end" or i + 1 == n else {i + 1} for i in range(n)}
    aimed = {c[1] for c in code if c[0] == "jump"}
    glued = {i for i in range(1, n) if code[i - 1][0] not in ("jump", "end") and i not in aimed}
    blocks = []
    for i in range(n):
        if i in glued:
            blocks[-1].append(i)
        else:
            blocks.append([i])
    home = {i: b for b, ls in enumerate(blocks) for i in ls}
    edges = {(b + 1, home[t] + 1) for b, ls in enumerate(blocks) for t in after[ls[-1]]}
    last = len(blocks) - 1
    ends = [b + 1 for b, ls in enumerate(blocks) if code[ls[-1]][0] == "end" or (b == last and (code[ls[-1]][0] != "jump" or code[ls[-1]][2]))]
    return [[i + 1 for i in ls] for ls in blocks], sorted(edges), ends


def walk(edges, ends, start=1):
    """All paths from the start to a block that ends the program, one by one (no loops allowed)."""
    done, todo = [], [[start]]
    while todo:
        p = todo.pop()
        assert len(p) < 60, "a loop"
        if p[-1] in ends:
            done.append(p)
        todo += [p + [b] for a, b in edges if a == p[-1]]
    return done


def dag(lines, smallest=False):
    """(nodes, edges) of the DAG of one block without array stores. `smallest`: equal values share a node."""
    rng = random.Random(11)
    start, now, worth = {}, {}, {}      # leaf → node, name → node, node → value at a random point
    nodes, edges = [], 0
    ops = {"+": lambda a, b: a + b, "-": lambda a, b: a - b, "*": lambda a, b: a * b, "/": lambda a, b: a * pow(b, PRIME - 2, PRIME)}

    def leaf(x):
        if x not in start:
            nodes.append(("leaf", x))
            start[x] = len(nodes) - 1
            worth[start[x]] = int(x) % PRIME if re.fullmatch(r"-?\d+", x) else point(x)
        return start[x]

    points = {}

    def point(x):
        return points.setdefault(x, rng.randrange(2, PRIME))

    for _, dst, op, args in parse(lines):
        if not op:
            now[dst] = now[args[0]] if args[0] in now else leaf(args[0])
            continue
        if smallest:
            vals = [worth[now[a]] if a in now else worth[start[a]] if a in start else int(a) % PRIME if re.fullmatch(r"-?\d+", a) else point(a) for a in args]
            v = ops[op](*vals) % PRIME
            hit = next((i for i, w in worth.items() if w == v), None)
            if hit is not None:
                now[dst] = hit
                continue
        kids = [now[a] if a in now else leaf(a) for a in args]
        key = (op, *(sorted(kids) if op in COMMUTES else kids))
        if key in nodes:
            now[dst] = nodes.index(key)
            continue
        nodes.append(key)
        edges += len(kids)
        i = now[dst] = len(nodes) - 1
        worth[i] = ops[op](*[worth[k] for k in kids]) % PRIME if op in ops and len(kids) == 2 else rng.randrange(PRIME)
    return len(nodes), edges


OPS = {"": lambda a: a, "neg": lambda a: -a, "not": lambda a: int(not a), "+": lambda a, b: a + b, "-": lambda a, b: a - b, "*": lambda a, b: a * b, "**": lambda a, b: a ** b, "/": lambda a, b: int(a / b) if b else 0,
       "%": lambda a, b: a % b if b else 0, "<<": lambda a, b: a << b, ">>": lambda a, b: a >> b, "&": lambda a, b: a & b, "|": lambda a, b: a | b, "^": lambda a, b: a ^ b}
RELS = {"<": lambda a, b: a < b, ">": lambda a, b: a > b, "<=": lambda a, b: a <= b, ">=": lambda a, b: a >= b, "==": lambda a, b: a == b, "!=": lambda a, b: a != b}


def run(lines, env=None, most=100000):
    """(values at the end, how often each operator ran, what was printed). Array elements are kept as ('a', 3)."""
    env, did, said = dict(env or {}), {}, []
    code, i, steps = parse(lines), 0, 0

    def place(x):
        e = re.fullmatch(r"(\w+)\[(.+)\]", x)
        return (e[1], value(e[2])) if e else x

    def value(x):
        return int(x) if re.fullmatch(r"-?\d+", x) else env.get(place(x), 0)

    while i < len(code):
        steps += 1
        assert steps <= most, "it does not stop"
        c = code[i]
        i += 1
        if c[0] == "end":
            break
        if c[0] == "use":
            said.append(value(c[1]))
        elif c[0] == "jump":
            if c[2] is None or RELS[c[2][1]](value(c[2][0]), value(c[2][2])):
                i = c[1]
        else:
            did[c[2]] = did.get(c[2], 0) + 1
            env[place(c[1])] = OPS[c[2]](*map(value, c[3]))
    return env, did, said


def names_of(lines):
    return sorted({w for s in lines for w in re.findall(r"\b[A-Za-z_]\w*", s)} - {"if", "goto", "return", "print", "L"})


def same(before, after, need, tries=300, seed=5, low=-4, high=9):
    """Do both programs give the needed names (and what they print) the same values, for random starts?"""
    rng = random.Random(seed)
    everything = names_of(before + after)
    for _ in range(tries):
        env = {x: rng.randint(low, high) for x in everything}
        env.update({(x, k): rng.randint(low, high) for x in everything for k in range(-6, 14)})
        (a, _, said), (b, _, told) = run(before, env), run(after, env)
        if said != told or any(a.get(x, 0) != b.get(x, 0) for x in need):
            return False
    return True


if __name__ == "__main__":
    out = []
    for job in json.load(sys.stdin):
        if job["ask"] == "flow":
            blocks, edges, ends = flow(job["lines"])
            out.append([[b[0] for b in blocks], [list(e) for e in edges], ends])
        elif job["ask"] == "paths":
            _, edges, ends = flow(job["lines"])
            out.append(len(walk(edges, ends)))
        else:
            out.append([list(dag(job["lines"])), list(dag(job["lines"], True))])
    print(json.dumps(out))
