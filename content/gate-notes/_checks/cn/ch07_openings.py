"""Chapter 7: the numbers in the openings, the stories and the hand-made examples of the lessons, worked out again."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib_ip import aggregate, dot, net  # noqa: E402

# IP addresses: a row for every device, and why there are 2^32 addresses.
assert 10 * 10**9 * 10 == 100 * 10**9
assert 2**32 == 4294967296 and 2**8 - 1 == sum(2**i for i in range(8)) == 255
assert dot(int("11000000101010000000000100001010", 2)) == "192.168.1.10"

# Subnetting: one question a minute from every host; sixteen addresses cut twice.
assert 2**16 - 2 == 65534 and round(65534 / 60) == 1092
assert [2**s * (2 ** (4 - s) - 2) for s in range(3)] == [14, 12, 8]
assert (2**4, 2**12 - 2, 2**8, 2**8 - 2) == (16, 4094, 256, 254)
assert net("172.16.2.7", 24) == "172.16.2.0" and net("172.16.2.7", 16) == "172.16.0.0"

# CIDR: 2000 machines in three sizes.
assert 65536 - 2002 == 63534 and round(100 * 63534 / 65536) == 97 and 8 * 254 == 2032 >= 2000
assert 2**10 < 2002 <= 2**11 and len({format(i, "08b")[:5] for i in range(200, 208)}) == 1
assert list(aggregate([f"198.51.{i}.0/24" for i in range(200, 208)])) == ["198.51.200.0/21"]
assert [i for i in range(16) if i % 4 == 0] == [0, 4, 8, 12] and 4000 + 2 <= 2**12 and 2**15 == 32768

# Address assignment: twenty phones pick from 254 numbers; a school with 700 devices.
free = 1
for i in range(20):
    free *= 1 - i / 254
assert round(100 * (1 - free)) == 54
assert 2**9 < 702 <= 2**10 and 32 - 10 == 22
print("the openings of chapter 7 are right")
