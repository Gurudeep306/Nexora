"""Chapter 4, lesson 6, "Bytes, words and addresses"."""
from _isa import offset, to_bytes, toy
from _practice import answer
from _tricks import proves
from coalib import key, options, pick


def starts(at, words, unit):
    """Where each instruction begins, and where the program ends."""
    out = [at]
    for w in words:
        out.append(out[-1] + w * unit)
    return out


def read(cells, order):
    return int.from_bytes(bytes(cells), order)


for n, i in ((4, 0), (4, 1), (4, 3), (2, 1)):  # the weight of the byte at A + i
    cells = [0] * n
    cells[i] = 1
    assert read(cells, "little") == 256 ** i and read(cells, "big") == 256 ** (n - 1 - i)
assert (to_bytes(0x00CAFE12, 4, "big")[1], to_bytes(0x00CAFE12, 4, "little")[1]) == (0xCA, 0xFE)


@proves("trick-255", "cse-2021-2-cs-44")
def compare_the_two_bytes():
    """All 65536 pairs of bytes; with four bytes the difference is no multiple of H - L any more."""
    assert all(read((lo, hi), "little") - read((lo, hi), "big") == 255 * (hi - lo) for hi in range(256) for lo in range(256))
    diff = {}
    for k, t in options("cse-2021-2-cs-44").items():
        cells = to_bytes(int(t.strip("`"), 16), 2, "little")
        diff[k] = read(cells, "little") - read(cells, "big")
    key("cse-2021-2-cs-44", "; ".join(k for k, d in diff.items() if d == 255))
    assert diff["C"] == -255
    # The option as the value on the big-endian machine: B and C.
    big = {k: read(to_bytes(int(t.strip("`"), 16), 2, "big"), "little") - int(t.strip("`"), 16) for k, t in options("cse-2021-2-cs-44").items()}
    assert [k for k, d in big.items() if d == 255] == ["B", "C"]
    assert read((1, 0, 0, 2), "little") - read((1, 0, 0, 2), "big") != 255 * (2 - 1)


@proves("ex-end-two", "ex-end-four", "ex-end-swap", "ex-c-test")
def bytes_in_memory():
    """Single bytes, the wrong reader, and the first byte of the number 1."""
    assert to_bytes(0x1234, 2, "little") == [0x34, 0x12]
    assert to_bytes(0x0A1B2C3D, 4, "little")[2] == 0x1B and to_bytes(0x0A1B2C3D, 4, "big")[2] == 0x2C
    assert read(to_bytes(769, 2, "big"), "little") == 259 and 769 - 259 == 255 * 2
    assert (to_bytes(1, 4, "little")[0], to_bytes(1, 4, "big")[0]) == (1, 0)


@proves("trick-sum", "cse-2004-cs-63")
def add_the_words():
    """Seven words of 4 bytes; word addressing gives the distractor 1007."""
    words = [2, 1, 1, 2, 1]
    pick("cse-2004-cs-63", {k: int(t) == starts(1000, words, 4)[-1] for k, t in options("cse-2004-cs-63").items()})
    assert str(starts(1000, words, 1)[-1]) == options("cse-2004-cs-63")["A"]
    assert starts(1000, words, 4)[-1] == 1000 + 4 * sum(words)


LOOP = "MOV R1, (3000)\nL: MOV R2, (R3)\nADD R2, R1\nMOV (R3), R2\nINC R3\nDEC R1\nBNZ L\nHALT"


@proves("trick-touched", "cse-2007-cs-72")
def the_place_behind_the_loop():
    """2010 is not written when the pointer grows after its use, and it is when INC stands in front."""
    mem = {3000: 10, **{2000 + i: 100 for i in range(11)}}
    after = toy(LOOP, {"R3": 2000}, mem)["mem"]
    pick("cse-2007-cs-72", {k: int(t) == after[2010] for k, t in options("cse-2007-cs-72").items()})
    assert after[2009] != 100
    moved = LOOP.replace("\nINC R3", "").replace("L: MOV", "L: INC R3\nMOV")
    after = toy(moved, {"R3": 2000}, mem)["mem"]
    assert after[2010] != 100 and after[2000] == 100


@proves("ex-lay-word", "ex-lay-int", "ex-lay-loop")
def three_layouts():
    """Words, bytes, and the two ways of naming the target of a jump."""
    assert starts(500, [1, 2, 1, 2], 1)[3] == 504
    assert starts(200, [2, 2, 1, 1], 2)[2] == 208
    a = starts(3000, [4, 4, 2, 2, 4], 1)
    assert (a[1], a[4], a[1] - a[5]) == (3004, 3012, -12)
    assert offset(3, 0, 4) == -16


assert starts(1000, [2, 1, 2, 1], 4)[3] == 1020 and starts(1000, [2, 1, 2, 1], 1)[3] == 1005
right = [k for k, v in dict(A=0x7E, B=0xE7, C=0x40, D=0x91).items() if to_bytes(0x7E40B391, 4, "little")[3] == v]
answer("nx-coa-04-06-q01", *right)
answer("nx-coa-04-06-q02", read((0x2C, 0x31), "little") - read((0x2C, 0x31), "big"))
answer("nx-coa-04-06-q03", starts(600, [2, 1, 3, 1, 2], 2)[4])
answer("nx-coa-04-06-q04", starts(2048, [1, 2, 2, 1], 4)[3])
m = toy("MOV R1, #12\nL: MOV R2, (R3)\nADD R2, #5\nMOV (R3), R2\nINC R3\nDEC R1\nBNZ L", {"R3": 400}, {400 + i: 20 for i in range(13)})["mem"]
answer("nx-coa-04-06-q05", m[411] + m[412])
