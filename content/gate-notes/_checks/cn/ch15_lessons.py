"""Chapter 15: the open worked examples and the numbers in the text."""
import os
import sys
from fractions import Fraction as F
from math import log2, log10

sys.path.insert(0, os.path.dirname(__file__))
from _lib_signals import LIGHT, bits_for, critical, crossing, fdm, frames, nyquist, ratio, shannon, sines, passed, spectrum

M = 10**6
near = lambda a, b, by=0.01: abs(a / b - 1) < by

# Lesson 1.
assert 1 / F(2, 1000) == 500 and F(2) * F(90, 360) == F(1, 2)
assert sines([1, 0], 1000, 7) == [500, 1500, 2500, 3500] and [f for f in sines([1, 0], 1000) if f <= 2000] == [500, 1500]
assert [v > 0 for v in passed([1, 0], 1000, 2000)] == [True, False]
assert 2400 * bits_for(16) == 9600
assert near(100 * ratio(-7) * ratio(10) * ratio(-13), 10) and -7 + 10 - 13 == -10

# Lesson 2.
assert nyquist(3000, 4) == 12_000
assert round(log2(1001), 2) == 9.97 and round(shannon(3000, ratio(30)) / 1000, 1) == 29.9
assert round(log2(1 + 30)) == 5 and near(2 * log2(31), log2(1001), 0.01)
c = shannon(M, ratio(27))
assert round(ratio(27)) == 501 and round(c / M, 2) == 8.97 and int(c / (2 * M)) == 4 and nyquist(M, 16) == 8 * M
assert round(8.97 / 2, 2) in (4.48, 4.49) and round(c / (2 * M), 2) == 4.49

# Lesson 3.
assert 1200 * bits_for(4) == 2400 and 2400 * bits_for(16) == 9600
assert 2 * 4000 * 8 == 64_000

# Lesson 4.
assert fdm(5, 100, 10) == 540
assert 10 * 100_000 == M and frames(100_000, 1) == 100_000  # a frame lasts 10 µs, a bit on the line a tenth of it
assert (24 * 8 + 1) * 8000 == 1_544_000 and 24 * 64_000 == 1_536_000

# Lesson 5.
assert round(1.45 / 1.5, 3) == 0.967 and round(critical(1.5, 1.45), 1) == 75.2
assert LIGHT / 1.5 == 2 * 10**8 and F(100_000, 2 * 10**8) == F(5, 10_000)
assert crossing(36_000) * 1000 == 120 and 4 * 120 == 480
assert F(100, 4) == 25
print("worked examples of chapter 15 hold")

# The scenes that open the lessons: a radio wave of 3 kHz and of 100 MHz with a quarter of it as antenna, a box every 100 m for 40 km.
assert 3 * 10**8 / 3000 == 100_000 and 100_000 / 4 == 25_000
assert 3 * 10**8 / 10**8 == 3 and 3 / 4 == 0.75
assert 40_000 // 100 - 1 == 399 and [m.bit_length() - 1 for m in (2, 4, 16)] == [1, 2, 4]
