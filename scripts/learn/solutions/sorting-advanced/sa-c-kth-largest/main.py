import sys
import random


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    t = n - k
    while True:  # quickselect with a three-way split, done with list filters
        p = random.choice(a)
        less = [x for x in a if x < p]
        if t < len(less):
            a = less
            continue
        eq = sum(1 for x in a if x == p)
        if t < len(less) + eq:
            print(p)
            return
        t -= len(less) + eq
        a = [x for x in a if x > p]


main()
