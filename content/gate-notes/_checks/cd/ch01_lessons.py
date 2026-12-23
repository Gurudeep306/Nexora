"""Chapter 1: the numbers and outputs of the open examples and the tables."""
from _lib01 import address, meaning, phase, three_address
from _lib02 import scan, texts

# phases: four outputs of x = y + 2 * 3, and the running example
assert texts("x = y + 2 * 3") == ["x", "=", "y", "+", "2", "*", "3"]
assert three_address("x = y + 2 * 3")["code"][0] == "t1 = 2 * 3"
run = three_address("position = initial + rate * 60")
assert len(run["tokens"]) == 7 and run["names"] == ["position", "initial", "rate"]
assert run["code"] == ["t1 = real(60)", "t2 = rate * t1", "t3 = initial + t2", "position = t3"]
# four languages, three machines
assert (4 * 3, 4 + 3) == (12, 7)
# whle (1) { }
assert len(scan("whle (1) { }")) == 6 and all(k != "keyword" for k, _, _ in scan("whle (1) { }")) and phase("whle (1) { }") == "parser"
assert phase("int x; x = 8 + y;") == "types"
# the main figure: five lines, all four answers
assert [phase(t) for t in ("int = 5;", 'int x = "ab";', "int a; a = b;", "int x; x = 5 @ 3;", "fro(1, 2);")] == ["parser", "types", "types", "scanner", "linker"]

# symbol table: three uses of x
use = meaning(["int x;", "{", "int x;", "x = 1;", "{", "int y;", "y = x;", "}", "}", "x = 2;"])
assert [(l, to, n) for l, name, to, n in use if name == "x"] == [(4, 3, 1), (7, 3, 2), (10, 1, 1)]
assert meaning(["int x, y;", "{", "int y;", "{", "int x;", "}", "x = y;", "}"])[0][2] == 1

# linker and loader: CALL sq
files = [(4, {"main": 0}), (2, {"sq": 0})]
assert (address(files, "sq"), address(files, "sq", 500)) == (4, 504)
assert address([(4, {"main": 0}), (4, {"f": 0, "g": 2})], "g", 300) == 306
print("chapter 1: examples and figures worked out")
