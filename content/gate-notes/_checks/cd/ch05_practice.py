"""The answers of the chapter's own practice questions, worked out from the words of each question."""
from _lib05 import Grammar, bad_sets, ends, handles, is_operator, kinds, lines, path, practice, prec_parse, printed, relations, size, stacks, strings, the_tree, viable, w

Q = practice()
DONE = set()


def key(n, value):
    q = Q[f"nx-cd-05-{n}"]
    assert q["answer"] == value, (n, q["answer"], value)
    for x in q["common_wrong"]:
        assert x["answer"] != value and x["answer"] not in (value if isinstance(value, list) else [])
    DONE.add(q["id"])


def option(n, letter):
    return next(o["t"] for o in Q[f"nx-cd-05-{n}"]["options"] if o["l"] == letter).replace("`", "")


def right(n, good):
    """The letters whose option passes the test."""
    return [o["l"] for o in Q[f"nx-cd-05-{n}"]["options"] if good(o["t"].replace("`", ""))]


# lesson 1
hs = handles(the_tree(Grammar("E -> E - T | T", "T -> n"), "n - n"))
key("01-q01", *right("01-q01", lambda t: t.split(", ") == [" ".join(h[0]) for h in hs]))
g = Grammar("E -> E + T | T", "T -> T * n | n")
found = {(" ".join(h[0]), h[1]) for word in strings(g, 7) for h in handles(the_tree(g, " ".join(word))) if h[3] == w("E + T * n")}
key("01-q02", *right("01-q02", lambda t: {(t.split(", by ")[0], t.split(", by ")[1].split(" → ")[0])} == found))
key("01-q03", size(the_tree(Grammar("S -> ( L ) | n", "L -> L , S | S"), "( n , ( n , n ) )")))
most = {1: 0}
for n in range(2, 21):  # each node has 3, 4 or 5 children; a tree may not exist for every n
    ways = {1: {m: v for m, v in most.items()}}
    for k in range(2, 6):
        ways[k] = {}
        for a, x in ways[k - 1].items():
            for b, y in most.items():
                if a + b <= n:
                    ways[k][a + b] = max(ways[k].get(a + b, 0), x + y)
    best = [1 + ways[k][n] for k in (3, 4, 5) if n in ways[k]]
    if best:
        most[n] = max(best)
key("01-q04", most[20])
t = the_tree(Grammar("S -> A C", "A -> a B", "B -> b", "C -> c"), "abc")
assert [" ".join(h[0]) for h in handles(t)] == ["b", "a B", "c", "A C"]
key("01-q05", *right("01-q05", lambda x: x == " ".join(lines(t)[2])))
assert " ".join(lines(t, last=False)[2]) == option("01-q05", "A") and " ".join(lines(t)[3]) == option("01-q05", "C")
g = Grammar("L -> L , n | n")
assert g.is_a("lr0")  # left recursion is no problem, so C is false; A, B and D by ch05_lessons.py
key("01-q06", ["A", "B"])
key("01-q07", right("01-q07", lambda x: w(x) in viable(g, 7) and bool(path(g, w(x)))))
key("01-q08", len(viable(Grammar("S -> A B c", "A -> a", "B -> b"), 4)))

# lesson 2
g = Grammar("S -> a A", "A -> B c | d", "B -> C | e", "C -> f")
key("02-q01", len(path(g, "a")))
g = Grammar("S -> a S b | a B", "B -> c B | c")
key("02-q02", len(path(g, "a")))
g = Grammar("S -> ( L ) | x", "L -> S L | ε")
key("02-q03", len(path(g, "(S")))
g = Grammar("S -> A b | a c", "A -> a")


def meet(text):
    pair = {g.item(x.replace("•", ".")) for x in text.split(" and ")}
    assert all(any(i in s for s in g.states()) for i in pair)
    return any(pair <= s for s in g.states())


key("02-q04", right("02-q04", meet))
key("02-q05", len(Grammar("S -> A B", "A -> a A | b", "B -> c").states()))
g = Grammar("S -> A c | B d", "A -> a", "B -> a")
assert bad_sets(g, "RR")[0] == 1  # two finished items in one set: B is false
e = Grammar("S -> A b", "A -> a A | ε")
assert all(d == 0 for s in e.states() for n, d in s if not e._rule(n)[1])  # A -> . never moves: D is false
key("02-q06", ["A", "C"])

# lesson 3
g = Grammar("S -> A b | B", "A -> a", "B -> a B | ε")
assert path(g, "a") == {g.item(x) for x in ("A -> a .", "B -> a . B", "B -> . a B", "B -> .")}
assert kinds(printed("A -> a .", "B -> a . B", "B -> . a B", "B -> ."), "ab") == {"SR", "RR"}
key("03-q01", "C")
key("03-q02", *{*bad_sets(Grammar("S -> L R", "L -> x L | ε", "R -> y R | y"))})
key("03-q03", right("03-q03", lambda t: Grammar(t).is_a("lr0")))
g = Grammar("S -> a S | b")
s = g.states()
assert [s.index(path(g, p)) for p in ("", "a", "aa", "aaS", "aS")] == [0, 2, 2, 4, 4]
stack = [0, 2, 2, 4][:-2]
stack.append(s.index(g.goto(s[stack[-1]], "S")))
key("03-q04", *right("03-q04", lambda t: t == " ".join(map(str, stack))))
key("03-q05", len([a for *_, a in Grammar("S -> ( S ) | a").lr_parse(w("((a))"), "lr0") if a != "accept"]))

# lesson 4
key("04-q01", right("04-q01", lambda t: is_operator(Grammar(*t.split(", ")))))
g = Grammar("E -> E - T | T", "T -> F ^ T | F", "F -> n")
rel = relations(g)
# number the operators, then read the order from the run
names = {"1": "-", "2": "^", "3": "^", "4": "-"}
wide = {(a, b): rel[(names.get(a, a), names.get(b, b))] for a in [*names, "n", "$"] for b in [*names, "n", "$"] if (names.get(a, a), names.get(b, b)) in rel}
order = [h[0] for h in prec_parse(wide, w("n 1 n 2 n 3 n 4 n")) if h != ("n",)]
key("04-q02", *right("04-q02", lambda t: t.split(", ") == order))


def value(text, rel):
    """The value of an expression under given relations between its operators."""
    nums, ops = [], ["$"]
    for x in [*text.split(), "$"]:
        if x.isdigit():
            nums.append(int(x))
            continue
        while ops[-1] != "$" and (x == "$" or rel[(ops[-1], x)] == ">"):
            b, a, o = nums.pop(), nums.pop(), ops.pop()
            nums.append(a + b if o == "+" else a - b if o == "-" else a * b)
        ops.append(x)
    return nums[0]


assert value("20 - 8 - 2 * 3", {("-", "-"): ">", ("-", "*"): "<", ("*", "-"): ">", ("*", "*"): ">"}) == 6
key("04-q03", value("20 - 8 - 2 * 3", {("-", "-"): "<", ("-", "*"): ">", ("*", "-"): "<", ("*", "*"): ">"}))
rel = relations(Grammar("E -> E + T | T", "T -> F ^ T | F", "F -> ( E ) | n"))
SIGN = {"⋖": "<", "⋗": ">", "≐": "="}
key("04-q04", right("04-q04", lambda t: rel.get((t.split()[0], t.split()[2])) == {SIGN[t.split()[1]]}))
g = Grammar("S -> A a B | b", "A -> c A | d", "B -> e B | e")
assert len(g.first(["S"])) == 3
key("04-q05", len(ends(g)["S"]))

if __name__ == "__main__":
    assert DONE == set(Q), set(Q) - DONE
    print(f"{len(DONE)} practice questions proved")
