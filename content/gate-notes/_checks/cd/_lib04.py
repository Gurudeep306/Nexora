"""Tools that only chapter 4 (top-down parsing) needs: sentential forms, ambiguity by counting trees, left recursion, a
parser made of functions, and random small grammars for claims about "every grammar"."""
import itertools
import json
import os
import random
import re

from cdlib import END, ROOT, Grammar, cut

FOLDER = "04-top-down-parsing"


def bank(*ids):
    """The questions with these ids, from the question bank."""
    with open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8") as f:
        data = json.load(f)
    rows = {q["id"]: q for q in (data if isinstance(data, list) else data["questions"])}
    return {i: rows[i] for i in ids}


def practice():
    """The chapter's practice questions, by the last six characters of the id ('01-q01')."""
    with open(os.path.join(ROOT, "content/gate-notes/cd", FOLDER, "practice.json"), encoding="utf-8") as f:
        return {q["id"][-6:]: q for q in json.load(f)}


def inline(text):
    """A grammar written on one line: 'S → A b | c, A → a A | b'. A comma belongs to a rule unless a new rule follows it."""
    return Grammar(*re.split(r",\s*(?=\S+\s*→)", text.replace("`", "")))


def printed(text):
    """The grammar in the code block of a question."""
    return Grammar(*re.search(r"```\n(.*?)\n```", text, re.S).group(1).split("\n"))


def rule(g, n):
    """Rule n as it is printed."""
    a, right = g.rules[n - 1]
    return f"{a} → {' '.join(right) or 'ε'}"


def cell(g, a, t):
    """The rules in one cell of the LL(1) table, as printed."""
    return [rule(g, n) for n in g.ll1_table().get((a, t), [])]


def filled(g):
    return len(g.ll1_table())


# ── forms and derivations ───────────────────────────────────────────────────

def forms(g, order="any", longest=6):
    """Every sentential form up to a length, as tuples: 'left', 'right' or 'any' order of replacing."""
    seen, todo = {(g.start,)}, [(g.start,)]
    while todo:
        form = todo.pop()
        at = [i for i, s in enumerate(form) if s in g.vars]
        for i in {"left": at[:1], "right": at[-1:], "any": at}[order]:
            for a, right in g.rules:
                new = form[:i] + right + form[i + 1:]
                if a == form[i] and len(new) <= longest and new not in seen:
                    seen.add(new)
                    todo.append(new)
    return seen


def seen_after(g, v, order="any", longest=6):
    """What stands right after v in these forms ($ at the end): FOLLOW(v) by its definition."""
    out = set()
    for form in forms(g, order, longest):
        for i, s in enumerate(form):
            if s == v:
                nxt = (*form, END)[i + 1]
                if nxt not in g.vars:
                    out.add(nxt)
    return out


def rules_used(g, word, order):
    """The rules of the only parse tree, in the order 'top' (leftmost) or 'bottom' (rightmost in reverse)."""
    trees = g.trees(cut(word) if isinstance(word, str) else word, 2)
    assert len(trees) == 1, f"{len(trees)} trees"

    def name(node):
        return node if isinstance(node, str) else node[0]

    def number(node):
        return g.rules.index((node[0], tuple(name(k) for k in node[1:]))) + 1

    def top(node):
        return [] if isinstance(node, str) else [number(node)] + [n for k in node[1:] for n in top(k)]

    def bottom(node):
        return [] if isinstance(node, str) else [n for k in node[1:] for n in bottom(k)] + [number(node)]

    return {"top": top, "bottom": bottom}[order](trees[0])


def inner(tree):
    """Inner nodes of a tree."""
    return 0 if isinstance(tree, str) else 1 + sum(inner(k) for k in tree[1:])


def depth(tree):
    """Variables on the longest way from the root."""
    return 0 if isinstance(tree, str) else 1 + max([depth(k) for k in tree[1:]], default=0)


# ── properties ──────────────────────────────────────────────────────────────

def left_recursive(g):
    """The variables that can come back to the front with nothing read (through vanishing symbols too)."""
    to = {v: set() for v in g.vars}
    for a, right in g.rules:
        for s in right:
            if s in to:
                to[a].add(s)
            if s not in g.nullable:
                break
    for _ in g.vars:
        for v in g.vars:
            to[v] |= {y for x in to[v] for y in to[x]}
    return {v for v in g.vars if v in to[v]}


def common_start(g):
    """Two choices of one variable are written with the same first symbol."""
    heads = [(a, right[0]) for a, right in g.rules if right]
    return len(heads) != len(set(heads))


def ambiguous(g, longest=6):
    """A string with two trees, up to a length (None: no such string that short)."""
    return g.two_trees(longest)


def looks(g, right, k, longest):
    """The first k tokens a choice can show (the rest of the input after it included), from forms up to a length."""
    out = set()
    for form in forms(g, "left", longest):
        i = next((i for i, s in enumerate(form) if s in g.vars), None)
        if i is None or form[i] != right[0]:
            continue
        done = form[:i]
        for w in tokens_from(g, form[:i] + right[1] + form[i + 1:], longest):
            out.add((*w, END)[len(done):len(done) + k])
    return out


def tokens_from(g, form, longest):
    """All token strings that a form can become, up to a length."""
    seen, todo, out = {form}, [form], set()
    while todo:
        f = todo.pop()
        i = next((i for i, s in enumerate(f) if s in g.vars), None)
        if i is None:
            out.add(f)
            continue
        for a, right in g.rules:
            new = f[:i] + right + f[i + 1:]
            if a == f[i] and len(new) <= longest and new not in seen:
                seen.add(new)
                todo.append(new)
    return out


# ── functions instead of a table ────────────────────────────────────────────

class Endless(Exception):
    """A function called itself again with nothing read in between."""


def descend(g, word):
    """One function per variable, as the lessons write them: a function takes the first choice that can start with the next
    token, else the first that can vanish. Returns (accepted, calls made, most calls open at once)."""
    word = [*(cut(word) if isinstance(word, str) else word), END]
    at, calls, most = 0, 0, 0

    def call(v, open_, since):
        nonlocal at, calls, most
        if (v, at) in since:
            raise Endless(v)
        since = since | {(v, at)}
        calls, most = calls + 1, max(most, open_)
        choices = [r for a, r in g.rules if a == v]
        right = next((r for r in choices if word[at] in g.first(r)), None)
        if right is None:
            right = next((r for r in choices if "ε" in g.first(r)), None)
        if right is None:
            return False
        for s in right:
            if s in g.vars:
                if not call(s, open_ + 1, since):
                    return False
            elif s == word[at]:
                at += 1
            else:
                return False
        return True

    ok = call(g.start, 1, frozenset()) and word[at] == END
    return ok, calls, most


# ── random grammars ─────────────────────────────────────────────────────────

def some_grammars(count, seed=4, names="SAB", tokens="ab", longest=3, fixed=()):
    """Random small grammars in which every variable is used in some string of the language; `fixed` rules stand in each."""
    pick = random.Random(seed)
    known = names + "".join(line[0] for line in fixed)
    out = 0
    while out < count:
        lines = []
        for v in names:
            alts = {" ".join(pick.choice(known + tokens * 2) for _ in range(pick.randint(0, longest))) or "ε" for _ in range(pick.randint(1, 3))}
            lines.append(f"{v} -> {' | '.join(sorted(alts))}")
        g = Grammar(*lines, *fixed)
        if useful(g):
            out += 1
            yield g


def useful(g):
    """Every variable makes a string and is reached from the start."""
    makes, reach = set(), {g.start}
    for _ in g.vars:
        makes |= {a for a, r in g.rules if all(s in makes or s not in g.vars for s in r)}
        reach |= {s for a, r in g.rules if a in reach for s in r if s in g.vars}
    return makes == reach == set(g.vars)


def words_upto(tokens, n):
    return [w for k in range(n + 1) for w in itertools.product(tokens, repeat=k)]
