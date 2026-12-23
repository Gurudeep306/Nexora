import sys
from math import gcd


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    x, y = data[1::2], data[2::2]
    twice = 0
    boundary = 0
    for i in range(n):
        j = (i + 1) % n
        twice += x[i] * y[j] - x[j] * y[i]               # shoelace
        boundary += gcd(abs(x[j] - x[i]), abs(y[j] - y[i]))   # lattice points on this edge, not counting P_i
    twice = abs(twice)
    inside = (twice - boundary + 2) // 2                 # Pick: A = I + B/2 − 1
    print(inside, boundary)


main()
