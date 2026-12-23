"""Chapter 2: every trick where it works and where it is said to fail, and every folded example."""
import itertools
import random
import re

from _lib02 import C_SIGNS, buffer_tests, fills, fortran, grows, lex, lexical_error, reads, texts
from _tricks import finish, proves

words = lambda letters, longest: ("".join(w) for n in range(longest + 1) for w in itertools.product(letters, repeat=n))
NAMES = [("id", "[A-Za-z][A-Za-z0-9]*"), ("number", "[0-9]+"), ("blank", " +")]
count = lambda t: len(lex(NAMES, t, skip=("blank",)))


@proves("trick-strings-first", "cse-2000-a-1-18")
def boxes_first():
    """A string is one token whatever is inside, a comment none; & and i, or = and -, are two; a quote behind a
    backslash does not close the string."""
    assert len(texts('s = "a + b";')) == 4 and texts("&i") == ["&", "i"] and texts("x=-1") == ["x", "=", "-", "1"]
    rand = random.Random(1)
    for _ in range(300):
        inside = "".join(rand.choice("ab +;,&%=") for _ in range(rand.randrange(9)))
        assert len(texts(f's = "{inside}";')) == 4 and len(texts(f"x /* {inside} */ ;")) == 2
    assert len(texts('printf("i=%d, &i=%x",i,&i);')) == 10
    assert texts(r'"a\"b"') == [r'"a\"b"']


@proves("trick-one-longer", "cse-1995-a-13")
def name_a_longer_token():
    """< then > is one token in Pascal and two in C; keywords can grow; so can < and : in Pascal."""
    assert texts("<>", "pascal") == ["<>"] and texts("<>") == ["<", ">"]
    assert all(grows(p, "pascal") for p in ("begin", "program", "<", ":")) and not grows("<>", "pascal")
    assert lexical_error("beginner") is None and len(texts("beginner")) == 1


@proves("trick-three-only", "cse-1995-b-58-b")
def three_stoppers():
    """Random lines: the scanner is stuck exactly when there is a strange character, an open quote or an open comment
    outside strings and comments. With the rule that a number may not touch a name, 2.5A is stuck too."""
    rand = random.Random(2)
    stuck = 0
    for _ in range(4000):
        line = "".join(rand.choice(["a", "7", "+", " ", "=", "(", ";", "@", '"', "/*", "*/", "$", "."]) for _ in range(rand.randrange(1, 9)))
        plain = re.sub(r'"[^"]*"|/\*.*?\*/|//.*', " ", line)  # what stands outside closed strings and comments
        assert (lexical_error(line) is not None) == bool(re.search(r'[@$"]|/\*', plain)), line
        stuck += lexical_error(line) is not None
    assert 500 < stuck < 3500
    assert lexical_error("whle (x)") is None
    line = "if A > 1, then B = 2.5A else read(C);"
    assert lexical_error(line, "pascal") is None and re.findall(r"\d[A-Za-z]", line) == ["5A"], "one place breaks the strict rule"


@proves("trick-comma", "cse-1993-a-1-4", "cse-1999-a-39")
def the_comma_decides():
    """DO and a number: a loop exactly when a comma stands outside brackets."""
    for rhs in ("1.25", "1,25", "3", "3,9", "A(1,2)", "A(1,2),9", "K+1,N"):
        flat = re.sub(r"\([^)]*\)", "", rhs)
        assert (fortran(f"DO 10 I = {rhs}")[0] == "DO") == ("," in flat), rhs
    assert fortran("DO 10 I = 1.25") == ["DO10I", "=", "1.25"] and len(fortran("DO 10 I = 1,25")) == 7
    assert fortran("A = DIM ***7") is None and fortran("DO 13 I = 1, 9")[0] == "DO"
    assert all(len(fortran(t)) == 3 for t in ("DO 13 I = 1", "READ = 15.0", "GO TO 3 = 10"))


@proves("ex-text", "ex-plus", "ex-for")
def three_counts():
    """7; a ++ + b; 13."""
    assert len(texts(r'printf("%d;\n", x);')) == 7
    assert texts("a+++b") == ["a", "++", "+", "b"] and "+++" not in C_SIGNS
    assert len(texts("for(i=0;i<n;i++)")) == 13


@proves("ex-grow-c", "ex-grow-number", "ex-never-grow")
def who_can_grow_in_c():
    """<< can grow and <<= cannot; three of the four tokens of x=10; can; strings and ; cannot."""
    assert grows("<<") and not grows("<<=")
    assert [grows(t) for t in texts("x=10;")] == [True, True, True, False]
    assert [grows(t) for t in ("while", "abc", "42", '"ab"', ";")] == [True, True, True, False, False]


@proves("ex-dollar", "ex-open-quote", "ex-pascal")
def where_the_scanner_is_stuck():
    """At $, at the quote that never closes, and nowhere in the Pascal line."""
    assert lexical_error("a = b $ c;") == 6 and lexical_error("a = b ? c : d;") is None
    assert lexical_error("c = 'a;") == 4 and len(texts('c = "it\'s";')) == 4
    assert lexical_error("if a > 1, then b = 2", "pascal") is None and lexical_error("a := b & c", "pascal") == 7


@proves("ex-fortran-name", "ex-fortran-if", "ex-fortran-array")
def fortran_counts():
    """3 and 7; 5; 8 and 12."""
    assert [len(fortran(t)) for t in ("DO 5 K = 3", "DO 5 K = 3, 9", "IF = THEN + 1", "DO 7 J = A(1,2)", "DO 7 J = A(1,2),9")] == [3, 7, 5, 8, 12]
    assert texts("if = 1") and lexical_error("if = 1") is None


# ── how a scanner is built ──
GATE18 = [("T1", "a?[bc]*a"), ("T2", "b?[ac]*b"), ("T3", "c?[ba]*c")]


@proves("trick-last-letter", "cse-2018-cs-37")
def only_places_of_the_last_letter():
    """Each match of a pattern with a fixed last letter ends at that letter; a(b|c)* ends at several. On bbaacabc T3
    ends at the first c, and T1 and T2 end before it. In a tie the earlier rule is taken."""
    for (_, p), last in zip(GATE18, "abc"):
        assert all(w[-1] == last for w in words("abc", 6) if re.fullmatch(p, w))
    assert {w[-1] for w in words("abc", 4) if re.fullmatch("a[bc]*", w)} == set("abc")
    s = "bbaacabc"
    far = lambda p: max(e for e in range(len(s) + 1) if re.fullmatch(p, s[:e]))
    assert [far(p) for _, p in GATE18] == [3, 2, 5] and re.fullmatch("[ba]*c", s) is None
    assert lex(GATE18, s) == [("T3", "bbaac"), ("T3", "abc")]
    assert lex([("X", "ab"), ("Y", "a*b")], "ab") == [("X", "ab")] and lex([("Y", "a*b"), ("X", "ab")], "ab") == [("Y", "ab")]


@proves("trick-digit-start", "cse-2026-2-cs-25")
def chunks_plus_mixed_chunks():
    """All texts of letters, digits and blanks up to length 6. It fails for 0x1F, for 2e5, and when names have no digits."""
    for w in words("x7 ", 6):
        chunks = w.split()
        assert count(w) == len(chunks) + sum(c[0].isdigit() and not c.isdigit() for c in chunks), w
    assert count("x1 23mm 78") == 4
    assert len(texts("0x1F")) == len(texts("2e5")) == 1 and count("0x1F") == count("2e5") == 2
    paper = "x1   23mm  78   y   7z   zz5   14A  8H  AaYcD"
    assert len(paper.split()) == 9 and count(paper) == 13
    letters_only = [("id", "[A-Za-z]+")] + NAMES[1:]
    assert len(lex(letters_only, "x1 zz5", skip=("blank",))) == 4


KEY = [("if", "if"), ("id", "[a-z][a-z0-9]*"), ("num", "[0-9]+")]


@proves("trick-length-first")
def order_decides_only_ties():
    """Changing the order changes a cut only when the two rules have equal lengths. With `first rule wins`, iffy
    would begin with the keyword."""
    swap = [KEY[1], KEY[0], KEY[2]]
    for w in words("if2", 5):
        if w:
            a, b = lex(KEY, w), lex(swap, w)
            assert [t for _, t in a] == [t for _, t in b]
            assert all(x == y or x[1] == "if" for x, y in zip(a, b))
    assert lex(KEY, "iffy") == [("id", "iffy")] and re.match("if", "iffy")


@proves("trick-three-probes", "cse-2023-cs-9", "cse-1995-a-9")
def probes():
    """D, LL and LDL drop every wrong machine and pattern of the two questions; if digits come last, LDL is no name."""
    right = "L[LD]*"
    verdict = lambda p: [bool(re.fullmatch(p, w)) for w in ("D", "LL", "LDL")]
    assert verdict(right) == [False, True, True] and verdict("LL*D*") == [False, True, False]
    for wrong in ("(L[LD]*)?|D+", "L(L*|D*)", "L(LD)*", "[LD]+", "(LD)*"):
        assert verdict(wrong) != verdict(right), wrong


def _depth(s):
    """How many brackets are open at the end, or -1."""
    d = 0
    for c in s:
        d += 1 if c == "(" else -1
        if d < 0:
            return -1
    return d


@proves("cse-2011-cs-19")
def tokens_are_regular_nested_comments_are_not():
    """A comment without nesting is one regular expression. With nesting, the prefixes /* /* … of different depths need
    different endings, so no finite number of states is enough."""
    closed = lambda s: _depth(s) == 0
    for i, j in itertools.combinations(range(1, 8), 2):
        assert closed("(" * i + ")" * i) and not closed("(" * j + ")" * i)


@proves("trick-sentinel")
def tests_with_and_without():
    """22 and 16; and the two formulas of the rule for many sizes."""
    assert (buffer_tests(10, 4, False), buffer_tests(10, 4, True)) == (22, 16)
    for n in range(1, 60):
        for h in range(2, 12):
            new = n // h  # halves asked for after the first one
            assert buffer_tests(n, h, False) == 2 * (n + 1) and buffer_tests(n, h, True) == n + 2 + 2 * new
            assert h < 3 or buffer_tests(n, h, True) <= buffer_tests(n, h, False)


@proves("ex-no-blank", "ex-three", "ex-back")
def three_runs():
    """12 ab3; T1, and T3 T2; six reads."""
    assert lex(NAMES, "12ab3") == [("number", "12"), ("id", "ab3")]
    rules = [("T1", "a[bc]*"), ("T2", "b*c"), ("T3", "[ab]*a")]
    assert [n for n, _ in lex(rules, "abcbbc")] == ["T1"] and lex(rules, "bbabc") == [("T3", "bba"), ("T2", "bc")]
    back = [("S", "a"), ("T", "a*b")]
    assert lex(back, "aaa") == [("S", "a")] * 3
    assert all(reads(back, "a" * n) == n * (n + 1) // 2 for n in range(1, 8))


@proves("ex-lex-actions")
def numbers_counted():
    """n counts the pieces of the number rule; the dot rule in front steals a single digit."""
    rules = [("num", "[0-9]+"), ("word", "[a-z]+"), ("any", ".")]
    cut = lex(rules, "12ab3 45")
    assert [t for _, t in cut] == ["12", "ab", "3", " ", "45"]
    assert sum(n == "num" for n, _ in cut) == 3
    assert sum(n == "num" for n, _ in lex([rules[2], *rules[:2]], "12ab3 45")) == 2


@proves("ex-order-sign", "ex-order-late", "ex-order-table")
def orders():
    """<= is one token in both orders; a keyword rule behind the name rule never wins; a table gives the same result."""
    signs = [("<", "<"), ("<=", "<="), ("=", "=")]
    for w in words("<=", 6):
        if w:
            assert lex(signs, w) == lex(signs[::-1], w)
    assert lex(signs, "<=") == [("<=", "<=")]
    late = [("id", "[a-z]+"), ("do", "do"), ("num", "[0-9]+")]
    assert [n for n, _ in lex(late, "do5")] == ["id", "num"]
    assert all(n != "do" for w in words("do5", 5) if w for n, _ in lex(late, w))
    for w in words("if2", 5):
        if w:
            looked_up = [("if" if t == "if" else n, t) for n, t in lex(KEY[1:], w)]
            assert looked_up == lex(KEY, w)


def least_states(pattern, letters, longest=3):
    ws = list(words(letters, longest))
    return len({tuple(bool(re.fullmatch(pattern, u + v)) for v in ws) for u in ws}), len({u for u in ws if not any(re.fullmatch(pattern, u + v) for v in ws)}) > 0


@proves("ex-name-dfa", "ex-two-loops", "ex-number")
def sizes_and_the_shortest_difference():
    """3 states with the dead one; LDL and LLD are the shortest differences; 5 states for a number."""
    assert least_states("L[LD]*", "LD") == (3, True) and least_states("D+(PD+)?", "DP") == (5, True)
    diff = [w for w in words("LD", 3) if bool(re.fullmatch("L[LD]*", w)) != bool(re.fullmatch("L(L*|D*)", w))]
    assert diff == ["LLD", "LDL"]


@proves("ex-buffer-small", "ex-buffer-cross", "ex-buffer-disk")
def buffer_examples():
    """7 against 8; the name lies in both halves; three fillings."""
    assert (buffer_tests(3, 3, True), buffer_tests(3, 3, False)) == (7, 8)
    assert "n=count;"[:4] == "n=co" and "n=count;"[4:] == "unt;"
    assert fills(10_000, 4096) == 3


finish("02-lexical-analysis")
