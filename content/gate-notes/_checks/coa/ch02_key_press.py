"""Chapter 2, "One key press": the lists of keys and letters, wires of a grid, places in a font and in a picture."""
from math import ceil

from _practice import all_answered, answer, choices
from _tricks import finish, proves

# The USB list of keys: A is 4 and the letters follow (HID Usage Tables, keyboard page).
KEY = {chr(65 + i): 4 + i for i in range(26)}
place = lambda base, n, size: base + n * size
dot = lambda base, width, row, col, size: base + (row * width + col) * size

assert (KEY["C"], ord("C")) == (6, 67) and place(600, ord("C"), 8) == 1136 and place(600, ord("D"), 8) - 1 == 1143


def wires(keys):
    """The fewest rows and columns together with a crossing for each key."""
    return min(r + ceil(keys / r) for r in range(1, keys + 1))


@proves("trick-letters", "ex-pad", "ex-code", "ex-share")
def numbers():
    """Steps from A in both lists; a digit is not its own number; wires of a grid; the share of the handlers."""
    for i in range(26):
        assert ord(chr(65 + i)) + 32 == ord(chr(97 + i)) == 97 + i
    assert ord("7") == 55 != 7 and ord("g") == 103 and ord("G") == 71
    assert wires(9) == 6 and wires(100) == 20
    m = next(k for k, v in KEY.items() if v == 16)
    assert m == "M" and ord(m) == 77 and ord(m.lower()) == 109
    assert 10 * 2000 / 1e9 * 100 == 0.002


@proves("trick-rows", "ex-small", "ex-dot", "ex-rate")
def places():
    """The rule for rows and columns against counting dot by dot; the font; the bytes of a screen."""
    count = [(r, c) for r in range(5) for c in range(8)]
    assert all(dot(0, 8, r, c, 1) == n for n, (r, c) in enumerate(count)) and dot(0, 8, 2, 3, 1) == 19
    assert all(dot(0, 8, r, c, 1) != n for n, (r, c) in enumerate((r + 1, c + 1) for r, c in count))
    assert place(600, ord("c"), 8) == 1392 and 1392 - 1136 == 256
    assert dot(1000, 8, 2, 3, 4) == 1076 and dot(1000, 8, 3, 3, 4) - 1076 == 32
    assert 1920 * 1080 * 4 * 60 == 497664000


def in_order(s):
    at = [int(x) for x in s.split(", ")]
    return all(at.index(a) < at.index(b) for a, b in ((2, 4), (4, 1), (1, 3)))


answer("nx-coa-02-05-q01", choices(A=in_order("2, 1, 4, 3"), B=in_order("4, 2, 1, 3"), C=in_order("2, 4, 1, 3"), D=in_order("2, 4, 3, 1"))[0])
answer("nx-coa-02-05-q02", ord("k"))
answer("nx-coa-02-05-q03", wires(96))
answer("nx-coa-02-05-q04", place(2048, 72, 16))
answer("nx-coa-02-05-q05", dot(10000, 640, 5, 10, 2))
answer("nx-coa-02-05-q06", 1280 * 720 * 3 * 50 / 1e6)
all_answered("nx-coa-02-05-")
finish("02-the-whole-computer/05-whole-computer-at-work")
