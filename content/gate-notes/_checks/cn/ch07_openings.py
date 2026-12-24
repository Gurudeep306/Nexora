"""Chapter 7: the numbers in the openings, the stories and the hand-made examples of the lessons, worked out again."""

# IP header: what 4 bits can count, and a turned number that adds up to all ones.
assert 15 * 1 < 20 and 15 * 4 == 60 and 20 // 4 == 5 and 4 + 7 + 2 == 13
assert all(x + (x ^ 0xFFFF) == 0xFFFF for x in range(0, 65536, 97))

# Fragmentation: 4000 bytes by hand, then a second cut at 820; ping with 1472; the room for two MTUs.
data = 4000 - 20
room = (1500 - 20) // 8 * 8
starts = list(range(0, data, room))
assert (data, room, starts, data - starts[-1]) == (3980, 1480, [0, 1480, 2960], 1020)
assert [s // 8 for s in starts] == [0, 185, 370]
assert (820 - 20) // 8 * 8 == 800 and 1480 + 800 == 2280 < 2960
assert 1472 + 8 + 20 == 1500 and 1500 - 8 == 1492 and (1400 - 20) // 8 * 8 == 1376
assert 2**16 // 2**13 == 8

# ARP, DHCP, IPv6: lists typed by hand, and how long the numbers are.
assert 200 * 199 == 39800
assert 300 * 4 == 1200 and 2**8 - 2 == 254 < 300
assert len(str(2**128)) == 39 and len(str(2**32)) == 10 and 2**64 > 2**32 and 2**32 < 8 * 10**9
print("the openings of chapter 7 are right")
