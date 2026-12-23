import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = v[1:1 + n]
    cand, count = None, 0
    for x in a:
        if count == 0:
            cand = x                       # nothing left: x takes over
        count += 1 if x == cand else -1    # a vote against cancels one for
    votes = a.count(cand)                  # the only possible winner: check it
    print(int(cand) if 2 * votes > n else -1)


main()
