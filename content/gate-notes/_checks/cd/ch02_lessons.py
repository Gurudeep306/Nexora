"""Chapter 2: the counts and cuts of the open examples, the tables and the tasks."""
import re

from _lib02 import buffer_tests, fortran, grows, lex, lexical_error, texts

assert len(texts("max = a[i] + 10;")) == 9
assert len(texts("x = &y->next[2]; // go")) == 10
assert all(len(texts(t)) == 1 for t in ("++", "<=", "->", "&&", "+=", "(", ")", "{", "}", "[", "]", ",", ";", "count", "while", '"a b"'))
assert texts(" \t\n /* a */ // b") == []
assert [grows(t, "pascal") for t in ("end", "<", "<>", ";")] == [True, True, False, False]
line = "whle (x = 5 @ 3)"
assert line[lexical_error(line)] == "@"
assert len(fortran("DO 10 I = 1.25")) == 3 and len(fortran("DO 10 I = 1,25")) == 7

assert lex([("P", "ab"), ("Q", "a*b"), ("R", "b[ab]*c")], "abaab") == [("P", "ab"), ("Q", "aab")]
assert [t for _, t in lex([("X", "ab*"), ("Y", "b*a"), ("Z", "[ab]c")], "abbabbac")] == ["abb", "abb", "ac"]
two = [("if", "if"), ("id", "[a-z][a-z0-9]*")]
assert lex(two, "if") == [("if", "if")] and lex(two, "iffy") == [("id", "iffy")] and lex(two[::-1], "if") == [("id", "if")]
assert re.fullmatch(r"/\*([^*]|\*+[^*/])*\*+/", "/* a ** b */") and not re.fullmatch(r"/\*([^*]|\*+[^*/])*\*+/", "/* a */ b */")
assert buffer_tests(1000, 300, False) - buffer_tests(1000, 300, True) == 2002 - 1008 == 994
print("chapter 2: examples and figures worked out")
