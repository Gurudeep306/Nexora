"""Chapter 2: a scanner by longest match for C and Pascal, a Lex-like scanner for any rules, FORTRAN 77 statements, and
the input buffer. The figures have their own code (client/src/motion/compiler/lexer/); tests/compiler-scanner.test.js
compares the two on the same inputs.
"""
import re

C_WORDS = set("auto break case char const continue default do double else enum extern float for goto if int long register return short signed sizeof static struct switch typedef union unsigned void volatile while".split())
PASCAL_WORDS = set("and array begin case const div do downto else end for function goto if in label mod nil not of or packed procedure program record repeat set then to type until var while with".split())
C_SIGNS = "<<= >>= ... -> ++ -- << >> <= >= == != && || += -= *= /= %= &= |= ^= + - * / % = < > ! & | ^ ~ ? : .".split()
PASCAL_SIGNS = ":= <> <= >= .. + - * / = < > ^ . :".split()


class LexicalError(Exception):
    def __init__(self, at, tokens):
        super().__init__(f"no token at {at}")
        self.at, self.tokens = at, tokens


def _rules(lang):
    signs = "|".join(map(re.escape, C_SIGNS if lang == "c" else PASCAL_SIGNS))
    if lang == "c":
        return [("skip", r"\s+|//[^\n]*|/\*[\s\S]*?\*/"), ("open", r"/\*"), ("name", r"[A-Za-z_]\w*"),
                ("number", r"0[xX][0-9A-Fa-f]+|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?"),
                ("string", r'"(?:\\.|[^"\\\n])*"'), ("character", r"'(?:\\.|[^'\\\n])+'"),
                ("sign", signs), ("mark", r"[(){}\[\],;]")]
    return [("skip", r"\s+|\{[^}]*\}|\(\*[\s\S]*?\*\)"), ("open", r"\{|\(\*"), ("name", r"[A-Za-z_]\w*"),
            ("number", r"\d+(?:\.\d+)?(?:[eE][+-]?\d+)?"), ("string", r"'(?:''|[^'\n])*'"), ("sign", signs), ("mark", r"[()\[\],;]")]


def scan(text, lang="c"):
    """[(kind, text, place)] of one line; a LexicalError where no token fits."""
    out, at = [], 0
    rules = [(k, re.compile(p, re.A)) for k, p in _rules(lang)]
    while at < len(text):
        for kind, rule in rules:
            m = rule.match(text, at)
            if m:
                break
        else:
            raise LexicalError(at, out)
        if kind == "open":
            raise LexicalError(at, out)
        if kind != "skip":
            word = m[0] if lang == "c" else m[0].lower()
            out.append(("keyword" if kind == "name" and word in (C_WORDS if lang == "c" else PASCAL_WORDS) else kind, m[0], at))
        at = m.end()
    return out


def texts(text, lang="c"):
    return [t for _, t, _ in scan(text, lang)]


def lexical_error(text, lang="c"):
    """The place where the scanner is stuck, or None."""
    try:
        scan(text, lang)
    except LexicalError as e:
        return e.at
    return None


def grows(piece, lang="c"):
    """Can a longer token start with this piece? Tried with every sign, letter and digit behind it, up to two characters."""
    signs = "".join(sorted(set("".join(C_SIGNS if lang == "c" else PASCAL_SIGNS)))) + "a1'\"(){}[],;*/"
    more = [a for a in signs] + [a + b for a in signs for b in signs] + (["s'"] if lang == "pascal" else [])
    for m in more:
        try:
            got = scan(piece + m, lang)
        except LexicalError:
            continue
        if len(got) == 1 and got[0][1] == piece + m:
            return True
    return False


def lex(rules, text, skip=()):
    """Longest match over every end, then the earlier rule. rules: [(name, Python pattern)]. Returns [(rule, piece)]."""
    out, at = [], 0
    while at < len(text):
        length, name = 0, None
        for n, p in rules:
            best = max((e - at for e in range(at + 1, len(text) + 1) if re.fullmatch(p, text[at:e], re.A)), default=0)
            if best > length:
                length, name = best, n
        if not name:
            raise LexicalError(at, out)
        if name not in skip:
            out.append((name, text[at:at + length]))
        at += length
    return out


def reads(rules, text):
    """How many characters are read in all when each run goes on while some rule can still be completed."""
    total, at = 0, 0
    letters = sorted(set("ab"))
    hope = lambda s: any(re.fullmatch(p, s + "".join(t)) for _, p in rules for n in range(3) for t in __import__("itertools").product(letters, repeat=n))
    for _, piece in lex(rules, text):
        n = 0
        while at + n < len(text):
            n += 1
            if not hope(text[at:at + n]):
                break
        total += n
        at += len(piece)
    return total


def fortran(line):
    """The tokens of a DO loop or an assignment of FORTRAN 77, or None when it is neither."""
    s = re.sub(r"\s", "", line).upper()
    flat, depth = "", 0
    for c in s:  # what stands inside brackets cannot decide
        depth -= c == ")"
        flat += "_" if depth else c
        depth += c == "("
    cut = re.compile(r"[A-Z][A-Z0-9]*|\d+(?:\.\d*)?|\.\d+|\*\*|[-+*/(),=]")
    operand = r"(?:[A-Z][A-Z0-9]*(?:\(_*\))?|\d+(?:\.\d*)?|\.\d+|\(_*\))"
    value = rf"-?{operand}(?:(?:\*\*|[-+*/]){operand})*"
    m = re.fullmatch(rf"DO(\d+)([A-Z][A-Z0-9]*)=({value})((?:,{value}){{1,2}})", flat)
    if m:
        return ["DO", m[1], m[2]] + cut.findall(s[s.index("="):])
    if re.fullmatch(rf"[A-Z][A-Z0-9]*(?:\(_*\))?={value}", flat):
        return cut.findall(s)
    return None


def buffer_tests(length, half, sentinel):
    """The tests of the scanner, by running through the buffer."""
    tests = 0
    data = ["x"] * length
    chunks = [data[i:i + half] for i in range(0, length, half)] or [[]]
    if length and length % half == 0:
        chunks.append([])  # the last half was full, so one more is asked for
    for i, chunk in enumerate(chunks):
        for _ in chunk:
            tests += 1 if sentinel else 2
        last = i == len(chunks) - 1
        if sentinel:
            tests += 2  # the end mark is seen, and then: which end is it?
        else:
            tests += 2 if last else 0
    return tests


def fills(length, half):
    return -(-length // half)
