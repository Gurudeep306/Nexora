"""Chapter 15: every trick and every folded example, proved where it works and where it is said to fail."""
import os
import random
import sys
from fractions import Fraction as F
from itertools import product
from math import floor, hypot, log2, log10, sqrt

sys.path.insert(0, os.path.dirname(__file__))
from _lib_signals import (LIGHT, bits_for, boxes, circle, closest, critical, crossing, fdm, fit, frames, grid, nyquist,
                          outside, passed, ratio, shannon, sines, tdm, turn)
from _tricks import finish, proves

M = 10**6
r = random.Random(15)
near = lambda a, b, by=0.01: abs(a / b - 1) < by


# Lesson 1: signals.
@proves("trick-ms-khz", "ex-wave-five", "ex-wave-quarter", "ex-wave-length")
def periods():
    """One over ms is kHz, one over µs MHz, one over ns GHz; several turns must be divided first."""
    for small, big in ((1000, 1000), (M, M), (10**9, 10**9)):
        for t in range(1, 50):
            assert 1 / F(t, small) == F(1, t) * big
    assert 1 / F(1, 4) == 4 and 1 / F(4, 8) != F(1, 4)
    assert F(1, 5) == F(2, 10) and F(1, 2) * F(90, 360) == F(125, 1000)
    assert F(3 * 10**8, 100 * M) == 3


@proves("trick-worst-pattern", "ex-harm-2m", "ex-harm-pairs", "ex-harm-lost")
def the_fastest_pattern():
    """No pattern repeats its slowest sine faster than 1010; with that sine 1010 is still read, without it nothing is left."""
    for n in (2, 4, 6, 8):
        for bits in product((0, 1), repeat=n):
            if len(set(bits)) == 2:
                assert sines(list(bits), 1000)[0] <= 500 and turn(list(bits)) >= 2
    assert [v > 0 for v in passed([1, 0], 10 * M, 5 * M)] == [True, False]
    assert all(abs(v) < 1e-9 for v in passed([1, 0], 10 * M, 5 * M - 1))
    assert sines([1, 0], 2 * M)[:2] == [M, 3 * M] and [v > 0 for v in passed([1, 0], 2 * M, M)] == [True, False]
    assert [f for f in sines([1, 1, 0, 0], 1000)[:3]] == [250, 750, 1250] and 750 < 800 < 1250
    assert sines([1, 0], 10_000)[0] == 5000 and all(abs(v) < 1e-9 for v in passed([1, 0], 10_000, 4000))
    assert [v > 0 for v in passed([1, 0], 8000, 4000)] == [True, False]
    # More bits in a symbol: 4 levels at the same bit rate change half as often.
    assert 10 * M / 2 / 2 < 5 * M


@proves("trick-double-levels", "ex-baud-two", "ex-baud-back", "ex-baud-levels")
def levels_and_bits():
    """Doubling the levels adds one bit; symbols kept for control do not count."""
    for k in range(1, 12):
        assert bits_for(2 ** (k + 1)) == bits_for(2**k) + 1
    assert (bits_for(4), bits_for(16)) == (2, 4) and floor(log2(16 - 2)) == 3
    assert [1000 * bits_for(m) for m in (2, 8)] == [1000, 3000]
    assert F(48_000, bits_for(64)) == 8000
    assert F(28_800, 3200) == 9 and 2**9 == 512 and bits_for(512) == 9


@proves("trick-three-ten", "ex-db-half", "ex-db-fibre", "ex-wear-reach")
def decibels():
    """Threes and tens give the factor within 2%, for a few threes; many threes drift."""
    for tens, threes in product(range(-3, 4), range(-3, 4)):
        assert near(10.0**tens * 2.0**threes, ratio(10 * tens + 3 * threes), 0.02)
    assert not near(2.0**15, ratio(45), 0.03) and round(ratio(3), 3) == 1.995
    assert near(ratio(17), 50) and 100 / 2 == 50
    assert 80 / 2 / 2 == 20 and near(80 * ratio(-3) ** 2, 20)
    assert -10 - 2 + 20 - 12 == -4 and round(ratio(-4), 1) == 0.4
    assert near(ratio(-20), 0.01 / 1) and F(20) / F(2, 10) == 100


# Lesson 2: the two limits.
@proves("trick-two-a-hertz", "ex-nyq-two", "ex-nyq-sixteen", "ex-nyq-back")
def two_a_hertz():
    """Sampling once or 4/3 times a turn leaves a slower wave through the same points; twice does not."""
    from math import cos, pi
    for per_turn, slower in ((F(1), F(0)), (F(4, 3), F(1, 3))):
        assert all(abs(cos(2 * pi * i / float(per_turn)) - cos(2 * pi * float(slower) * i / float(per_turn))) < 1e-9 for i in range(40))
    assert all(any(abs(cos(pi * i) - cos(pi * i * s / 100)) > 1e-3 for i in range(40)) for s in range(100))
    assert 2 * 5000 * bits_for(8) == nyquist(5000, 8) == 30_000
    assert min(nyquist(3000, 64), shannon(3000, ratio(10))) < nyquist(3000, 64)
    assert nyquist(4000, 2) == 8000 and nyquist(5000, 16) == 40_000 != 2 * 5000 * 16
    assert F(56_000, bits_for(128)) == 8000 and nyquist(4000, 128) == 56_000


@proves("trick-third-db", "ex-sha-zero", "ex-sha-mega", "ex-sha-back")
def a_third_of_the_decibels():
    """Within 5% from 10 dB on; useless at 0 dB."""
    for db in range(10, 61):
        assert near(db / 3, shannon(1, ratio(db)), 0.05), db
    assert shannon(1, ratio(0)) == 1 and not near(1, shannon(1, ratio(3)), 0.3)
    assert 3000 * 30 / 3 == 30_000 and shannon(4000, 1) == 4000
    assert round(log2(101), 2) == 6.66 and round(shannon(M, ratio(20)) / M, 2) == 6.66
    assert shannon(2, 15) == 8 and round(10 * log10(15), 1) == 11.8


@proves("trick-root-levels", "ex-both-quiet", "ex-both-noisy", "ex-both-more")
def where_they_cross():
    """At the root of 1 + S/N both limits are equal; the next power of two asks for more than can pass."""
    for _ in range(300):
        snr = r.uniform(3, 5000)
        m = 2 ** floor(log2(sqrt(1 + snr)) + 1e-12)
        assert nyquist(1, m) <= shannon(1, snr) + 1e-9 < nyquist(1, 2 * m) + 2e-9
        assert near(nyquist(1, sqrt(1 + snr)), shannon(1, snr), 1e-9)
    assert sqrt(256) == 16
    assert nyquist(3000, 16) == 24_000 < shannon(3000, ratio(30))
    assert round(ratio(4), 2) == 2.51 and round(log2(3.51), 2) == 1.81 and round(shannon(M, ratio(4)) / M, 2) == 1.81 < nyquist(1, 2)
    assert shannon(4, 255) == 32 == nyquist(4, 16) and nyquist(4, 64) == 48


# Lesson 3: carriers. A symbol is (height, turns in a bit, phase).
@proves("trick-at-the-join", "ex-keys-which", "ex-keys-two", "ex-keys-fade")
def what_changes():
    """Which of the three properties differs names the keying; in QAM two differ. Half the height moves only what is read by height."""
    ask, fsk, psk = [(0.25, 2, 0), (1, 2, 0)], [(1, 2, 0), (1, 4, 0)], [(1, 2, 180), (1, 2, 0)]
    qam = [(round(hypot(x, y), 3), 2, (x, y)) for x, y in grid(4)]
    differs = lambda symbols: [i for i, v in enumerate(zip(*symbols)) if len(set(v)) > 1]
    assert [differs(s) for s in (ask, fsk, psk, qam)] == [[0], [1], [2], [0, 2]]
    arrived = [fsk[b] for b in (1, 0, 1, 1)]
    assert differs(arrived) == [1] and arrived[1][1] * 2 == arrived[0][1]
    assert (len("1100") // bits_for(2), len("1100") // bits_for(4)) == (4, 2)
    half = lambda s: (s[0] / 2, *s[1:])
    line = (0.25 + 1) / 2  # the receiver of ASK compares with the middle of both heights
    assert half(ask[1])[0] < line and half(fsk[1])[1:] == fsk[1][1:] and half(psk[1])[1:] == psk[1][1:]


@proves("trick-shape-name", "trick-square-points", "ex-points-eight", "ex-points-sixtyfour", "ex-points-table")
def constellations():
    """One distance on a circle, several in a grid; twice the bits need the square of the points."""
    distances = lambda ps: {round(hypot(*p), 6) for p in ps}
    assert len(distances(circle(8))) == 1 and len(distances(grid(4))) == 3
    assert len(distances(circle(4) + [(x / 2, y / 2) for x, y in circle(4)])) == 2
    for k in range(1, 8):
        assert bits_for((2**k) ** 2) == 2 * bits_for(2**k) > bits_for(2 * 2**k) or k == 1
    assert bits_for(256) == 2 * bits_for(16) and bits_for(8) == 3
    assert 3000 * bits_for(8) == 9000 and 5 * bits_for(64) == 30
    d = closest(grid(8))
    assert round(d, 2) == 0.29 and round(d / 2, 2) == 0.14 < 0.2 < closest(grid(4)) / 2
    assert 4 * 8 == 32 and 4000 * bits_for(32) == 20_000


@proves("trick-levels-up", "ex-pcm-few", "ex-pcm-disc", "ex-pcm-levels")
def samples():
    """The next power of two holds all levels, the one before does not."""
    for levels in range(2, 2000):
        n = bits_for(levels)
        assert 2 ** (n - 1) < levels <= 2**n
    assert bits_for(100) == 7
    assert 2 * 3000 * 6 == 36_000 and 44_100 * 16 * 2 == 1_411_200 and 44_100 > 2 * 20_000
    assert bits_for(1000) == 10 and 2 * 5000 * 10 == 100_000


# Lesson 4: shared lines.
@proves("trick-lend-guard", "ex-fdm-ten", "ex-fdm-colours", "ex-fdm-fit")
def guards():
    """The division equals laying band after band, for guards in between and for guards at both ends."""
    for _ in range(400):
        w, g = r.randint(1, 40), F(r.randint(0, 20), 2)
        total = r.randint(w, 2000)
        assert fit(total, w, g) == floor((total + g) / (w + g))
        ends = max(n for n in range(0, 2001) if n * w + (n + 1) * g <= total) if total >= g else 0
        assert ends == floor((total - g) / (w + g))
    assert fit(1000, 4, F(1, 2)) == 222
    assert fdm(10, 200, 20) == 2180 and fdm(4, 50, 0) == 200 and 4 * 10 == 40
    assert fit(1000, 30, 5) == 28 and (fdm(28, 30, 5), fdm(29, 30, 5)) == (975, 1010)


@proves("trick-unit-is-frame", "ex-tdm-silent", "ex-tdm-demand", "ex-tdm-mixed")
def slots():
    """The line empties one slot of every source exactly while the next one fills."""
    for _ in range(200):
        n, rate, slot = r.randint(1, 30), r.randint(1, 100) * 1000, r.randint(1, 16)
        assert F(slot, rate) == 1 / frames(rate, slot) == F(n * slot, n * rate)
    assert frames(64_000, 8) == 8000 and frames(300_000, 8) / 3 == frames(100_000, 8)  # three slots for the fast one
    sent, used = tdm([["A1", "A2"], ["B1", "B2"], ["", ""], ["D1", "D2"]], 1)
    assert F(used, sent) == F(3, 4) and 4 * 100 == 400
    assert tdm([["A1", "A2"], ["", ""], ["", "C2"]], 1) == (6, 3)
    assert frames(100_000, 8) == 12_500 and 12_500 * (1 + 2 + 3) * 8 == 600_000 == 100_000 + 200_000 + 300_000


@proves("trick-eight-kbps", "ex-t1-europe", "ex-t1-small", "ex-t1-sync")
def framed():
    """A bit in each of 8000 frames a second is 8 kbps; with two samples in a slot there are half as many frames."""
    assert 193 * 8000 == 1_544_000 and 1 * 8000 == 8000 and F(1, 8000) == F(125, M)
    assert frames(64_000, 16) == 4000
    assert 32 * 8 * 8000 == 2_048_000 and 32 - 2 == 30
    assert (4 * 8 + 2) * 1000 == 34_000 and 4 * 8 * 1000 == 32_000
    assert frames(2000, 4) == 500 and (10 * 4 + 1) * 500 == 20_500


# Lesson 5: media.
@proves("trick-dense-inside", "ex-fibre-steep", "ex-pair-neighbour", "ex-media-choice")
def media():
    """From the smaller index to the larger one some light always passes; the difference of a twisted pair is what was sent."""
    assert all(outside(1.4, 1.5, a) is not None for a in range(90))
    assert outside(1.5, 1.4, 60) is not None and outside(1.5, 1.4, 70) is None and round(critical(1.5, 1.4)) == 69
    s, near_wire, far_wire = 2.5, 1.0, 0.2
    a, b = s + near_wire, -s + far_wire
    assert (a, round(b, 9), round(a - b, 9)) == (3.5, -2.3, 5.8)
    # Twisted: over many half turns each wire is the near one as often as the other.
    turns = 1000
    added = [sum(near_wire if (i + w) % 2 else far_wire for i in range(turns)) / turns for w in (0, 1)]
    assert [round(x, 9) for x in added] == [0.6, 0.6] and round(s + added[0] - (-s + added[1]), 9) == 5
    reach = {"twisted pair": 100, "coaxial cable": 500, "fibre": 80_000}
    assert [m for m, d in reach.items() if d < 400] == ["twisted pair"]


@proves("trick-four-crossings", "ex-sky-low", "ex-sky-middle", "ex-sky-wait")
def satellites():
    """Ground to ground is two crossings, there and back four; to the satellite itself one."""
    path = ["ground", "satellite", "ground", "satellite", "ground"]
    assert len(path) - 1 == 4 and 4 * crossing(36_000) * 1000 == 480 and 2 * crossing(36_000) * 1000 == 240
    assert crossing(600) * 1000 == 2 and 4 * 2 == 8
    assert round(float(2 * crossing(20_000) * 1000)) == 133
    assert F(1000, M) * 1000 == 1 and round(100 / 481, 1) == 0.2


@proves("trick-one-box-less", "ex-repair-short", "ex-repair-late", "ex-repair-long")
def repeaters():
    """Walking along the line gives the stretches rounded up, minus one. A repeater passes on what it read, right or wrong."""
    for _ in range(500):
        length, stretch = r.randint(1, 3000), r.randint(1, 500)
        assert boxes(length, stretch) == -(-length // stretch) - 1
    assert boxes(450, 100) == 4
    read = lambda volts: [int(v > 0) for v in volts]
    write = lambda bits: [1.0 if b else -1.0 for b in bits]
    sent = [1, 0, 1, 1]
    quiet, loud = [0.2, -0.3, -0.1, 0.3], [0.1, 0.2, -0.8, 0.1]
    weak = lambda volts, noise: [v / 2 + e for v, e in zip(volts, noise)]
    one = read(weak(write(sent), quiet))
    assert read(weak(write(one), quiet)) == sent
    amplified = [2 * v for v in weak(write(sent), quiet)]
    assert read(weak(amplified, quiet)) == sent
    late = read(weak(write(sent), loud))
    assert late == [1, 0, 0, 1] and read(weak(write(late), quiet)) == late != sent
    assert near(ratio(-20), 0.01) and F(20) / F(1, 2) == 40 and boxes(150, 40) == 3


finish("15-physical-layer")
