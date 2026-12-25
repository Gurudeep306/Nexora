"""Chapter 3: the figure files are what _figs03.py writes, and the numbers of the main examples and rules are right."""
from _figs03 import FIGS
from _lib_link import *  # noqa: F403

FIGS.check()

# 1  characters: one is built; the clock; the baud
assert F(3600, 1 + 8 + 1 + 2) == 300 and round(100 * 8 / 12, 1) == 66.7
assert round(100 * 0.5 / 9.5, 2) == 5.26
cells = [(0, 1), (1, 0), (1, 0), (0, 1)]
assert "".join("1" if c == (0, 1) else "0" for c in cells) == "1001"

# 2  framing
assert stuff("0111110111110") == "011111001111100"
assert len("F" + "".join(byte_stuff("AFEB")) + "F") == 8

# 3  distance
four = FIGS["balls"]["data"]["codes"][0]["words"]
pairs = [distance(a, b) for a, b in itertools.combinations(four, 2)]
assert sorted(pairs) == [3, 3, 3, 3, 4, 4] and pairs == [3, 3, 4, 4, 3, 3]
assert distance("00001", "00000") == 1 and min(distance("00001", w) for w in four[1:]) == 2

# 4  the Hamming code
assert 2**4 < 16 + 4 + 1 and 2**5 >= 16 + 5 + 1 and 32 - 22 == 10
assert hamming_encode("1011") == "0110011" and syndrome("0110111") == 5

# 5  CRC: each line of the division of 1101000 by 1011
steps, work = [], "1101000"
for i in range(4):
    if work[i] == "1":
        work = work[:i] + "".join(str(int(a) ^ int(b)) for a, b in zip(work[i:i + 4], "1011")) + work[i + 4:]
        steps.append(work)
assert steps == ["0110000", "0011100", "0001010", "0000001"] and crc("1101", "1011") == "001" and crc_ok("1101001", "1011")
assert 2**15 == 32768

# 6  the checksum
assert 0x8A3C + 0x9512 == 0x11F4E and 0x1F4F + 0x4001 == 0x5F50 and checksum([0x8A3C, 0x9512, 0x4001]) == 0xA0AF
print("chapter 3: figures and main examples")
