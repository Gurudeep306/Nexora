"""Chapter 4: the figure files are what _figs04.py writes, and the numbers of the main examples and rules are right."""
from _figs04 import FIGS
from _lib_link import *  # noqa: F403

FIGS.check()
near = lambda x, y, d=1: round(float(x), d) == y  # noqa: E731

# 1  Stop-and-Wait
c = cycle(8, 1, 3)
assert c == 15 and near(100 * F(8, 15), 53.3) and round(8000 / 15) == 533
assert F(30) / cycle(30, 0, 5) == F(3, 4) and 30 * 1000 == 3750 * 8
assert F(1, 2) * 4 / 2 == 1 and near(100 / cycle(1, 0, 1), 33.3)
assert 90 / F(9, 10) == 100

# 2  the sliding window
assert busy(4, 2, 9) == F(2, 5)
assert cycle(4, 0, 30) / 4 == 16 and busy(16, 4, 30) == 1 > busy(15, 4, 30)
assert bits_for(21) == 5 and cycle(2, 2, 9) / 2 == 11 and cycle(2, 0, 9) / 2 == 10

# 3  Go-Back-N
sent = [f + 1 for f, _ in go_back_n(10, 4, lambda k: k == 3, 1, 3)]
assert sent == [1, 2, 3, 4, 5, 6, 3, 4, 5, 6, 7, 8, 9, 10]
assert near(F(7000) / cycle(10, 0, 250), 13.7)
assert cycle(1, 0, 20) == 41 and bits_for(42) == 6
for W, tp, share in ((7, 260, F(1, 2)), (127, 243, F(1, 4)), (3, 20, F(1, 5))):
    tt = 2 * tp * share / (W - share)
    assert W * tt / cycle(tt, 0, tp) == share

# 4  Selective Repeat
assert not confusion(20, 10, 10) and confusion(19, 10, 10) and bits_for(20) == 5
assert F(6, 10) * 10 == 6 and bits_for(12) == 4
p, a = F(1, 10), F(9, 2)
assert (100 * (1 - p) / (1 + 2 * a), 100 * (1 - p)) == (9, 90) and near(100 * (1 - p) / (1 + 2 * a * p), 47.4)
print("chapter 4: figures and main examples")
